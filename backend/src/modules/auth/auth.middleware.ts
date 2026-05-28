import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { ROLES, type Role } from '@/shared/types/domain.types.js';
import { ForbiddenError, UnauthorizedError } from '@/shared/errors/app-error.js';
import { RbacEngine } from './rbac.engine.js';
import type { Permission } from '@/config/rbac.config.js';

export function authMiddleware(): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const id = req.header('x-user-id');
    const role = req.header('x-user-role') as Role | undefined;
    const name = req.header('x-user-name') ?? undefined;

    if (!id || !role) {
      throw new UnauthorizedError('Missing x-user-id or x-user-role headers');
    }
    if (!ROLES.includes(role)) {
      throw new UnauthorizedError(`Unknown role: ${role}`);
    }

    req.principal = { id, role, name };
    next();
  };
}

export function requirePermission(permission: Permission): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.principal) throw new UnauthorizedError();
    if (!RbacEngine.can(req.principal.role, permission)) {
      throw new ForbiddenError(`Missing permission: ${permission}`);
    }
    next();
  };
}
