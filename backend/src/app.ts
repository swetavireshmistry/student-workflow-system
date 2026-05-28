import express, { type Express } from 'express';
import cors from 'cors';
import { authMiddleware } from '@/modules/auth/auth.middleware.js';
import { errorMiddleware, notFoundMiddleware } from '@/shared/middleware/error.middleware.js';
import { applicationRoutes } from '@/modules/application/application.routes.js';
import { WORKFLOW_CONFIG } from '@/config/workflow.config.js';
import { ACTIONS_CONFIG } from '@/config/actions.config.js';
import { ROLE_PERMISSIONS } from '@/config/rbac.config.js';

export function createApp(): Express {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.get('/meta/workflow', (_req, res) => res.json({ data: WORKFLOW_CONFIG }));
  app.get('/meta/actions', (_req, res) => res.json({ data: ACTIONS_CONFIG }));
  app.get('/meta/rbac', (_req, res) => res.json({ data: ROLE_PERMISSIONS }));

  app.use('/applications', authMiddleware(), applicationRoutes());

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);
  return app;
}
