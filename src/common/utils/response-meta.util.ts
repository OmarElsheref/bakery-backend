import type { PaginationMeta } from '../interfaces/pagination.interface.js';
import type { ResponseMeta } from '../interfaces/response-meta.interface.js';
import { getRequestPath } from './request-path.util.js';
import { getRequestIdFromRequest } from './request-id.util.js';

export function createResponseMeta(
  request: unknown,
  pagination?: PaginationMeta,
): ResponseMeta {
  const requestId = getRequestIdFromRequest(request);
  if (requestId === undefined) {
    throw new TypeError(
      'A server-generated request ID is required to create HTTP response metadata.',
    );
  }

  return {
    timestamp: new Date().toISOString(),
    path: getRequestPath(request),
    requestId,
    ...(pagination === undefined ? {} : { pagination }),
  };
}
