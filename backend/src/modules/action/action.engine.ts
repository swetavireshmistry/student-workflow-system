import { ACTIONS_CONFIG } from '@/config/actions.config.js';
import { ACTIONS, type ActionType } from '@/shared/types/domain.types.js';
import {
  ActionNotAvailableError,
  ForbiddenError,
  RuleViolationError,
} from '@/shared/errors/app-error.js';
import type { Principal } from '@/modules/auth/auth.types.js';
import type { ApplicationDocument } from '@/modules/application/application.model.js';
import { RuleEngine } from '@/modules/workflow/rules/rule.engine.js';
import type { AvailableAction } from './action.types.js';

export class ActionEngine {
  constructor(private readonly ruleEngine: RuleEngine = new RuleEngine()) {}

  async getAvailableActions(
    application: ApplicationDocument,
    principal: Principal,
  ): Promise<AvailableAction[]> {
    const out: AvailableAction[] = [];

    for (const type of ACTIONS) {
      const cfg = ACTIONS_CONFIG[type];
      const blockedBy: { reason: string; message: string }[] = [];

      if (!cfg.allowedStages.includes(application.stage)) {
        blockedBy.push({
          reason: 'STAGE_NOT_ALLOWED',
          message: `Action ${type} is not available from stage ${application.stage}`,
        });
      }
      if (!cfg.allowedRoles.includes(principal.role)) {
        blockedBy.push({
          reason: 'ROLE_NOT_ALLOWED',
          message: `Role ${principal.role} cannot perform action ${type}`,
        });
      }

      if (blockedBy.length === 0 && cfg.requiredRules.length > 0) {
        const violations = await this.ruleEngine.evaluate(cfg.requiredRules, {
          application,
          principal,
        });
        for (const v of violations) {
          blockedBy.push({ reason: v.ruleId, message: v.message });
        }
      }

      out.push({
        type,
        description: cfg.description,
        allowed: blockedBy.length === 0,
        blockedBy,
        resultingStage: cfg.resultingStage,
      });
    }
    return out;
  }

  async validateAction(
    application: ApplicationDocument,
    type: ActionType,
    principal: Principal,
  ): Promise<void> {
    const cfg = ACTIONS_CONFIG[type];

    if (!cfg.allowedStages.includes(application.stage)) {
      throw new ActionNotAvailableError(
        `Action ${type} is not available from stage ${application.stage}`,
      );
    }
    if (!cfg.allowedRoles.includes(principal.role)) {
      throw new ForbiddenError(
        `Role ${principal.role} cannot perform action ${type}`,
      );
    }

    if (cfg.requiredRules.length > 0) {
      const violations = await this.ruleEngine.evaluate(cfg.requiredRules, {
        application,
        principal,
      });
      if (violations.length > 0) {
        throw new RuleViolationError(
          `Action ${type} blocked by business rules`,
          violations.map((v) => ({ code: v.ruleId, message: v.message })),
        );
      }
    }
  }
}
