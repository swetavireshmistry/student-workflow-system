import { Schema, model, type HydratedDocument, type Model } from 'mongoose';
import { STAGES, DOCUMENT_TYPES, type Stage, type DocumentType } from '@/shared/types/domain.types.js';

export type NoteKind = 'GENERAL' | 'REVIEW' | 'INTERNAL';

export interface NoteSub {
  authorId: string;
  authorRole: string;
  kind: NoteKind;
  body: string;
  createdAt: Date;
}

export interface DocumentSub {
  type: DocumentType;
  filename: string;
  uploadedBy: string;
  uploadedAt: Date;
}

export interface HistoryEntrySub {
  kind: 'TRANSITION' | 'ACTION';
  fromStage?: Stage;
  toStage?: Stage;
  actionType?: string;
  actorId: string;
  actorRole: string;
  reason?: string;
  at: Date;
}

export interface AIAssessmentSub {
  stage: Stage;
  provider: string;
  recommendation: string;
  summary: string;
  missingDocuments: DocumentType[];
  risks: { level: string; reason: string }[];
  assessedAt: Date;
}

export interface ApplicationProps {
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
  notes: NoteSub[];
  documents: DocumentSub[];
  history: HistoryEntrySub[];
  aiAssessments: AIAssessmentSub[];
  createdAt: Date;
  updatedAt: Date;
}

export type ApplicationDocument = HydratedDocument<ApplicationProps>;
export type ApplicationModel = Model<ApplicationProps>;

const NoteSchema = new Schema<NoteSub>(
  {
    authorId: { type: String, required: true },
    authorRole: { type: String, required: true },
    kind: { type: String, enum: ['GENERAL', 'REVIEW', 'INTERNAL'], required: true },
    body: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const DocumentSchema = new Schema<DocumentSub>(
  {
    type: { type: String, enum: DOCUMENT_TYPES as unknown as string[], required: true },
    filename: { type: String, required: true },
    uploadedBy: { type: String, required: true },
    uploadedAt: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const HistorySchema = new Schema<HistoryEntrySub>(
  {
    kind: { type: String, enum: ['TRANSITION', 'ACTION'], required: true },
    fromStage: { type: String, enum: STAGES as unknown as string[] },
    toStage: { type: String, enum: STAGES as unknown as string[] },
    actionType: { type: String },
    actorId: { type: String, required: true },
    actorRole: { type: String, required: true },
    reason: { type: String },
    at: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const AIAssessmentSchema = new Schema<AIAssessmentSub>(
  {
    stage: { type: String, enum: STAGES as unknown as string[], required: true },
    provider: { type: String, required: true },
    recommendation: { type: String, required: true },
    summary: { type: String, required: true },
    missingDocuments: [{ type: String, enum: DOCUMENT_TYPES as unknown as string[] }],
    risks: [
      {
        _id: false,
        level: { type: String, required: true },
        reason: { type: String, required: true },
      },
    ],
    assessedAt: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const ApplicationSchema = new Schema<ApplicationProps>(
  {
    studentName: { type: String, required: true, trim: true },
    studentEmail: { type: String, required: true, trim: true, lowercase: true },
    nationality: { type: String, trim: true },
    ieltsScore: { type: Number, min: 0, max: 9 },
    gpa: { type: Number, min: 0 },
    course: {
      name: { type: String, required: true },
      university: { type: String, required: true },
      requirements: {
        minIelts: Number,
        minGpa: Number,
        requiredDocs: [{ type: String, enum: DOCUMENT_TYPES as unknown as string[] }],
      },
    },
    stage: { type: String, enum: STAGES as unknown as string[], required: true, default: 'NEW_APP', index: true },
    ownerAgentId: { type: String, required: true, index: true },
    notes: { type: [NoteSchema], default: [] },
    documents: { type: [DocumentSchema], default: [] },
    history: { type: [HistorySchema], default: [] },
    aiAssessments: { type: [AIAssessmentSchema], default: [] },
  },
  {
    timestamps: true,
    collection: 'applications',
  },
);

ApplicationSchema.index({ ownerAgentId: 1, stage: 1 });
ApplicationSchema.index({ createdAt: -1 });

export const Application: ApplicationModel = model<ApplicationProps>('Application', ApplicationSchema);
