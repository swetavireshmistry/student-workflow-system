import type { Rule } from './rule.types.js';
import type { DocumentType } from '@/shared/types/domain.types.js';

const REQUIRED_DOCS_FOR_APP_REVIEW: readonly DocumentType[] = [
  'PASSPORT',
  'TRANSCRIPT',
  'IELTS',
];

export const requiredDocsUploadedRule: Rule = {
  id: 'REQUIRED_DOCS_UPLOADED',
  description: 'All required application documents must be uploaded before QA can advance the application.',
  evaluate({ application }) {
    const uploaded = new Set(application.documents.map((d) => d.type));
    const missing = REQUIRED_DOCS_FOR_APP_REVIEW.filter((t) => !uploaded.has(t));
    if (missing.length === 0) return [];
    return [
      {
        ruleId: 'REQUIRED_DOCS_UPLOADED',
        message: `Missing required documents: ${missing.join(', ')}`,
      },
    ];
  },
};

export const admissionReviewNoteExistsRule: Rule = {
  id: 'ADMISSION_REVIEW_NOTE_EXISTS',
  description:
    'An admission review note must be recorded before an application can move to DECISION.',
  evaluate({ application }) {
    const hasReviewNote = application.notes.some((n) => n.kind === 'REVIEW');
    if (hasReviewNote) return [];
    return [
      {
        ruleId: 'ADMISSION_REVIEW_NOTE_EXISTS',
        message:
          'An admission review note (kind=REVIEW) is required before transitioning to DECISION.',
      },
    ];
  },
};

export const RULE_REGISTRY: Readonly<Record<string, Rule>> = Object.freeze({
  [requiredDocsUploadedRule.id]: requiredDocsUploadedRule,
  [admissionReviewNoteExistsRule.id]: admissionReviewNoteExistsRule,
});
