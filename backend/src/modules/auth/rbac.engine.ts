import type { Permission } from '@/config/rbac.config.js';
import { ROLE_PERMISSIONS } from '@/config/rbac.config.js';
import type { Role } from '@/shared/types/domain.types.js';
import type { Principal } from './auth.types.js';

export class RbacEngine {
  static can(role: Role, permission: Permission): boolean {
    return ROLE_PERMISSIONS[role].includes(permission);
  }

  static assertCan(principal: Principal, permission: Permission): void {
    if (!RbacEngine.can(principal.role, permission)) {
      throw new Error(`Role ${principal.role} lacks permission ${permission}`);
    }
  }

  static permissionsFor(role: Role): readonly Permission[] {
    return ROLE_PERMISSIONS[role];
  }
}
