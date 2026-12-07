import type { ErrorRequestHandler, RequestHandler } from 'express';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const asyncHandler =
  (handler: RequestHandler): RequestHandler =>
  (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  void _next;
  const status = error instanceof HttpError ? error.status : 500;
  const message =
    error instanceof Error ? error.message : 'Erreur interne du serveur';
  if (status >= 500) console.error(error);
  response
    .status(status)
    .json({ statusCode: status, message, timestamp: new Date().toISOString() });
};
