import { describe, it, expect } from 'vitest';
import { ActionEngine } from './action.engine.js';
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

const admin: Principal = { id: 'a', role: 'ADMISSION_OFFICER' };
const agent: Principal = { id: 'g', role: 'AGENT' };

describe('ActionEngine', () => {
  const engine = new ActionEngine();

  it('blocks REFUND before DEPOSIT', async () => {
    const app = makeApp({ stage: 'APP_REVIEW' });
    await expect(engine.validateAction(app, 'REFUND', admin)).rejects.toMatchObject({
      code: 'ACTION_NOT_AVAILABLE',
    });
  });

  it('allows REFUND from DEPOSIT for ADMISSION_OFFICER', async () => {
    const app = makeApp({ stage: 'DEPOSIT' });
    await expect(engine.validateAction(app, 'REFUND', admin)).resolves.toBeUndefined();
  });

  it('blocks DROP_OUT before ENROLMENT', async () => {
    const app = makeApp({ stage: 'DEPOSIT' });
    await expect(engine.validateAction(app, 'DROP_OUT', admin)).rejects.toMatchObject({
      code: 'ACTION_NOT_AVAILABLE',
    });
  });

  it('blocks AGENT from invoking REFUND even when stage is right', async () => {
    const app = makeApp({ stage: 'DEPOSIT' });
    await expect(engine.validateAction(app, 'REFUND', agent)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });

  it('reports availability of all actions with block reasons', async () => {
    const app = makeApp({ stage: 'NEW_APP' });
    const list = await engine.getAvailableActions(app, admin);
    expect(list.find((a) => a.type === 'WITHDRAW')?.allowed).toBe(true);
    expect(list.find((a) => a.type === 'REFUND')?.allowed).toBe(false);
    expect(list.find((a) => a.type === 'DROP_OUT')?.allowed).toBe(false);
  });
});
