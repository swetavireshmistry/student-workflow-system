import type { ActionType } from '@/shared/types/domain.types.js';

export interface AvailableAction {
  readonly type: ActionType;
  readonly description: string;
  readonly allowed: boolean;
  readonly blockedBy: readonly { reason: string; message: string }[];
  readonly resultingStage?: string;
}
