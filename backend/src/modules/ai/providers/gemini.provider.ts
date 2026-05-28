import {
  GoogleGenerativeAI,
  SchemaType,
  type GenerativeModel,
  type Schema,
} from '@google/generative-ai';
import type {
  AIProvider,
  AssessmentPayload,
  AssessmentResult,
  Recommendation,
  RiskLevel,
} from '../ai.types.js';
import { AppError } from '@/shared/errors/app-error.js';
import { logger } from '@/shared/logger/logger.js';

const SYSTEM_INSTRUCTION = `You are an admissions readiness assessor for a university CRM.
You receive an applicant's submitted data and the target course's requirements.
Your job is to flag missing documents, score risks, and recommend whether the
application can proceed to human review.

Strict rules:
- Reply ONLY with JSON matching the provided schema.
- Be terse. One short sentence per risk.
- "missingDocuments" must use the same uppercase document type identifiers
  found in the payload (e.g. "PASSPORT", "TRANSCRIPT", "IELTS").
- "recommendation" must be one of: proceed | needs_manual_review | reject.
- Never recommend "reject" without at least one "high"-level risk.
- This assessment is advisory — a human makes the final call.`;

const RESPONSE_SCHEMA: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    missingDocuments: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    risks: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          level: {
            type: SchemaType.STRING,
            format: 'enum',
            enum: ['low', 'medium', 'high'],
          },
          reason: { type: SchemaType.STRING },
        },
        required: ['level', 'reason'],
      },
    },
    recommendation: {
      type: SchemaType.STRING,
      format: 'enum',
      enum: ['proceed', 'needs_manual_review', 'reject'],
    },
    summary: { type: SchemaType.STRING },
  },
  required: ['missingDocuments', 'risks', 'recommendation', 'summary'],
};

export class GeminiProvider implements AIProvider {
  readonly name = 'gemini';
  private readonly model: GenerativeModel;

  constructor(opts: { apiKey: string; model: string }) {
    if (!opts.apiKey) {
      throw new AppError({
        code: 'AI_PROVIDER_ERROR',
        message: 'GEMINI_API_KEY is required when AI_PROVIDER=gemini',
        statusCode: 500,
      });
    }
    const genAI = new GoogleGenerativeAI(opts.apiKey);
    this.model = genAI.getGenerativeModel({
      model: opts.model,
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.2,
      },
    });
  }

  async assessApplication(payload: AssessmentPayload): Promise<AssessmentResult> {
    const prompt = this.buildPrompt(payload);
    const result = await this.model.generateContent(prompt);
    const text = result.response.text();
    return this.parse(text);
  }

  private buildPrompt(p: AssessmentPayload): string {
    return [
      'Assess this application for readiness to advance to the next workflow stage.',
      `Stage being entered: ${p.stage}`,
      '',
      'Applicant:',
      JSON.stringify(p.student, null, 2),
      '',
      'Course (incl. requirements):',
      JSON.stringify(p.course, null, 2),
      '',
      'Documents uploaded:',
      JSON.stringify(p.documents.map((d) => d.type)),
    ].join('\n');
  }

  private parse(raw: string): AssessmentResult {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      logger.warn({ err, raw: raw.slice(0, 200) }, 'Gemini returned non-JSON; throwing for retry');
      throw new AppError({
        code: 'AI_PROVIDER_ERROR',
        message: `Gemini returned non-JSON response`,
        statusCode: 502,
      });
    }

    const obj = parsed as Record<string, unknown>;

    const missingDocuments = Array.isArray(obj.missingDocuments)
      ? (obj.missingDocuments as unknown[]).filter((x): x is string => typeof x === 'string')
      : [];

    const risks = Array.isArray(obj.risks)
      ? (obj.risks as unknown[]).flatMap((r) => {
          if (typeof r !== 'object' || r === null) return [];
          const rr = r as Record<string, unknown>;
          const level = (rr.level as RiskLevel) ?? 'medium';
          const reason = typeof rr.reason === 'string' ? rr.reason : '';
          if (!reason) return [];
          return [{ level, reason }];
        })
      : [];

    const recommendation = (obj.recommendation as Recommendation) ?? 'needs_manual_review';
    const summary = typeof obj.summary === 'string' ? obj.summary : '';

    return {
      missingDocuments: missingDocuments as AssessmentResult['missingDocuments'],
      risks,
      recommendation,
      summary,
      provider: this.name,
      assessedAt: new Date().toISOString(),
    };
  }
}
