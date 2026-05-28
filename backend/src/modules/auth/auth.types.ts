import type { Role } from '@/shared/types/domain.types.js';

export interface Principal {
  readonly id: string;
  readonly role: Role;
  readonly name?: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      principal?: Principal;
    }
  }
}
