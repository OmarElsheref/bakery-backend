import { randomUUID } from 'node:crypto';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

export function createRequestId(): string {
  return randomUUID();
}

export function getRequestIdFromRequest(request: unknown): string | undefined {
  if (!isRecord(request) || typeof request.requestId !== 'string') {
    return undefined;
  }

  return UUID_PATTERN.test(request.requestId) ? request.requestId : undefined;
}

export function setRequestIdOnRequest(
  request: unknown,
  requestId: string,
): void {
  if (!isRecord(request)) {
    throw new TypeError('HTTP request must be an object.');
  }

  Object.defineProperty(request, 'requestId', {
    configurable: false,
    enumerable: false,
    value: requestId,
    writable: false,
  });
  Object.defineProperty(request, 'id', {
    configurable: true,
    enumerable: false,
    value: requestId,
    writable: true,
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
