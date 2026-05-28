import { describe, it, expect } from 'vitest';
import { MockAIProvider } from './providers/mock.provider.js';
import { AIService } from './ai.service.js';

describe('MockAIProvider', () => {
  it('flags missing required documents', async () => {
    const provider = new MockAIProvider();
    const result = await provider.assessApplication({
      applicationId: 'x',
      stage: 'QA_REVIEW',
      student: { fullName: 'Test', ieltsScore: 7 },
      course: {
        name: 'CS',
        university: 'X',
        requirements: { requiredDocs: ['PASSPORT', 'TRANSCRIPT'] },
      },
      documents: [{ type: 'PASSPORT', uploadedAt: new Date() }],
    });
    expect(result.missingDocuments).toContain('TRANSCRIPT');
    expect(result.recommendation).not.toBe('proceed');
  });

  it('recommends proceed when everything checks out', async () => {
    const provider = new MockAIProvider();
    const result = await provider.assessApplication({
      applicationId: 'x',
      stage: 'QA_REVIEW',
      student: { fullName: 'Test', ieltsScore: 8, gpa: 3.8 },
      course: {
        name: 'CS',
        university: 'X',
        requirements: { minIelts: 6.5, minGpa: 3.0, requiredDocs: ['PASSPORT'] },
      },
      documents: [{ type: 'PASSPORT', uploadedAt: new Date() }],
    });
    expect(result.recommendation).toBe('proceed');
    expect(result.risks).toHaveLength(0);
  });
});

describe('AIService fallback', () => {
  it('returns an advisory result if the provider throws', async () => {
    const failing = {
      name: 'broken',
      assessApplication: async () => {
        throw new Error('boom');
      },
    };
    const service = new AIService(failing);
    const result = await service.assess({
      applicationId: 'x',
      stage: 'QA_REVIEW',
      student: { fullName: 'Test' },
      course: { name: 'CS', university: 'X' },
      documents: [],
    });
    expect(result.recommendation).toBe('needs_manual_review');
    expect(result.provider).toContain('fallback');
  });
});
