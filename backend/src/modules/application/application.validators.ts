import { z } from 'zod';
import { STAGES, DOCUMENT_TYPES, ACTIONS } from '@/shared/types/domain.types.js';

export const CreateApplicationSchema = z.object({
  studentName: z.string().min(1).max(120),
  studentEmail: z.string().email(),
  nationality: z.string().min(1).max(60).optional(),
  ieltsScore: z.number().min(0).max(9).optional(),
  gpa: z.number().min(0).max(10).optional(),
  course: z.object({
    name: z.string().min(1),
    university: z.string().min(1),
    requirements: z
      .object({
        minIelts: z.number().min(0).max(9).optional(),
        minGpa: z.number().min(0).max(10).optional(),
        requiredDocs: z.array(z.enum(DOCUMENT_TYPES)).optional(),
      })
      .optional(),
  }),
});

export const ListApplicationsQuerySchema = z.object({
  stage: z.enum(STAGES).optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export const TransitionSchema = z.object({
  toStage: z.enum(STAGES),
  reason: z.string().max(500).optional(),
});

export const ActionSchema = z.object({
  type: z.enum(ACTIONS),
  reason: z.string().max(500).optional(),
});

export const AddNoteSchema = z.object({
  kind: z.enum(['GENERAL', 'REVIEW', 'INTERNAL']),
  body: z.string().min(1).max(4000),
});

export const UploadDocumentSchema = z.object({
  type: z.enum(DOCUMENT_TYPES),
  filename: z.string().min(1).max(255),
});

export const ApplicationIdParamSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid application id'),
});

export type CreateApplicationInput = z.infer<typeof CreateApplicationSchema>;
export type ListApplicationsQuery = z.infer<typeof ListApplicationsQuerySchema>;
export type TransitionInput = z.infer<typeof TransitionSchema>;
export type ActionInput = z.infer<typeof ActionSchema>;
export type AddNoteInput = z.infer<typeof AddNoteSchema>;
export type UploadDocumentInput = z.infer<typeof UploadDocumentSchema>;
