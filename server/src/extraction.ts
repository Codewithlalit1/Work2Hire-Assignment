import { profileSchema } from '@folio/shared';
import { z } from 'zod';
import { AppError } from './errors.js';

const extractionSchema = z.object({ profile: profileSchema.nullable() });

export function validateExtraction(value: unknown) {
  const parsed = extractionSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(502, 'INVALID_PROVIDER_RESPONSE', 'Gemini returned an incomplete result. Try generating again.');
  }
  if (!parsed.data.profile) {
    throw new AppError(422, 'NOT_A_RESUME', 'This PDF did not contain a recognizable resume.');
  }
  return parsed.data.profile;
}
