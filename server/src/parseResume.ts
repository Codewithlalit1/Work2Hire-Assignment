import { extractPdf } from './pdf.js';
import type { ResumeProvider } from './gemini.js';
import { validateExtraction } from './extraction.js';
import { normalizeProfile } from './normalize.js';
import { groundContact } from './contact.js';
import { AppError } from './errors.js';

export async function parseResume(pdf: Buffer, provider: ResumeProvider) {
  const { text } = await extractPdf(pdf);
  const extracted = validateExtraction(await provider(text));
  const profile = groundContact(normalizeProfile(extracted), text);
  const { personalInfo, about, ...sections } = profile;
  const comparable = (value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ');
  const hasDetails = personalInfo.headline || about || Object.values(sections).some((section) => section.length);
  if (!hasDetails || !comparable(text).includes(comparable(personalInfo.name))) {
    throw new AppError(422, 'NOT_A_RESUME', 'This PDF did not contain enough recognizable resume information.');
  }
  return profile;
}
