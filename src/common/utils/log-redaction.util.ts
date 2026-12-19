export const REDACTED_VALUE = '[REDACTED]';
export const MAX_LOG_DEPTH = 8;
export const MAX_LOG_COLLECTION_ENTRIES = 100;
export const MAX_LOG_STRING_LENGTH = 2_048;

const reservedFields = new Set([
  'body',
  'context',
  'environment',
  'event',
  'headers',
  'level',
  'message',
  'originalurl',
  'params',
  'query',
  'req',
  'request',
  'reqid',
  'requestid',
  'res',
  'response',
  'service',
  'time',
  'timestamp',
  'url',
  'ip',
  'ipaddress',
  'useragent',
]);

const sensitiveFragments = [
  'password',
  'token',
  'authorization',
  'cookie',
  'apikey',
  'secret',
  'privatekey',
  'credential',
  'otp',
  'pin',
  'cardnumber',
  'cvv',
  'cvc',
  'securitycode',
  'databaseurl',
  'connectionstring',
  'capath',
  'sslcapath',
];

export function sanitizeLogMetadata(
  metadata: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  const descriptors = Object.getOwnPropertyDescriptors(metadata);

  for (const [key, descriptor] of Object.entries(descriptors).slice(
    0,
    MAX_LOG_COLLECTION_ENTRIES,
  )) {
    if (!descriptor.enumerable || !('value' in descriptor)) {
      continue;
    }

    const safeKey = sanitizeKey(key);
    if (safeKey === undefined || isReservedLogField(key)) {
      continue;
    }

    const value = isSensitiveLogField(key)
      ? REDACTED_VALUE
      : sanitizeLogValue(descriptor.value);
    if (isEmptyRecord(value)) {
      continue;
    }
    sanitized[safeKey] = value;
  }

  return sanitized;
}

export function sanitizeLogValue(
  value: unknown,
  depth = 0,
  ancestors: WeakSet<object> = new WeakSet<object>(),
): unknown {
  if (
    value === null ||
    typeof value === 'boolean' ||
    typeof value === 'number'
  ) {
    return value;
  }

  if (typeof value === 'string') {
    return sanitizeString(value);
  }

  if (typeof value === 'bigint') {
    return value.toString();
  }

  if (typeof value === 'undefined') {
    return undefined;
  }

  if (typeof value === 'function' || typeof value === 'symbol') {
    return '[Unsupported value]';
  }

  if (depth >= MAX_LOG_DEPTH) {
    return '[Max depth reached]';
  }

  if (value instanceof Error) {
    return { type: getSafeExceptionType(value) };
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? '[Invalid date]'
      : value.toISOString();
  }

  if (Buffer.isBuffer(value) || ArrayBuffer.isView(value)) {
    return '[Binary data omitted]';
  }

  if (value instanceof ArrayBuffer) {
    return '[Binary data omitted]';
  }

  if (ancestors.has(value)) {
    return '[Circular]';
  }

  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      const result: unknown[] = [];
      const truncated = value.length > MAX_LOG_COLLECTION_ENTRIES;
      const length = truncated ? MAX_LOG_COLLECTION_ENTRIES - 1 : value.length;
      for (let index = 0; index < length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(
          value,
          String(index),
        );
        if (!descriptor || !('value' in descriptor)) {
          result.push('[Unavailable value]');
        } else {
          result.push(sanitizeLogValue(descriptor.value, depth + 1, ancestors));
        }
      }
      if (truncated) {
        result.push('[Truncated]');
      }
      return result;
    }

    if (!isRecord(value)) {
      return '[Unsupported object]';
    }

    const result: Record<string, unknown> = {};
    const descriptors = Object.getOwnPropertyDescriptors(value);
    for (const [key, descriptor] of Object.entries(descriptors).slice(
      0,
      MAX_LOG_COLLECTION_ENTRIES,
    )) {
      if (!descriptor.enumerable || !('value' in descriptor)) {
        continue;
      }
      const safeKey = sanitizeKey(key);
      if (safeKey === undefined || isReservedLogField(key)) {
        continue;
      }
      const sanitizedValue = isSensitiveLogField(key)
        ? REDACTED_VALUE
        : sanitizeLogValue(descriptor.value, depth + 1, ancestors);
      if (!isEmptyRecord(sanitizedValue)) {
        result[safeKey] = sanitizedValue;
      }
    }
    return result;
  } finally {
    ancestors.delete(value);
  }
}

export function isSensitiveLogField(key: string): boolean {
  const normalized = normalizeKey(key);
  return sensitiveFragments.some((fragment) => normalized.includes(fragment));
}

export function isReservedLogField(key: string): boolean {
  return reservedFields.has(normalizeKey(key));
}

export function getSafeExceptionType(value: unknown): string {
  try {
    if (!(value instanceof Error)) {
      return 'NonErrorThrown';
    }

    let current: object | null = value;
    for (let depth = 0; current !== null && depth < 5; depth += 1) {
      const nameDescriptor = Object.getOwnPropertyDescriptor(current, 'name');
      const name =
        nameDescriptor !== undefined && 'value' in nameDescriptor
          ? nameDescriptor.value
          : undefined;
      if (
        typeof name === 'string' &&
        /^[A-Za-z][A-Za-z0-9]{0,63}$/u.test(name)
      ) {
        return name;
      }
      current = Object.getPrototypeOf(current) as object | null;
    }
  } catch {
    return 'Error';
  }

  return 'Error';
}

function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/gu, '');
}

function sanitizeKey(value: string): string | undefined {
  const safe = stripControlCharacters(value, '').slice(0, 128);
  return safe.length > 0 ? safe : undefined;
}

function sanitizeString(value: string): string {
  const withoutControls = stripControlCharacters(value, ' ');
  const truncationMarker = '[Truncated]';
  return withoutControls.length <= MAX_LOG_STRING_LENGTH
    ? withoutControls
    : withoutControls.slice(
      0,
      MAX_LOG_STRING_LENGTH - truncationMarker.length,
    ) + truncationMarker;
}

function stripControlCharacters(value: string, replacement: string): string {
  let result = '';
  for (const character of value) {
    const codePoint = character.codePointAt(0) ?? 0;
    result += codePoint < 0x20 || codePoint === 0x7f ? replacement : character;
  }
  return result;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isEmptyRecord(value: unknown): boolean {
  return (
    isRecord(value) && !Array.isArray(value) && Object.keys(value).length === 0
  );
}
