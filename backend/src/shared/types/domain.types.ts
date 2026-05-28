export const STAGES = [
  'NEW_APP',
  'QA_REVIEW',
  'APP_REVIEW',
  'DECISION',
  'DEPOSIT',
  'CAS_REVIEW',
  'ENROLMENT',
  'APP_REJECTED',
  'CLOSED_LOST',
] as const;

export type Stage = (typeof STAGES)[number];

export const TERMINAL_STAGES = ['ENROLMENT', 'APP_REJECTED', 'CLOSED_LOST'] as const;
export type TerminalStage = (typeof TERMINAL_STAGES)[number];

export const ROLES = ['AGENT', 'COUNSELLOR', 'QA_OFFICER', 'ADMISSION_OFFICER'] as const;
export type Role = (typeof ROLES)[number];

export const ACTIONS = [
  'DEFER',
  'WITHDRAW',
  'CANCEL',
  'REFUND',
  'CHANGE_COURSE',
  'DROP_OUT',
] as const;

export type ActionType = (typeof ACTIONS)[number];

export const DOCUMENT_TYPES = [
  'PASSPORT',
  'TRANSCRIPT',
  'IELTS',
  'STATEMENT_OF_PURPOSE',
  'RECOMMENDATION_LETTER',
  'FINANCIAL_PROOF',
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];
