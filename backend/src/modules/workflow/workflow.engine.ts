import { WORKFLOW_CONFIG } from '@/config/workflow.config.js';
import {
  ForbiddenError,
  InvalidTransitionError,
  RuleViolationError,
} from '@/shared/errors/app-error.js';
import type { Principal } from '@/modules/auth/auth.types.js';
import type { Stage } from '@/shared/types/domain.types.js';
import type { ApplicationDocument } from '@/modules/application/application.model.js';
import { RuleEngine } from './rules/rule.engine.js';
import type { AvailableTransition } from './workflow.types.js';

export class WorkflowEngine {
  constructor(private readonly ruleEngine: RuleEngine = new RuleEngine()) {}

  async getAvailableTransitions(
    application: ApplicationDocument,
    principal: Principal,
  ): Promise<AvailableTransition[]> {
    const fromConfig = WORKFLOW_CONFIG[application.stage];
    if (!fromConfig || fromConfig.isTerminal) return [];

    const roleAllowed = fromConfig.allowedRoles.includes(principal.role);
    const results: AvailableTransition[] = [];

    for (const to of fromConfig.allowedTransitions) {
      if (!roleAllowed) {
        results.push({
          to,
          allowed: false,
          blockedBy: [
            {
              ruleId: 'ROLE_FORBIDDEN',
              message: `Role ${principal.role} cannot transition from ${application.stage}`,
            },
          ],
        });
        continue;
      }

      const violations = await this.ruleEngine.evaluate(fromConfig.requiredRules, {
        application,
        principal,
        targetStage: to,
      });

      results.push({
        to,
        allowed: violations.length === 0,
        blockedBy: violations.map((v) => ({ ruleId: v.ruleId, message: v.message })),
      });
    }
    return results;
  }

  async validateTransition(
    application: ApplicationDocument,
    targetStage: Stage,
    principal: Principal,
  ): Promise<void> {
    const fromConfig = WORKFLOW_CONFIG[application.stage];

    if (fromConfig.isTerminal) {
      throw new InvalidTransitionError(
        `Application is in terminal stage ${application.stage}; no transitions allowed.`,
      );
    }

    if (!fromConfig.allowedTransitions.includes(targetStage)) {
      throw new InvalidTransitionError(
        `Transition ${application.stage} → ${targetStage} is not allowed by the workflow.`,
        [
          {
            code: 'INVALID_TARGET',
            message: `Allowed next stages: ${fromConfig.allowedTransitions.join(', ') || 'none'}`,
          },
        ],
      );
    }

    if (!fromConfig.allowedRoles.includes(principal.role)) {
      throw new ForbiddenError(
        `Role ${principal.role} is not permitted to move applications out of ${application.stage}.`,
      );
    }

    const violations = await this.ruleEngine.evaluate(fromConfig.requiredRules, {
      application,
      principal,
      targetStage,
    });

    if (violations.length > 0) {
      throw new RuleViolationError(
        'Transition blocked by business rules',
        violations.map((v) => ({ code: v.ruleId, message: v.message })),
      );
    }
  }

  isTerminal(stage: Stage): boolean {
    return WORKFLOW_CONFIG[stage].isTerminal === true;
  }
}
