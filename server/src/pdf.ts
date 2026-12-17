import { PDFParse, PasswordException } from 'pdf-parse';
import { AppError } from './errors.js';

export const MAX_PAGES = 12;
export const MAX_TEXT = 35_000;

export async function extractPdf(buffer: Buffer): Promise<{ text: string }> {
  // The parser may transfer its input. Copy bytes out of the pooled upload buffer.
  const parser = new PDFParse({ data: Uint8Array.from(buffer), verbosity: 0 });
  try {
    const info = await parser.getInfo();
    if (info.total > MAX_PAGES) {
      throw new AppError(422, 'PAGE_LIMIT', `Choose a resume with at most ${MAX_PAGES} pages.`);
    }
    const result = await parser.getText();
    const text = result.pages.map((page) => page.text.trim()).join('\n\n').trim();
    if ((text.match(/[\p{L}\p{N}]/gu) ?? []).length < 10) {
      throw new AppError(422, 'NO_EXTRACTABLE_TEXT', 'This PDF has too little selectable text. Scanned resumes are currently unsupported.');
    }
    if (text.length > MAX_TEXT) {
      throw new AppError(422, 'TEXT_LIMIT', 'This PDF contains too much text. Upload a shorter resume.');
    }
    return { text };
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof PasswordException) {
      throw new AppError(422, 'PASSWORD_PROTECTED', 'Remove the PDF password and try again.');
    }
    throw new AppError(422, 'INVALID_PDF', 'This PDF could not be read. Export it again and retry.');
  } finally {
    await parser.destroy().catch(() => console.error('PDF parser cleanup failed'));
  }
}
