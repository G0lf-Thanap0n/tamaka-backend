/**
 * Error type that carries an HTTP status code.
 *
 * Elysia's default error handler respects `error.status` when present, and the
 * root `onError` hook in `src/app.ts` turns it into a JSON error envelope.
 */
export type HttpError = Error & { status: number; isHttpError: true };

export const httpError = (status: number, message: string): HttpError =>
  Object.assign(new Error(message), {
    status,
    isHttpError: true as const,
  });

export const isHttpError = (error: unknown): error is HttpError =>
  typeof error === "object" &&
  error !== null &&
  (error as { isHttpError?: unknown }).isHttpError === true;
