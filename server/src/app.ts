import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

export function createApp(clientOrigin: string) {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: clientOrigin, methods: ['GET', 'POST'] }));
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  return app;
}
