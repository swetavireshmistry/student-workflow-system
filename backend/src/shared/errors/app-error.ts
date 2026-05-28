export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'UNAUTHORIZED'
  | 'INVALID_TRANSITION'
  | 'RULE_VIOLATION'
  | 'ACTION_NOT_AVAILABLE'
  | 'AI_PROVIDER_ERROR'
  | 'INTERNAL_ERROR';

export interface ErrorDetail {
  readonly field?: string;
  readonly code?: string;
  readonly message: string;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details?: readonly ErrorDetail[];

  constructor(opts: {
    code: ErrorCode;
    message: string;
    statusCode: number;
    details?: readonly ErrorDetail[];
  }) {
    super(opts.message);
    this.name = 'AppError';
    this.code = opts.code;
    this.statusCode = opts.statusCode;
    this.details = opts.details;
    Error.captureStackTrace?.(this, AppError);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super({
      code: 'NOT_FOUND',
      message: id ? `${resource} '${id}' not found` : `${resource} not found`,
      statusCode: 404,
    });
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: readonly ErrorDetail[]) {
    super({ code: 'VALIDATION_ERROR', message, statusCode: 400, details });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super({ code: 'FORBIDDEN', message, statusCode: 403 });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super({ code: 'UNAUTHORIZED', message, statusCode: 401 });
  }
}

export class InvalidTransitionError extends AppError {
  constructor(message: string, details?: readonly ErrorDetail[]) {
    super({ code: 'INVALID_TRANSITION', message, statusCode: 409, details });
  }
}

export class RuleViolationError extends AppError {
  constructor(message: string, details: readonly ErrorDetail[]) {
    super({ code: 'RULE_VIOLATION', message, statusCode: 422, details });
  }
}

export class ActionNotAvailableError extends AppError {
  constructor(message: string, details?: readonly ErrorDetail[]) {
    super({ code: 'ACTION_NOT_AVAILABLE', message, statusCode: 409, details });
  }
}
