import { env } from '@/config/env.js';
import { logger } from '@/shared/logger/logger.js';
import { withRetry, withTimeout, TimeoutError } from '@/shared/utils/with-retry.js';
import { MockAIProvider } from './providers/mock.provider.js';
import { OpenAIProvider } from './providers/openai.provider.js';
import { GeminiProvider } from './providers/gemini.provider.js';
import type { AIProvider, AssessmentPayload, AssessmentResult } from './ai.types.js';

export class AIService {
  constructor(private readonly provider: AIProvider = createProvider()) {}

  async assess(payload: AssessmentPayload): Promise<AssessmentResult> {
    try {
      return await withRetry(
        () => withTimeout(this.provider.assessApplication(payload), env.AI_TIMEOUT_MS),
        {
          maxRetries: env.AI_MAX_RETRIES,
          onRetry: (err, attempt) =>
            logger.warn({ err, attempt, provider: this.provider.name }, 'AI assessment retry'),
        },
      );
    } catch (err) {
      logger.error({ err, provider: this.provider.name }, 'AI assessment failed; returning advisory fallback');
      return {
        missingDocuments: [],
        risks: [
          {
            level: 'medium',
            reason:
              err instanceof TimeoutError
                ? 'AI assessment timed out, proceed with manual review.'
                : 'AI assessment unavailable, proceed with manual review.',
          },
        ],
        recommendation: 'needs_manual_review',
        summary: 'AI service degraded, assessment is best-effort advisory only.',
        provider: `${this.provider.name}:fallback`,
        assessedAt: new Date().toISOString(),
      };
    }
  }
}

function createProvider(): AIProvider {
  switch (env.AI_PROVIDER) {
    case 'gemini':
      return new GeminiProvider({
        apiKey: env.GEMINI_API_KEY ?? '',
        model: env.GEMINI_MODEL,
      });
    case 'openai':
      return new OpenAIProvider({
        apiKey: env.OPENAI_API_KEY ?? '',
        model: env.OPENAI_MODEL,
      });
    case 'mock':
    default:
      return new MockAIProvider();
  }
}
