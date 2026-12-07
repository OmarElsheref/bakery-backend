import { Environment } from '../enums/environment.enum.js';
import {
  findAllowedCorsOrigin,
  normalizeHttpOrigin,
  parseCorsAllowedOrigins,
} from './cors-origin.util.js';

describe('CORS origin utilities', () => {
  it('trims, normalizes, and deduplicates explicitly configured origins', () => {
    expect(
      parseCorsAllowedOrigins(
        ' http://LOCALHOST:4200/,https://admin.example.com,https://admin.example.com ',
        Environment.Development,
        true,
      ),
    ).toEqual(['http://localhost:4200', 'https://admin.example.com']);
  });

  it('allows only exact normalized origins and treats ports and schemes as distinct', () => {
    const allowed = ['https://shop.example.com', 'http://localhost:4200'];

    expect(
      findAllowedCorsOrigin('https://SHOP.example.com', allowed),
    ).toBe('https://shop.example.com');
    expect(findAllowedCorsOrigin('https://shop.example.com:8443', allowed)).toBe(
      undefined,
    );
    expect(findAllowedCorsOrigin('http://localhost:3000', allowed)).toBe(
      undefined,
    );
    expect(findAllowedCorsOrigin('https://evilshop.example.com', allowed)).toBe(
      undefined,
    );
    expect(findAllowedCorsOrigin(undefined, allowed)).toBeUndefined();
  });

  it.each([
    '*',
    'null',
    'https://user:password@example.com',
    'https://example.com/admin',
    'https://example.com?token=x',
    'https://example.com#fragment',
    'https://example.com:99999',
    'ftp://example.com',
    'https://*.example.com',
    'not a URL',
  ])('rejects unsafe or malformed origin %s', (origin) => {
    expect(() => normalizeHttpOrigin(origin)).toThrow();
  });

  it('requires HTTPS for production origins and requires an allowlist when enabled', () => {
    expect(() =>
      parseCorsAllowedOrigins(
        'http://admin.example.com',
        Environment.Production,
        true,
      ),
    ).toThrow('production origins must use HTTPS');
    expect(() =>
      parseCorsAllowedOrigins('', Environment.Production, true),
    ).toThrow('at least one origin');
    expect(
      parseCorsAllowedOrigins('', Environment.Production, false),
    ).toEqual([]);
  });

  it('accepts the root slash and normalizes default ports', () => {
    expect(normalizeHttpOrigin('https://example.com:443/')).toBe(
      'https://example.com',
    );
    expect(normalizeHttpOrigin('http://localhost:80')).toBe(
      'http://localhost',
    );
  });
});
