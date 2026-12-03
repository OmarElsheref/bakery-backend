export const MAX_PUBLIC_PATH_LENGTH = 2_048;
export const MAX_LOG_PATH_LENGTH = 256;
export const STREAMING_RESPONSE = Symbol('bakery:streaming-response');

export function normalizeRequestPath(
  value: unknown,
  maxLength = MAX_PUBLIC_PATH_LENGTH,
): string {
  if (typeof value !== 'string' || value.length === 0) {
    return '/';
  }

  let pathname: string;
  try {
    pathname = new URL(value, 'http://localhost').pathname || '/';
  } catch {
    return '/';
  }

  const safePath = stripControlCharacters(pathname);
  if (safePath.length <= maxLength) {
    return safePath;
  }

  return safePath.slice(0, Math.max(1, maxLength - 1)) + '…';
}

export function getRequestPath(request: unknown): string {
  if (!isRecord(request)) {
    return '/';
  }

  return normalizeRequestPath(request.originalUrl ?? request.url);
}

export function getLogRequestPath(request: unknown): string {
  if (!isRecord(request)) {
    return '/';
  }

  const route = isRecord(request.route) ? request.route : undefined;
  const routePath = route?.path;
  if (
    typeof routePath === 'string' &&
    !routePath.includes('*') &&
    !routePath.includes('{') &&
    !routePath.includes('}')
  ) {
    const baseUrl = typeof request.baseUrl === 'string' ? request.baseUrl : '';
    return normalizeRequestPath(baseUrl + routePath, MAX_LOG_PATH_LENGTH);
  }

  return normalizeRequestPath(
    request.originalUrl ?? request.url,
    MAX_LOG_PATH_LENGTH,
  );
}

export function markRequestAsStreaming(request: unknown): void {
  if (isRecord(request)) {
    Object.defineProperty(request, STREAMING_RESPONSE, {
      configurable: true,
      enumerable: false,
      value: true,
    });
  }
}

export function isRequestStreaming(request: unknown): boolean {
  if (!isRecord(request)) {
    return false;
  }

  if (Reflect.get(request, STREAMING_RESPONSE) === true) {
    return true;
  }

  const headers = isRecord(request.headers) ? request.headers : undefined;
  const accept = headers?.accept;
  return (
    (typeof accept === 'string' && accept.includes('text/event-stream')) ||
    (Array.isArray(accept) &&
      accept.some(
        (value) =>
          typeof value === 'string' && value.includes('text/event-stream'),
      ))
  );
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stripControlCharacters(value: string): string {
  let result = '';
  for (const character of value) {
    const codePoint = character.codePointAt(0) ?? 0;
    if (codePoint < 0x20 || codePoint === 0x7f) {
      continue;
    }
    result += character;
  }
  return result;
}
