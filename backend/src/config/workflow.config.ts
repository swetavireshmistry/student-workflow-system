import type { Stage, Role } from '@/shared/types/domain.types.js';

export interface StageConfig {
  readonly allowedTransitions: readonly Stage[];
  readonly allowedRoles: readonly Role[];
  readonly requiredRules: readonly string[];
  readonly isTerminal?: boolean;
  readonly description: string;
}

export const WORKFLOW_CONFIG: Readonly<Record<Stage, StageConfig>> = {
  NEW_APP: {
    description: 'Application created by an agent; awaiting QA pickup.',
    allowedTransitions: ['QA_REVIEW'],
    allowedRoles: ['QA_OFFICER'],
    requiredRules: [],
  },
  QA_REVIEW: {
    description: 'QA team verifies completeness of submitted documents.',
    allowedTransitions: ['APP_REVIEW', 'APP_REJECTED'],
    allowedRoles: ['QA_OFFICER'],
    requiredRules: ['REQUIRED_DOCS_UPLOADED'],
  },
  APP_REVIEW: {
    description: 'Admissions officers evaluate academic / language fit.',
    allowedTransitions: ['DECISION', 'APP_REJECTED'],
    allowedRoles: ['ADMISSION_OFFICER'],
    requiredRules: ['ADMISSION_REVIEW_NOTE_EXISTS'],
  },
  DECISION: {
    description: 'Offer issued; awaiting deposit from applicant.',
    allowedTransitions: ['DEPOSIT', 'CLOSED_LOST'],
    allowedRoles: ['ADMISSION_OFFICER', 'COUNSELLOR'],
    requiredRules: [],
  },
  DEPOSIT: {
    description: 'Deposit received; CAS letter being processed.',
    allowedTransitions: ['CAS_REVIEW'],
    allowedRoles: ['ADMISSION_OFFICER', 'COUNSELLOR'],
    requiredRules: [],
  },
  CAS_REVIEW: {
    description: 'CAS issuance & visa documentation review.',
    allowedTransitions: ['ENROLMENT'],
    allowedRoles: ['ADMISSION_OFFICER'],
    requiredRules: [],
  },
  ENROLMENT: {
    description: 'Student enrolled. Terminal success state.',
    allowedTransitions: [],
    allowedRoles: [],
    requiredRules: [],
    isTerminal: true,
  },
  APP_REJECTED: {
    description: 'Application rejected by QA or Admissions. Terminal.',
    allowedTransitions: [],
    allowedRoles: [],
    requiredRules: [],
    isTerminal: true,
  },
  CLOSED_LOST: {
    description: 'Applicant did not deposit / withdrew before enrolment.',
    allowedTransitions: [],
    allowedRoles: [],
    requiredRules: [],
    isTerminal: true,
  },
};

export const AI_TRIGGER_STAGES: readonly Stage[] = ['QA_REVIEW', 'APP_REVIEW'];
