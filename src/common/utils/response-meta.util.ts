import type { PaginationMeta } from '../interfaces/pagination.interface.js';
import type { ResponseMeta } from '../interfaces/response-meta.interface.js';

export function createResponseMeta(
  request: unknown,
  pagination?: PaginationMeta,
): ResponseMeta {
  return {
    timestamp: new Date().toISOString(),
    path: getRequestPath(request),
    ...(pagination === undefined ? {} : { pagination }),
  };
}

export function getRequestPath(request: unknown): string {
  if (!isRecord(request) || typeof request.url !== 'string') {
    return '/';
  }

  try {
    return new URL(request.url, 'http://localhost').pathname || '/';
  } catch {
    return '/';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
