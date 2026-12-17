import multer from 'multer';
import { MAX_PDF_BYTES } from '@folio/shared';

export const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_BYTES + 1, files: 1, fields: 0, parts: 2 },
}).single('resume');
