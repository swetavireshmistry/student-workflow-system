import type {
  AIProvider,
  AssessmentPayload,
  AssessmentResult,
} from '../ai.types.js';
import { AppError } from '@/shared/errors/app-error.js';

export class OpenAIProvider implements AIProvider {
  readonly name = 'openai';

  constructor(
    private readonly opts: {
      apiKey: string;
      model: string;
    },
  ) {
    if (!opts.apiKey) {
      throw new AppError({
        code: 'AI_PROVIDER_ERROR',
        message: 'OPENAI_API_KEY is required when AI_PROVIDER=openai',
        statusCode: 500,
      });
    }
  }

  async assessApplication(payload: AssessmentPayload): Promise<AssessmentResult> {
    const raw = await this.callOpenAI(payload);
    return this.parseResult(raw);
  }

  private async callOpenAI(_payload: AssessmentPayload): Promise<string> {
    throw new AppError({
      code: 'AI_PROVIDER_ERROR',
      message:
        'OpenAI provider is a scaffold. Set AI_PROVIDER=mock or wire the OpenAI SDK in openai.provider.ts.',
      statusCode: 501,
    });
  }

  private parseResult(raw: string): AssessmentResult {
    const parsed = JSON.parse(raw) as Omit<AssessmentResult, 'provider' | 'assessedAt'>;
    return {
      ...parsed,
      provider: this.name,
      assessedAt: new Date().toISOString(),
    };
  }
}
