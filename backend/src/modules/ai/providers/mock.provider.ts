import type {
  AIProvider,
  AssessmentPayload,
  AssessmentResult,
  RiskLevel,
} from '../ai.types.js';

export class MockAIProvider implements AIProvider {
  readonly name = 'mock';

  async assessApplication(payload: AssessmentPayload): Promise<AssessmentResult> {
    const requiredDocs = payload.course.requirements?.requiredDocs ?? [];
    const uploaded = new Set(payload.documents.map((d) => d.type));
    const missingDocuments = requiredDocs.filter((d) => !uploaded.has(d));

    const risks: { level: RiskLevel; reason: string }[] = [];

    const minIelts = payload.course.requirements?.minIelts;
    if (minIelts !== undefined && payload.student.ieltsScore !== undefined) {
      const gap = minIelts - payload.student.ieltsScore;
      if (gap > 1.5) risks.push({ level: 'high', reason: `IELTS score significantly below requirement (${payload.student.ieltsScore} vs ${minIelts})` });
      else if (gap > 0) risks.push({ level: 'medium', reason: `IELTS score below requirement (${payload.student.ieltsScore} vs ${minIelts})` });
    }

    const minGpa = payload.course.requirements?.minGpa;
    if (minGpa !== undefined && payload.student.gpa !== undefined && payload.student.gpa < minGpa) {
      risks.push({
        level: 'medium',
        reason: `GPA below requirement (${payload.student.gpa} vs ${minGpa})`,
      });
    }

    if (missingDocuments.length > 0) {
      risks.push({
        level: 'high',
        reason: `Missing ${missingDocuments.length} required document(s)`,
      });
    }

    const hasHigh = risks.some((r) => r.level === 'high');
    const hasMedium = risks.some((r) => r.level === 'medium');
    const recommendation = hasHigh
      ? 'needs_manual_review'
      : hasMedium
        ? 'needs_manual_review'
        : 'proceed';

    return {
      missingDocuments,
      risks,
      recommendation,
      summary: hasHigh
        ? 'Significant gaps detected — escalate to manual review.'
        : hasMedium
          ? 'Minor concerns — verify with the applicant.'
          : 'No blocking issues identified.',
      provider: this.name,
      assessedAt: new Date().toISOString(),
    };
  }
}
