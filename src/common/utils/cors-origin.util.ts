import { Environment } from '../enums/environment.enum.js';

export function normalizeHttpOrigin(value: string): string {
  const candidate = value.trim();
  if (
    candidate.length === 0 ||
    candidate === '*' ||
    candidate.toLowerCase() === 'null' ||
    candidate.includes('*') ||
    candidate.includes('?') ||
    candidate.includes('#')
  ) {
    throw new TypeError('origin must be a concrete HTTP or HTTPS origin');
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new TypeError('origin must be a valid URL origin');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new TypeError('origin protocol must be HTTP or HTTPS');
  }
  if (url.username.length > 0 || url.password.length > 0) {
    throw new TypeError('origin must not contain credentials');
  }
  if (url.pathname !== '/' || url.search.length > 0 || url.hash.length > 0) {
    throw new TypeError('origin must not contain a path, query, or fragment');
  }
  if (url.hostname.length === 0 || url.origin === 'null') {
    throw new TypeError('origin must include a valid host');
  }

  return url.origin;
}

export function parseCorsAllowedOrigins(
  value: unknown,
  environment: Environment,
  enabled: boolean,
): string[] {
  if (typeof value !== 'string') {
    throw new TypeError('must be a comma-separated origin list');
  }

  if (value.length === 0) {
    if (enabled) {
      throw new TypeError('must include at least one origin when CORS is enabled');
    }
    return [];
  }

  const values = value.split(',');
  if (values.some((origin) => origin.trim().length === 0)) {
    throw new TypeError('must not contain an empty origin');
  }

  const normalized = values.map((origin) => normalizeHttpOrigin(origin));
  if (
    environment === Environment.Production &&
    normalized.some((origin) => !origin.startsWith('https://'))
  ) {
    throw new TypeError('production origins must use HTTPS');
  }

  const uniqueOrigins = [...new Set(normalized)];
  if (enabled && uniqueOrigins.length === 0) {
    throw new TypeError('must include at least one origin when CORS is enabled');
  }

  return uniqueOrigins;
}

export function findAllowedCorsOrigin(
  requestOrigin: unknown,
  allowedOrigins: readonly string[],
): string | undefined {
  if (typeof requestOrigin !== 'string') {
    return undefined;
  }

  let normalized: string;
  try {
    normalized = normalizeHttpOrigin(requestOrigin);
  } catch {
    return undefined;
  }

  return allowedOrigins.includes(normalized) ? normalized : undefined;
}
