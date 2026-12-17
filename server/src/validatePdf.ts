import { extname } from 'node:path';
import { MAX_PDF_BYTES } from '@folio/shared';
import { AppError } from './errors.js';

export function validatePdf(file: Express.Multer.File | undefined): Buffer {
  if (!file) throw new AppError(400, 'MISSING_FILE', 'Choose a PDF resume to continue.');
  if (file.size > MAX_PDF_BYTES) {
    throw new AppError(413, 'FILE_TOO_LARGE', 'Choose a PDF that is 5 MB or smaller.');
  }
  if (
    extname(file.originalname).toLowerCase() !== '.pdf' ||
    file.mimetype !== 'application/pdf' ||
    file.buffer.subarray(0, 5).toString('ascii') !== '%PDF-'
  ) {
    throw new AppError(415, 'INVALID_FILE_TYPE', 'Please upload a valid PDF resume.');
  }
  return file.buffer;
}
