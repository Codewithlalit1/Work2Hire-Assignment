import type { ErrorRequestHandler } from 'express';
import type { ApiFailure } from '@folio/shared';
import { MulterError } from 'multer';

export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function failure(code: string, message: string): ApiFailure {
  return { success: false, error: { code, message } };
}

export const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof AppError) {
    res.status(error.status).json(failure(error.code, error.message));
    return;
  }
  if (error instanceof MulterError && error.code === 'LIMIT_FILE_SIZE') {
    res.status(413).json(failure('FILE_TOO_LARGE', 'Choose a PDF that is 5 MB or smaller.'));
    return;
  }
  if (error instanceof MulterError || (error instanceof Error && /boundary|end of form/i.test(error.message))) {
    res.status(400).json(failure('INVALID_UPLOAD', 'Send one PDF in the resume field.'));
    return;
  }
  // Provider and parser errors may include resume text. Keep internal error details out of logs.
  console.error('Unhandled Folio request error');
  res.status(500).json(failure('INTERNAL_ERROR', 'Something went wrong. Please try again.'));
};
