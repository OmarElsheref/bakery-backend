import { getTrustedClientTracker } from './security-throttler.guard.js';

describe('trusted client rate-limit tracker', () => {
  it('uses only the Express-resolved IP and normalizes IPv6 subnets', () => {
    expect(
      getTrustedClientTracker({
        ip: '127.0.0.1',
        headers: { 'x-forwarded-for': '198.51.100.100' },
      }),
    ).toBe('127.0.0.1');
    expect(
      getTrustedClientTracker({ ip: '2001:db8:1234:5678:abcd::1' }),
    ).toBe('2001:db8:1234:5678::/64');
  });

  it('uses one fail-closed fallback tracker when adapter IP data is unavailable', () => {
    expect(getTrustedClientTracker({ headers: { 'x-forwarded-for': '1.2.3.4' } }))
      .toBe('unresolved-client');
    expect(getTrustedClientTracker({ ip: 'not-an-ip' })).toBe(
      'unresolved-client',
    );
  });
});
