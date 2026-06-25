import type { Result } from '@starmagic/shared';

export type AppErrorKind =
  | 'network'
  | 'auth'
  | 'validation'
  | 'notFound'
  | 'server'
  | 'unknown';

/** Normalized error used across data → domain → presentation. Never throw raw HTTP errors. */
export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly status?: number;
  override readonly cause?: unknown;

  constructor(kind: AppErrorKind, message: string, opts?: { status?: number; cause?: unknown }) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.status = opts?.status;
    this.cause = opts?.cause;
  }

  static from(e: unknown): AppError {
    if (e instanceof AppError) return e;
    if (e instanceof Error) return new AppError('unknown', e.message, { cause: e });
    return new AppError('unknown', 'Something went wrong', { cause: e });
  }
}

/** Result specialized to AppError — the canonical return type of repositories. */
export type AppResult<T> = Result<T, AppError>;
