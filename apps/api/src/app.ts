import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth.js';
import { env } from './config/env.js';
import { healthRouter } from './routes/health.js';
import { errorHandler } from './middleware/errors.js';

export const app = express();
app.use(helmet());
app.use((req, res, next) => {
  const started = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`));
  next();
});
app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
app.all('/api/auth/*splat', toNodeHandler(auth));
app.use(express.json({ limit: '1mb' }));
app.use('/api/health', healthRouter);
app.use(errorHandler);
