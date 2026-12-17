import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { ParseResponse } from '@folio/shared';
import { failure } from './errors.js';
import type { ResumeProvider } from './gemini.js';
import { parseResume } from './parseResume.js';
import { uploadResume } from './upload.js';
import { validatePdf } from './validatePdf.js';

export function resumeRoutes(provider: ResumeProvider) {
  const router = Router();
  const limiter = rateLimit({
    windowMs: 60_000,
    limit: 8,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => res.status(429).json(failure('RATE_LIMIT', 'Too many requests. Wait a minute and try again.')),
  });
  router.post('/parse', limiter, uploadResume, async (req, res) => {
    const data = await parseResume(validatePdf(req.file), provider);
    res.json({ success: true, data } satisfies ParseResponse);
  });
  return router;
}
