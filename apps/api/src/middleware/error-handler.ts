import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import type { ApiErrorResponse } from '@martsync/shared';
import { AppError } from '../common/errors.js';
import type { AppLogger } from '../config/logger.js';

interface JsonSyntaxError extends SyntaxError {
  status?: number;
  type?: string;
}

function isJsonSyntaxError(error: unknown): error is JsonSyntaxError {
  return (
    error instanceof SyntaxError &&
    typeof (error as JsonSyntaxError).status === 'number' &&
    (error as JsonSyntaxError).status === 400
  );
}

export function createErrorHandler(logger: AppLogger, nodeEnv: string) {
  return function errorHandler(
    error: unknown,
    req: Request,
    res: Response<ApiErrorResponse>,
    _next: NextFunction,
  ): void {
    const requestId =
      typeof res.locals['requestId'] === 'string' ? res.locals['requestId'] : undefined;

    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
        ...(requestId ? { requestId } : {}),
      });
      return;
    }

    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: error.issues.map((issue) => ({
            field: issue.path.join('.') || undefined,
            message: issue.message,
          })),
        },
        ...(requestId ? { requestId } : {}),
      });
      return;
    }

    if (isJsonSyntaxError(error)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_JSON',
          message: 'Malformed JSON request body',
        },
        ...(requestId ? { requestId } : {}),
      });
      return;
    }

    logger.error(
      {
        err: error,
        requestId,
        method: req.method,
        path: req.originalUrl,
      },
      'Unhandled application error',
    );

    const message =
      nodeEnv === 'production'
        ? 'An unexpected internal error occurred'
        : error instanceof Error
          ? error.message
          : 'An unexpected internal error occurred';

    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message,
      },
      ...(requestId ? { requestId } : {}),
    });
  };
}
