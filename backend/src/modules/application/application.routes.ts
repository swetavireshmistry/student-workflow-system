import { Router } from 'express';
import { ApplicationController } from './application.controller.js';
import { validate } from '@/shared/middleware/validate.middleware.js';
import { asyncHandler } from '@/shared/middleware/async-handler.js';
import { requirePermission } from '@/modules/auth/auth.middleware.js';
import { PERMISSIONS } from '@/config/rbac.config.js';
import {
  CreateApplicationSchema,
  ListApplicationsQuerySchema,
  TransitionSchema,
  ActionSchema,
  AddNoteSchema,
  UploadDocumentSchema,
  ApplicationIdParamSchema,
} from './application.validators.js';

export function applicationRoutes(): Router {
  const router = Router();
  const ctrl = new ApplicationController();

  router.post(
    '/',
    requirePermission(PERMISSIONS.APPLICATION_CREATE),
    validate(CreateApplicationSchema),
    asyncHandler(ctrl.create),
  );

  router.get(
    '/',
    validate(ListApplicationsQuerySchema, 'query'),
    asyncHandler(ctrl.list),
  );

  router.get(
    '/:id',
    validate(ApplicationIdParamSchema, 'params'),
    asyncHandler(ctrl.getById),
  );

  router.post(
    '/:id/transition',
    requirePermission(PERMISSIONS.APPLICATION_TRANSITION),
    validate(ApplicationIdParamSchema, 'params'),
    validate(TransitionSchema),
    asyncHandler(ctrl.transition),
  );

  router.post(
    '/:id/actions',
    requirePermission(PERMISSIONS.APPLICATION_ACTION),
    validate(ApplicationIdParamSchema, 'params'),
    validate(ActionSchema),
    asyncHandler(ctrl.applyAction),
  );

  router.post(
    '/:id/notes',
    requirePermission(PERMISSIONS.APPLICATION_NOTE_ADD),
    validate(ApplicationIdParamSchema, 'params'),
    validate(AddNoteSchema),
    asyncHandler(ctrl.addNote),
  );

  router.post(
    '/:id/documents',
    requirePermission(PERMISSIONS.APPLICATION_DOC_UPLOAD),
    validate(ApplicationIdParamSchema, 'params'),
    validate(UploadDocumentSchema),
    asyncHandler(ctrl.addDocument),
  );

  router.get(
    '/:id/available-actions',
    validate(ApplicationIdParamSchema, 'params'),
    asyncHandler(ctrl.available),
  );

  router.post(
    '/:id/assess',
    validate(ApplicationIdParamSchema, 'params'),
    asyncHandler(ctrl.runAssessment),
  );

  return router;
}
