import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { failure, handleError } from './errors.js';
import type { ResumeProvider } from './gemini.js';
import { resumeRoutes } from './resumeRoutes.js';

export function createApp(clientOrigin: string, provider: ResumeProvider, serveClient = false) {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: clientOrigin, methods: ['GET', 'POST'] }));
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/resumes', resumeRoutes(provider));
  app.use('/api', (_req, res) => res.status(404).json(failure('NOT_FOUND', 'This API endpoint does not exist.')));

  const client = fileURLToPath(new URL('../../client/dist/', import.meta.url));
  if (serveClient && existsSync(client)) app.use(express.static(client));
  app.use(handleError);
  return app;
}
