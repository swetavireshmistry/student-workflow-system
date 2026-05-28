import type { ActionType, Role, Stage } from '@/shared/types/domain.types.js';

export interface ActionConfig {
  readonly description: string;
  readonly allowedStages: readonly Stage[];
  readonly allowedRoles: readonly Role[];
  readonly resultingStage?: Stage;
  readonly requiredRules: readonly string[];
}

export const ACTIONS_CONFIG: Readonly<Record<ActionType, ActionConfig>> = {
  DEFER: {
    description: 'Defer the application to a later intake.',
    allowedStages: ['APP_REVIEW', 'DECISION', 'DEPOSIT'],
    allowedRoles: ['ADMISSION_OFFICER', 'COUNSELLOR'],
    requiredRules: [],
  },
  WITHDRAW: {
    description: 'Applicant chose to withdraw before enrolment.',
    allowedStages: ['NEW_APP', 'QA_REVIEW', 'APP_REVIEW', 'DECISION', 'DEPOSIT'],
    allowedRoles: ['AGENT', 'COUNSELLOR', 'ADMISSION_OFFICER'],
    resultingStage: 'CLOSED_LOST',
    requiredRules: [],
  },
  CANCEL: {
    description: 'Cancel application (operator-initiated).',
    allowedStages: ['NEW_APP', 'QA_REVIEW'],
    allowedRoles: ['COUNSELLOR', 'ADMISSION_OFFICER'],
    resultingStage: 'CLOSED_LOST',
    requiredRules: [],
  },
  REFUND: {
    description: 'Refund issued — only valid once a deposit has been recorded.',
    allowedStages: ['DEPOSIT', 'CAS_REVIEW'],
    allowedRoles: ['ADMISSION_OFFICER'],
    resultingStage: 'CLOSED_LOST',
    requiredRules: [],
  },
  CHANGE_COURSE: {
    description: 'Change the course on the application.',
    allowedStages: ['NEW_APP', 'QA_REVIEW', 'APP_REVIEW', 'DECISION'],
    allowedRoles: ['COUNSELLOR', 'ADMISSION_OFFICER'],
    requiredRules: [],
  },
  DROP_OUT: {
    description: 'Student dropped out post-enrolment.',
    allowedStages: ['ENROLMENT'],
    allowedRoles: ['ADMISSION_OFFICER'],
    requiredRules: [],
  },
};
