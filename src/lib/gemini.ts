import 'server-only';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export const GEMINI_PRIMARY_MODEL = 'gemini-flash-latest';

interface GenerateJsonWithMediumThinkingParams {
  apiKey: string;
  systemInstruction: string;
  contents: string;
  timeoutMs?: number;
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
 * Generates strict JSON via gemini-flash-latest configured with MEDIUM thinking
 * to keep latency and reasoning token spend predictable. Falls back cleanly to a
 * bounded thinkingBudget if the aliased model expects budget-based config.
 */
export async function generateJsonWithMediumThinking({
  apiKey,
  systemInstruction,
  contents,
  timeoutMs = 45_000,
}: GenerateJsonWithMediumThinkingParams): Promise<string> {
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
        model: GEMINI_PRIMARY_MODEL,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          abortSignal: AbortSignal.timeout(timeoutMs),
          ...attemptConfig,
        },
      });
      const text = stripMarkdownCodeFences(response.text || '');
      if (text) return text;
    } catch (err) {
      lastError = err;
      if (i < configs.length - 1 && isThinkingConfigRejected(err)) {
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error('No response from Gemini grading model.');
}
