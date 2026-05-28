export type Stage =
  | 'NEW_APP'
  | 'QA_REVIEW'
  | 'APP_REVIEW'
  | 'DECISION'
  | 'DEPOSIT'
  | 'CAS_REVIEW'
  | 'ENROLMENT'
  | 'APP_REJECTED'
  | 'CLOSED_LOST';

export type Role = 'AGENT' | 'COUNSELLOR' | 'QA_OFFICER' | 'ADMISSION_OFFICER';

export type ActionType =
  | 'DEFER'
  | 'WITHDRAW'
  | 'CANCEL'
  | 'REFUND'
  | 'CHANGE_COURSE'
  | 'DROP_OUT';

export type DocumentType =
  | 'PASSPORT'
  | 'TRANSCRIPT'
  | 'IELTS'
  | 'STATEMENT_OF_PURPOSE'
  | 'RECOMMENDATION_LETTER'
  | 'FINANCIAL_PROOF';

export type NoteKind = 'GENERAL' | 'REVIEW' | 'INTERNAL';

export interface Persona {
  id: string;
  role: Role;
  name?: string;
}

export interface ApplicationDTO {
  id: string;
  studentName: string;
  studentEmail: string;
  nationality?: string;
  ieltsScore?: number;
  gpa?: number;
  course: {
    name: string;
    university: string;
    requirements?: {
      minIelts?: number;
      minGpa?: number;
      requiredDocs?: DocumentType[];
    };
  };
  stage: Stage;
  ownerAgentId: string;
  notes: { authorId: string; authorRole: string; kind: NoteKind; body: string; createdAt: string }[];
  documents: { type: DocumentType; filename: string; uploadedBy: string; uploadedAt: string }[];
  history: {
    kind: 'TRANSITION' | 'ACTION';
    fromStage?: Stage;
    toStage?: Stage;
    actionType?: ActionType;
    actorId: string;
    actorRole: string;
    reason?: string;
    at: string;
  }[];
  aiAssessments: {
    stage: Stage;
    provider: string;
    recommendation: string;
    summary: string;
    missingDocuments: DocumentType[];
    risks: { level: string; reason: string }[];
    assessedAt: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface AvailableTransition {
  to: Stage;
  allowed: boolean;
  blockedBy: { ruleId: string; message: string }[];
}

export interface AvailableAction {
  type: ActionType;
  description: string;
  allowed: boolean;
  blockedBy: { reason: string; message: string }[];
  resultingStage?: Stage;
}
