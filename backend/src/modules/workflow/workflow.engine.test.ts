import { describe, it, expect } from 'vitest';
import { WorkflowEngine } from './workflow.engine.js';
import type { ApplicationDocument } from '@/modules/application/application.model.js';
import type { Principal } from '@/modules/auth/auth.types.js';

function makeApp(overrides: Partial<ApplicationDocument> = {}): ApplicationDocument {
  return {
    stage: 'NEW_APP',
    documents: [],
    notes: [],
    history: [],
    aiAssessments: [],
    ...overrides,
  } as unknown as ApplicationDocument;
}

const qa: Principal = { id: 'u1', role: 'QA_OFFICER' };
const agent: Principal = { id: 'a1', role: 'AGENT' };
const admin: Principal = { id: 'ad1', role: 'ADMISSION_OFFICER' };

describe('WorkflowEngine', () => {
  const engine = new WorkflowEngine();

  it('allows declared transition for the right role', async () => {
    const app = makeApp({ stage: 'NEW_APP' });
    await expect(engine.validateTransition(app, 'QA_REVIEW', qa)).resolves.toBeUndefined();
  });

  it('rejects skipping a stage', async () => {
    const app = makeApp({ stage: 'NEW_APP' });
    await expect(engine.validateTransition(app, 'APP_REVIEW', qa)).rejects.toThrow(
      /not allowed by the workflow/,
    );
  });

  it('rejects forbidden role', async () => {
    const app = makeApp({ stage: 'NEW_APP' });
    await expect(engine.validateTransition(app, 'QA_REVIEW', agent)).rejects.toThrow(
      /not permitted/,
    );
  });

  it('rejects QA → APP_REVIEW without required docs', async () => {
    const app = makeApp({ stage: 'QA_REVIEW', documents: [] });
    await expect(engine.validateTransition(app, 'APP_REVIEW', qa)).rejects.toMatchObject({
      code: 'RULE_VIOLATION',
    });
  });

  it('allows QA → APP_REVIEW with all required docs', async () => {
    const app = makeApp({
      stage: 'QA_REVIEW',
      documents: [
        { type: 'PASSPORT', filename: 'p.pdf', uploadedBy: 'a', uploadedAt: new Date() },
        { type: 'TRANSCRIPT', filename: 't.pdf', uploadedBy: 'a', uploadedAt: new Date() },
        { type: 'IELTS', filename: 'i.pdf', uploadedBy: 'a', uploadedAt: new Date() },
      ],
    });
    await expect(engine.validateTransition(app, 'APP_REVIEW', qa)).resolves.toBeUndefined();
  });

  it('rejects APP_REVIEW → DECISION without admission review note', async () => {
    const app = makeApp({ stage: 'APP_REVIEW', notes: [] });
    await expect(engine.validateTransition(app, 'DECISION', admin)).rejects.toMatchObject({
      code: 'RULE_VIOLATION',
    });
  });

  it('allows APP_REVIEW → DECISION with a REVIEW note', async () => {
    const app = makeApp({
      stage: 'APP_REVIEW',
      notes: [
        {
          authorId: 'ad1',
          authorRole: 'ADMISSION_OFFICER',
          kind: 'REVIEW',
          body: 'ok',
          createdAt: new Date(),
        },
      ],
    });
    await expect(engine.validateTransition(app, 'DECISION', admin)).resolves.toBeUndefined();
  });

  it('blocks transitions from terminal stages', async () => {
    const app = makeApp({ stage: 'ENROLMENT' });
    await expect(engine.validateTransition(app, 'CAS_REVIEW', admin)).rejects.toThrow(/terminal/);
  });

  it('reports available transitions with structured block reasons', async () => {
    const app = makeApp({ stage: 'QA_REVIEW', documents: [] });
    const available = await engine.getAvailableTransitions(app, qa);
    const appReview = available.find((t) => t.to === 'APP_REVIEW');
    expect(appReview).toBeDefined();
    expect(appReview!.allowed).toBe(false);
    expect(appReview!.blockedBy[0]?.ruleId).toBe('REQUIRED_DOCS_UPLOADED');
  });
});
