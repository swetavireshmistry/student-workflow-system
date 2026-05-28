import type { ApplicationDocument, NoteKind } from './application.model.js';
import type { Stage, DocumentType, ActionType } from '@/shared/types/domain.types.js';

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
  notes: Array<{ authorId: string; authorRole: string; kind: NoteKind; body: string; createdAt: string }>;
  documents: Array<{ type: DocumentType; filename: string; uploadedBy: string; uploadedAt: string }>;
  history: Array<{
    kind: 'TRANSITION' | 'ACTION';
    fromStage?: Stage;
    toStage?: Stage;
    actionType?: ActionType;
    actorId: string;
    actorRole: string;
    reason?: string;
    at: string;
  }>;
  aiAssessments: Array<{
    stage: Stage;
    provider: string;
    recommendation: string;
    summary: string;
    missingDocuments: DocumentType[];
    risks: { level: string; reason: string }[];
    assessedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export function toApplicationDTO(doc: ApplicationDocument): ApplicationDTO {
  const o = doc.toObject({ versionKey: false });
  return {
    id: doc.id,
    studentName: o.studentName,
    studentEmail: o.studentEmail,
    nationality: o.nationality,
    ieltsScore: o.ieltsScore,
    gpa: o.gpa,
    course: o.course,
    stage: o.stage,
    ownerAgentId: o.ownerAgentId,
    notes: o.notes.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() })),
    documents: o.documents.map((d) => ({ ...d, uploadedAt: d.uploadedAt.toISOString() })),
    history: o.history.map((h) => ({
      ...h,
      actionType: h.actionType as ActionType | undefined,
      at: h.at.toISOString(),
    })),
    aiAssessments: o.aiAssessments.map((a) => ({
      ...a,
      assessedAt: a.assessedAt.toISOString(),
    })),
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  };
}
