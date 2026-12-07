import { isIP } from 'node:net';

const MAX_TRUSTED_PROXY_ENTRIES = 64;

export function parseTrustedProxyConfiguration(
  value: unknown,
): false | string[] {
  if (value === false || value === 'false') {
    return false;
  }
  if (typeof value !== 'string') {
    throw new TypeError('must be false or a comma-separated IP/CIDR allowlist');
  }

  const entries = value.split(',').map((entry) => entry.trim());
  if (
    entries.length === 0 ||
    entries.length > MAX_TRUSTED_PROXY_ENTRIES ||
    entries.some((entry) => entry.length === 0)
  ) {
    throw new TypeError('must contain between 1 and 64 trusted proxy entries');
  }

  const uniqueEntries = [...new Set(entries)];
  for (const entry of uniqueEntries) {
    if (
      entry === '*' ||
      entry.toLowerCase() === 'true' ||
      entry.toLowerCase() === 'all' ||
      entry.toLowerCase() === 'loopback' ||
      entry.toLowerCase() === 'linklocal' ||
      entry.toLowerCase() === 'uniquelocal'
    ) {
      throw new TypeError('wildcard and named proxy trust settings are not allowed');
    }

    const [address, prefix, ...extra] = entry.split('/');
    const version = isIP(address ?? '');
    if (version === 0 || extra.length > 0) {
      throw new TypeError('each trusted proxy must be an IP address or CIDR range');
    }
    if (prefix === undefined) {
      continue;
    }

    if (!/^(?:0|[1-9]\d*)$/u.test(prefix)) {
      throw new TypeError('CIDR prefix must be a decimal integer');
    }
    const prefixLength = Number(prefix);
    const maximumPrefix = version === 4 ? 32 : 128;
    if (
      !Number.isSafeInteger(prefixLength) ||
      prefixLength < 1 ||
      prefixLength > maximumPrefix
    ) {
      throw new TypeError('CIDR prefix must be within the address range and cannot be /0');
    }
  }

  return uniqueEntries;
}
