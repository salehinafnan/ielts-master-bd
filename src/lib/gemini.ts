import 'server-only';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

/**
 * Grading runs on a pinned, stable model so the same answer gets the same
 * treatment over time. Override with GEMINI_GRADING_MODEL when upgrading, and
 * re-check grading against examiner-scored samples before switching.
 */
export const GEMINI_PRIMARY_MODEL = process.env.GEMINI_GRADING_MODEL?.trim() || 'gemini-3.8-flash';

/** Used only if the pinned model is unavailable to this API key. */
const GEMINI_FALLBACK_MODEL = 'gemini-flash-latest';

interface GenerateJsonWithMediumThinkingParams {
  apiKey: string;
  systemInstruction: string;
  contents: string;
  /** JSON Schema the response must follow. */
  responseJsonSchema?: unknown;
  timeoutMs?: number;
}

function isModelNotFound(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { status?: unknown; message?: unknown };
  const msg = typeof record.message === 'string' ? record.message.toLowerCase() : '';
  return record.status === 404 || (msg.includes('model') && msg.includes('not found'));
}

function isThinkingConfigRejected(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { status?: unknown; message?: unknown };
  const status = typeof record.status === 'number' ? record.status : null;
  const msg = typeof record.message === 'string' ? record.message.toLowerCase() : '';
  return (
    status === 400 ||
    msg.includes('thinking') ||
    msg.includes('thinking_level') ||
    msg.includes('thinkinglevel') ||
    msg.includes('thinking_budget')
  );
}

export function stripMarkdownCodeFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```json')) {
    return trimmed.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim();
  }
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```\s*/, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

/**
 * Generates strict JSON with MEDIUM thinking to keep latency and reasoning
 * token spend predictable. Falls back to a bounded thinkingBudget if the model
 * expects budget-based config. Temperature is left at the model default, as
 * Google advises for Gemini 3 models.
 */
export async function generateJsonWithMediumThinking(
  params: GenerateJsonWithMediumThinkingParams
): Promise<string> {
  try {
    return await generateWithModel(GEMINI_PRIMARY_MODEL, params);
  } catch (err) {
    if (GEMINI_PRIMARY_MODEL !== GEMINI_FALLBACK_MODEL && isModelNotFound(err)) {
      console.warn(
        `Gemini model "${GEMINI_PRIMARY_MODEL}" is unavailable; falling back to "${GEMINI_FALLBACK_MODEL}". Set GEMINI_GRADING_MODEL to a model this key can use.`
      );
      return generateWithModel(GEMINI_FALLBACK_MODEL, params);
    }
    throw err;
  }
}

async function generateWithModel(
  model: string,
  { apiKey, systemInstruction, contents, responseJsonSchema, timeoutMs = 45_000 }: GenerateJsonWithMediumThinkingParams
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });

  const configs: Array<{
    thinkingConfig?: { thinkingLevel?: ThinkingLevel; thinkingBudget?: number };
  }> = [
    { thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM } },
    { thinkingConfig: { thinkingBudget: 2048 } },
    {},
  ];

  let lastError: unknown = null;

  for (let i = 0; i < configs.length; i++) {
    const attemptConfig = configs[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          ...(responseJsonSchema ? { responseJsonSchema } : {}),
          abortSignal: AbortSignal.timeout(timeoutMs),
          ...attemptConfig,
        },
      });
      const text = stripMarkdownCodeFences(response.text || '');
      if (text) return text;
    } catch (err) {
      lastError = err;
      if (i < configs.length - 1 && !isModelNotFound(err) && isThinkingConfigRejected(err)) {
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error('No response from Gemini grading model.');
}
