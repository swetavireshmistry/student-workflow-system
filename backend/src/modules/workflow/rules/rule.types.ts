import type { ApplicationDocument } from '@/modules/application/application.model.js';
import type { Principal } from '@/modules/auth/auth.types.js';
import type { Stage } from '@/shared/types/domain.types.js';

export interface RuleContext {
  readonly application: ApplicationDocument;
  readonly principal: Principal;
  readonly targetStage?: Stage;
}

export interface RuleViolation {
  readonly ruleId: string;
  readonly message: string;
}

export interface Rule {
  readonly id: string;
  readonly description: string;
  evaluate(ctx: RuleContext): RuleViolation[] | Promise<RuleViolation[]>;
}
