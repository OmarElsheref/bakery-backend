import { parseTrustedProxyConfiguration } from './security.util.js';

describe('trusted proxy configuration parser', () => {
  it('disables proxy trust by default and parses explicit IP/CIDR entries', () => {
    expect(parseTrustedProxyConfiguration('false')).toBe(false);
    expect(
      parseTrustedProxyConfiguration('127.0.0.1, 10.10.0.0/16, ::1/128'),
    ).toEqual(['127.0.0.1', '10.10.0.0/16', '::1/128']);
  });

  it('removes duplicate proxy entries', () => {
    expect(
      parseTrustedProxyConfiguration('10.0.0.1,10.0.0.1,10.0.0.0/24'),
    ).toEqual(['10.0.0.1', '10.0.0.0/24']);
  });

  it.each([
    'true',
    '*',
    'all',
    'loopback',
    '',
    '10.0.0.1,',
    'hostname.example',
    '127.0.0.1/33',
    '2001:db8::1/129',
    '0.0.0.0/0',
    '::/0',
    '10.0.0.1/1.5',
  ])('rejects unrestricted or invalid proxy entry %s', (value) => {
    expect(() => parseTrustedProxyConfiguration(value)).toThrow();
  });
});
