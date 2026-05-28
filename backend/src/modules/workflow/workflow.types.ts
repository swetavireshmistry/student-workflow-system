import type { Stage } from '@/shared/types/domain.types.js';

export interface TransitionResult {
  readonly from: Stage;
  readonly to: Stage;
  readonly at: Date;
  readonly actorId: string;
  readonly reason?: string;
}

export interface AvailableTransition {
  readonly to: Stage;
  readonly allowed: boolean;
  readonly blockedBy: readonly { ruleId: string; message: string }[];
}
