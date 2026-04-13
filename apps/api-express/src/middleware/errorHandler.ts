import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { DomainError, NotFoundError } from '@repo/shared';

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  void next;

  if (error instanceof ZodError) {
    response.status(400).json({
      message: 'Invalid request',
      details: error.flatten(),
    });
    return;
  }

  if (error instanceof NotFoundError) {
    response.status(404).json({ message: error.message });
    return;
  }

  if (error instanceof DomainError) {
    response.status(422).json({ message: error.message });
    return;
  }

  response.status(500).json({ message: 'Internal server error' });
}
