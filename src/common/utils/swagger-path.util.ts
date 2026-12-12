const SAFE_SWAGGER_PATH_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._~-]{0,63}$/u;
const RESERVED_SWAGGER_PATHS = new Set([
  'health',
  'health-live',
  'health-ready',
  'docs-json',
  'docs-yaml',
]);

export function isSafeSwaggerPathSegment(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    SAFE_SWAGGER_PATH_SEGMENT.test(value) &&
    value !== '.' &&
    value !== '..' &&
    !RESERVED_SWAGGER_PATHS.has(value.toLowerCase())
  );
}

