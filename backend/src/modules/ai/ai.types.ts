import type { DocumentType, Stage } from '@/shared/types/domain.types.js';

export interface AssessmentPayload {
  readonly applicationId: string;
  readonly stage: Stage;
  readonly student: {
    readonly fullName: string;
    readonly nationality?: string;
    readonly ieltsScore?: number;
    readonly gpa?: number;
  };
  readonly course: {
    readonly name: string;
    readonly university: string;
    readonly requirements?: {
      readonly minIelts?: number;
      readonly minGpa?: number;
      readonly requiredDocs?: readonly DocumentType[];
    };
  };
  readonly documents: ReadonlyArray<{ type: DocumentType; uploadedAt: Date }>;
}

export type RiskLevel = 'low' | 'medium' | 'high';
export type Recommendation = 'proceed' | 'needs_manual_review' | 'reject';

export interface AssessmentResult {
  readonly missingDocuments: readonly DocumentType[];
  readonly risks: readonly { level: RiskLevel; reason: string }[];
  readonly recommendation: Recommendation;
  readonly summary: string;
  readonly provider: string;
  readonly assessedAt: string;
}

export interface AIProvider {
  readonly name: string;
  assessApplication(payload: AssessmentPayload): Promise<AssessmentResult>;
}
