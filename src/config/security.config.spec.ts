import { Environment } from '../common/enums/environment.enum.js';
import { createSecurityConfiguration } from './security.config.js';
import { validateEnvironment } from './env.validation.js';

describe('centralized security configuration', () => {
  it('uses secure development defaults and parsed origins', () => {
    const environment = validateEnvironment({
      NODE_ENV: Environment.Development,
    });
    const config = createSecurityConfiguration(environment);

    expect(config).toMatchObject({
      environment: Environment.Development,
      helmetEnabled: true,
      cors: {
        enabled: true,
        allowedOrigins: ['http://localhost:4200'],
        credentials: false,
        maxAgeSeconds: 600,
      },
      rateLimit: {
        enabled: true,
        short: { ttlMs: 1_000, limit: 10 },
        medium: { ttlMs: 60_000, limit: 60 },
        long: { ttlMs: 3_600_000, limit: 1_000 },
      },
      requestBody: {
        jsonLimitBytes: 1_048_576,
        urlencodedLimitBytes: 102_400,
        urlencodedParameterLimit: 100,
      },
      trustedProxy: false,
    });
  });

  it('uses deterministic test defaults but allows tests to enable limits explicitly', () => {
    expect(
      validateEnvironment({ NODE_ENV: Environment.Test }).RATE_LIMIT_ENABLED,
    ).toBe(false);
    expect(
      validateEnvironment({
        NODE_ENV: Environment.Test,
        RATE_LIMIT_ENABLED: 'true',
      }).RATE_LIMIT_ENABLED,
    ).toBe(true);
  });

  it('requires explicit production origins and keeps Helmet and global limits enabled', () => {
    expect(() =>
      validateEnvironment({ NODE_ENV: Environment.Production }),
    ).toThrow(/CORS_ALLOWED_ORIGINS/u);
    expect(
      validateEnvironment({
        NODE_ENV: Environment.Production,
        CORS_ALLOWED_ORIGINS: 'https://admin.example.com,https://shop.example.com',
        DATABASE_URL: 'postgresql://config-test@localhost/bakery',
      }).CORS_ALLOWED_ORIGINS,
    ).toEqual(['https://admin.example.com', 'https://shop.example.com']);
    expect(() =>
      validateEnvironment({
        NODE_ENV: Environment.Production,
        CORS_ALLOWED_ORIGINS: 'https://admin.example.com',
        SECURITY_HELMET_ENABLED: 'false',
      }),
    ).toThrow(/SECURITY_HELMET_ENABLED/u);
    expect(() =>
      validateEnvironment({
        NODE_ENV: Environment.Production,
        CORS_ALLOWED_ORIGINS: 'https://admin.example.com',
        RATE_LIMIT_ENABLED: 'false',
      }),
    ).toThrow(/RATE_LIMIT_ENABLED/u);
  });

  it('parses booleans literally and allows a zero CORS cache age', () => {
    expect(
      validateEnvironment({
        CORS_ENABLED: 'false',
        SECURITY_HELMET_ENABLED: 'false',
        RATE_LIMIT_ENABLED: 'false',
        CORS_ALLOWED_ORIGINS: '',
        CORS_MAX_AGE_SECONDS: '0',
      }),
    ).toMatchObject({
      CORS_ENABLED: false,
      SECURITY_HELMET_ENABLED: false,
      RATE_LIMIT_ENABLED: false,
      CORS_ALLOWED_ORIGINS: [],
      CORS_MAX_AGE_SECONDS: 0,
    });
    expect(() => validateEnvironment({ CORS_ENABLED: 'yes' })).toThrow(
      /CORS_ENABLED/u,
    );
    expect(() => validateEnvironment({ RATE_LIMIT_ENABLED: '0' })).toThrow(
      /RATE_LIMIT_ENABLED/u,
    );
  });

  it.each([
    ['RATE_LIMIT_SHORT_TTL_MS', '0'],
    ['RATE_LIMIT_SHORT_MAX', '-1'],
    ['RATE_LIMIT_MEDIUM_TTL_MS', '1.5'],
    ['RATE_LIMIT_MEDIUM_MAX', 'Infinity'],
    ['RATE_LIMIT_LONG_TTL_MS', ''],
    ['REQUEST_JSON_LIMIT_BYTES', '10485761'],
    ['REQUEST_URLENCODED_LIMIT_BYTES', '0'],
    ['REQUEST_URLENCODED_PARAMETER_LIMIT', '1001'],
    ['CORS_MAX_AGE_SECONDS', '-1'],
  ])('rejects invalid %s values', (key, value) => {
    expect(() => validateEnvironment({ [key]: value })).toThrow(key);
  });

  it('validates trusted proxy settings before startup', () => {
    expect(
      validateEnvironment({ TRUST_PROXY: '127.0.0.1/32,10.10.0.0/16' })
        .TRUST_PROXY,
    ).toEqual(['127.0.0.1/32', '10.10.0.0/16']);
    expect(() => validateEnvironment({ TRUST_PROXY: '*' })).toThrow(
      /TRUST_PROXY/u,
    );
  });
});
