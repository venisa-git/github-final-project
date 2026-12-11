import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import routeRoutes from './routes/routeRoutes.js';
import { getCachedGraph } from './services/graphCacheService.js';

export function createApp() {
  const app = express();

  const allowedOrigins =
    env.corsOrigin === '*'
      ? true
      : env.corsOrigin
          .split(',')
          .map((o) => o.trim().replace(/\/+$/, ''))
          .filter(Boolean);

  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins
    })
  );
  app.use(express.json());

  app.get('/api/v1/health', (_req, res) => {
    const graph = getCachedGraph();
    res.json({
      status: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'json-fallback',
      graphSource: graph.source,
      nodeCount: graph.nodeCount,
      edgeCount: graph.edgeCount
    });
  });

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/locations', locationRoutes);
  app.use('/api/v1/route', routeRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
