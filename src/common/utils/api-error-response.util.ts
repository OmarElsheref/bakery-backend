import type { ApiErrorResponse } from '../interfaces/error-response.interface.js';
import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';
import { createResponseMeta } from './response-meta.util.js';

export function createApiErrorResponse(options: {
  readonly statusCode: number;
  readonly errorCode: string;
  readonly message: LocalizedMessage;
  readonly errors?: ApiErrorResponse['errors'];
  readonly request: unknown;
}): ApiErrorResponse {
  const errors = options.errors ?? [];
  return {
    success: false,
    statusCode: options.statusCode,
    errorCode: options.errorCode,
    message: { en: options.message.en, ar: options.message.ar },
    errors: errors.map((error) => ({
      field: error.field,
      code: error.code,
      message: { en: error.message.en, ar: error.message.ar },
    })),
    meta: createResponseMeta(options.request),
  };
}
