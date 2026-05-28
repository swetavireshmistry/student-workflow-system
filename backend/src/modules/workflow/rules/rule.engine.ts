import { RULE_REGISTRY } from './transition.rules.js';
import type { Rule, RuleContext, RuleViolation } from './rule.types.js';

export class RuleEngine {
  constructor(private readonly registry: Readonly<Record<string, Rule>> = RULE_REGISTRY) {}

  async evaluate(ruleIds: readonly string[], ctx: RuleContext): Promise<RuleViolation[]> {
    if (ruleIds.length === 0) return [];

    const rules = ruleIds.map((id) => {
      const rule = this.registry[id];
      if (!rule) throw new Error(`Unknown rule id in workflow config: ${id}`);
      return rule;
    });

    const results = await Promise.all(rules.map((r) => Promise.resolve(r.evaluate(ctx))));
    return results.flat();
  }
}
