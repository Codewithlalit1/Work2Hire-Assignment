import { GoogleGenAI } from '@google/genai';
import { profileSchema } from '@folio/shared';
import { z } from 'zod';
import { AppError } from './errors.js';
import { resumeInstructions } from './resumePrompt.js';

export type ResumeProvider = (text: string) => Promise<unknown>;

const { $schema: _dialect, ...responseJsonSchema } = z.toJSONSchema(
  z.object({ profile: profileSchema.nullable() }),
  { io: 'input' },
);

export function createGeminiProvider(apiKey: string, model: string): ResumeProvider {
  const client = new GoogleGenAI({ apiKey });
  return async (text) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      let response;
      try {
        response = await client.models.generateContent({
          model,
          contents: JSON.stringify({ resumeText: text }),
          config: {
            systemInstruction: resumeInstructions,
            responseMimeType: 'application/json',
            responseJsonSchema,
            abortSignal: AbortSignal.timeout(18_000),
            httpOptions: { retryOptions: { attempts: 1 } },
          },
        });
      } catch (error) {
        const status = typeof error === 'object' && error !== null && 'status' in error
          ? Number(error.status) : null;
        if (attempt === 0 && (status === null || status === 429 || (status !== null && status >= 500))) {
          await new Promise((resolve) => setTimeout(resolve, 400));
          continue;
        }
        break;
      }
      try {
        return JSON.parse(response.text ?? '') as unknown;
      } catch {
        throw new AppError(502, 'INVALID_PROVIDER_RESPONSE', 'Gemini returned an unreadable result. Try generating again.');
      }
    }
    throw new AppError(503, 'PROVIDER_UNAVAILABLE', 'Gemini is temporarily unavailable. Please try again shortly.');
  };
}
