import { Environment } from '../common/enums/environment.enum.js';
import { validateEnvironment } from './env.validation.js';

const validEnvironment = {
  NODE_ENV: Environment.Development,
  APP_NAME: 'Bakery Backend',
  APP_HOST: 'localhost',
  APP_PORT: '3000',
  API_PREFIX: 'api',
  API_VERSION: '1',
  CORS_ALLOWED_ORIGINS: 'https://bakery.example.com',
  DATABASE_URL: 'postgresql://bakery:local-secret@localhost/bakery_dev',
};

const defaultDatabaseConfiguration = {
  DATABASE_URL: undefined,
  TEST_DATABASE_URL: undefined,
  DB_POOL_MAX: 10,
  DB_POOL_MIN: 0,
  DB_CONNECTION_TIMEOUT_MS: 5_000,
  DB_IDLE_TIMEOUT_MS: 30_000,
  DB_STATEMENT_TIMEOUT_MS: 30_000,
  DB_SSL_MODE: 'disable',
  DB_SSL_CA_PATH: undefined,
  DB_APPLICATION_NAME: 'bakery-backend',
  DB_CONNECT_MAX_ATTEMPTS: 5,
  DB_CONNECT_RETRY_INITIAL_DELAY_MS: 1_000,
  DB_CONNECT_RETRY_MAX_DELAY_MS: 8_000,
  DB_CONNECT_STARTUP_TIMEOUT_MS: 45_000,
};

const developmentLogDefaults = {
  LOG_LEVEL: 'debug',
  LOG_PRETTY: true,
  LOG_HTTP_REQUESTS: true,
  LOG_SLOW_REQUEST_THRESHOLD_MS: 1_000,
};

const developmentSecurityDefaults = {
  SECURITY_HELMET_ENABLED: true,
  CORS_ENABLED: true,
  CORS_ALLOWED_ORIGINS: ['http://localhost:4200'],
  CORS_CREDENTIALS: false,
  CORS_MAX_AGE_SECONDS: 600,
  RATE_LIMIT_ENABLED: true,
  RATE_LIMIT_SHORT_TTL_MS: 1_000,
  RATE_LIMIT_SHORT_MAX: 10,
  RATE_LIMIT_MEDIUM_TTL_MS: 60_000,
  RATE_LIMIT_MEDIUM_MAX: 60,
  RATE_LIMIT_LONG_TTL_MS: 3_600_000,
  RATE_LIMIT_LONG_MAX: 1_000,
  REQUEST_JSON_LIMIT_BYTES: 1_048_576,
  REQUEST_URLENCODED_LIMIT_BYTES: 102_400,
  REQUEST_URLENCODED_PARAMETER_LIMIT: 100,
  TRUST_PROXY: false,
};

const defaultDocumentationAndLifecycle = {
  SWAGGER_TITLE: 'Bakery & Dessert API',
  SWAGGER_DESCRIPTION: 'Bakery & Dessert Management System API',
  SWAGGER_VERSION: '1.0.0',
  SWAGGER_PATH: 'docs',
  HEALTH_CHECK_TIMEOUT_MS: 3_000,
  SHUTDOWN_TIMEOUT_MS: 30_000,
};

describe('validateEnvironment', () => {
  it('validates supported environments and host formats', () => {
    for (const NODE_ENV of Object.values(Environment)) {
      expect(
        validateEnvironment({ ...validEnvironment, NODE_ENV }).NODE_ENV,
      ).toBe(NODE_ENV);
    }

    expect(
      validateEnvironment({ ...validEnvironment, APP_HOST: '127.0.0.1' })
        .APP_HOST,
    ).toBe('127.0.0.1');
    expect(
      validateEnvironment({ ...validEnvironment, APP_HOST: '::1' }).APP_HOST,
    ).toBe('::1');
    expect(
      validateEnvironment({ ...validEnvironment, APP_HOST: 'api.example.com' })
        .APP_HOST,
    ).toBe('api.example.com');
  });

  it('uses environment-specific defaults for application and logging values', () => {
    expect(validateEnvironment({})).toEqual({
      NODE_ENV: Environment.Development,
      APP_NAME: 'Bakery Backend',
      APP_HOST: '0.0.0.0',
      APP_PORT: 3000,
      API_PREFIX: 'api',
      API_VERSION: '1',
      ...developmentLogDefaults,
      ...developmentSecurityDefaults,
      ...defaultDocumentationAndLifecycle,
      ...defaultDatabaseConfiguration,
      SWAGGER_ENABLED: true,
    });

    expect(
      validateEnvironment({
        NODE_ENV: Environment.Production,
        CORS_ENABLED: 'false',
        DATABASE_URL: 'postgresql://config-test@localhost/bakery',
      }),
    ).toMatchObject({
      LOG_LEVEL: 'info',
      LOG_PRETTY: false,
      LOG_HTTP_REQUESTS: true,
      LOG_SLOW_REQUEST_THRESHOLD_MS: 1_000,
    });
    expect(validateEnvironment({ NODE_ENV: Environment.Test })).toMatchObject({
      LOG_LEVEL: 'silent',
      LOG_PRETTY: false,
      LOG_HTTP_REQUESTS: false,
      LOG_SLOW_REQUEST_THRESHOLD_MS: 1_000,
    });
  });

  it.each([
    ['NODE_ENV', 'staging'],
    ['APP_NAME', '   '],
    ['APP_HOST', 'not a host'],
    ['APP_HOST', '256.256.256.256'],
    ['APP_PORT', '0'],
    ['APP_PORT', '-1'],
    ['APP_PORT', '65536'],
    ['APP_PORT', '3000.5'],
    ['APP_PORT', 'not-a-number'],
    ['APP_PORT', ''],
    ['API_PREFIX', ''],
    ['API_PREFIX', '/api'],
    ['API_PREFIX', 'api/'],
    ['API_PREFIX', 'api/v1'],
    ['API_PREFIX', 'api?debug=true'],
    ['API_PREFIX', 'api#section'],
    ['API_PREFIX', '   '],
    ['API_PREFIX', '..'],
    ['API_VERSION', ''],
    ['API_VERSION', '0'],
    ['API_VERSION', '-1'],
    ['API_VERSION', '1.5'],
    ['API_VERSION', 'v1'],
    ['API_VERSION', 'version-one'],
    ['LOG_LEVEL', 'verbose'],
    ['LOG_LEVEL', ''],
    ['LOG_PRETTY', 'yes'],
    ['LOG_PRETTY', 'TRUE'],
    ['LOG_HTTP_REQUESTS', '1'],
    ['LOG_HTTP_REQUESTS', ''],
    ['LOG_SLOW_REQUEST_THRESHOLD_MS', '0'],
    ['LOG_SLOW_REQUEST_THRESHOLD_MS', '-1'],
    ['LOG_SLOW_REQUEST_THRESHOLD_MS', '300001'],
    ['LOG_SLOW_REQUEST_THRESHOLD_MS', '1.5'],
    ['LOG_SLOW_REQUEST_THRESHOLD_MS', 'not-a-number'],
    ['LOG_SLOW_REQUEST_THRESHOLD_MS', '9007199254740992'],
  ])('rejects %s=%s', (key, value) => {
    expect(() =>
      validateEnvironment({ ...validEnvironment, [key]: value }),
    ).toThrow(`Invalid environment configuration: ${key}:`);
  });

  it.each([
    'NODE_ENV',
    'APP_NAME',
    'APP_HOST',
    'APP_PORT',
    'API_PREFIX',
    'API_VERSION',
    'LOG_LEVEL',
    'LOG_PRETTY',
    'LOG_HTTP_REQUESTS',
    'LOG_SLOW_REQUEST_THRESHOLD_MS',
  ])('rejects an explicitly empty %s', (key) => {
    expect(() =>
      validateEnvironment({ ...validEnvironment, [key]: '' }),
    ).toThrow(`Invalid environment configuration: ${key}:`);
  });

  it.each(['1', '65535'])(
    'accepts APP_PORT boundary %s as a number',
    (value) => {
      const configuration = validateEnvironment({
        ...validEnvironment,
        APP_PORT: value,
      });

      expect(configuration.APP_PORT).toBe(Number(value));
      expect(typeof configuration.APP_PORT).toBe('number');
    },
  );

  it('preserves API_VERSION as a string', () => {
    const configuration = validateEnvironment({
      ...validEnvironment,
      API_VERSION: '2',
    });

    expect(configuration.API_VERSION).toBe('2');
    expect(typeof configuration.API_VERSION).toBe('string');
  });

  it('sets Swagger defaults for development, production, and test', () => {
    expect(validateEnvironment({}).SWAGGER_ENABLED).toBe(true);
    expect(
      validateEnvironment({
        NODE_ENV: Environment.Production,
        CORS_ENABLED: 'false',
        DATABASE_URL: 'postgresql://config-test@localhost/bakery',
      }).SWAGGER_ENABLED,
    ).toBe(false);
    expect(validateEnvironment({ NODE_ENV: Environment.Test }).SWAGGER_ENABLED)
      .toBe(false);
  });

  it('rejects public Swagger in production when explicitly enabled', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: Environment.Production,
        CORS_ENABLED: 'false',
        SWAGGER_ENABLED: 'true',
      }),
    ).toThrow('SWAGGER_ENABLED: must be false in production');
  });

  it.each([
    ['SWAGGER_ENABLED', 'yes'],
    ['SWAGGER_TITLE', ''],
    ['SWAGGER_TITLE', '   '],
    ['SWAGGER_DESCRIPTION', ''],
    ['SWAGGER_VERSION', 'v1'],
    ['SWAGGER_VERSION', '1.2'],
    ['SWAGGER_VERSION', `1.0.0-${'a'.repeat(64)}`],
    ['SWAGGER_PATH', '../docs'],
    ['SWAGGER_PATH', '/docs'],
    ['SWAGGER_PATH', 'docs/ui'],
    ['SWAGGER_PATH', 'health'],
    ['SWAGGER_PATH', 'docs-json'],
    ['HEALTH_CHECK_TIMEOUT_MS', '0'],
    ['HEALTH_CHECK_TIMEOUT_MS', '-1'],
    ['HEALTH_CHECK_TIMEOUT_MS', '2.5'],
    ['HEALTH_CHECK_TIMEOUT_MS', 'not-a-number'],
    ['HEALTH_CHECK_TIMEOUT_MS', '30001'],
    ['SHUTDOWN_TIMEOUT_MS', '0'],
    ['SHUTDOWN_TIMEOUT_MS', '1.5'],
    ['SHUTDOWN_TIMEOUT_MS', '300001'],
  ])('rejects invalid %s=%s', (key, value) => {
    expect(() => validateEnvironment({ [key]: value })).toThrow(key);
  });

  it('rejects a docs path that collides with the global API prefix', () => {
    expect(() =>
      validateEnvironment({ API_PREFIX: 'docs', SWAGGER_PATH: 'docs' }),
    ).toThrow('SWAGGER_PATH: must not equal API_PREFIX');
    expect(() =>
      validateEnvironment({ API_PREFIX: 'Docs', SWAGGER_PATH: 'docs' }),
    ).toThrow('SWAGGER_PATH: must not equal API_PREFIX');
  });

  it.each(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])(
    'accepts supported log level %s',
    (LOG_LEVEL) => {
      expect(
        validateEnvironment({ ...validEnvironment, LOG_LEVEL }).LOG_LEVEL,
      ).toBe(LOG_LEVEL);
    },
  );

  it('parses strict boolean strings and an integer threshold boundary', () => {
    expect(
      validateEnvironment({
        ...validEnvironment,
        LOG_PRETTY: 'false',
        LOG_HTTP_REQUESTS: 'false',
        LOG_SLOW_REQUEST_THRESHOLD_MS: '300000',
      }),
    ).toMatchObject({
      LOG_PRETTY: false,
      LOG_HTTP_REQUESTS: false,
      LOG_SLOW_REQUEST_THRESHOLD_MS: 300_000,
    });
  });

  it('rejects pretty logging in production', () => {
    expect(() =>
      validateEnvironment({
        ...validEnvironment,
        NODE_ENV: Environment.Production,
        LOG_PRETTY: 'true',
      }),
    ).toThrow('LOG_PRETTY: must be false in production');
  });

  it('ignores unrelated operating system variables', () => {
    expect(
      validateEnvironment({
        ...validEnvironment,
        DATABASE_URL: undefined,
        CORS_ALLOWED_ORIGINS: undefined,
        PATH: 'C:\\tools',
        COMSPEC: 'cmd.exe',
      }),
    ).toEqual({
      NODE_ENV: Environment.Development,
      APP_NAME: 'Bakery Backend',
      APP_HOST: 'localhost',
      APP_PORT: 3000,
      API_PREFIX: 'api',
      API_VERSION: '1',
      ...developmentLogDefaults,
      ...developmentSecurityDefaults,
      ...defaultDocumentationAndLifecycle,
      ...defaultDatabaseConfiguration,
      SWAGGER_ENABLED: true,
    });
  });

  it('does not include supplied values in validation errors', () => {
    const secretLikeValue = 'private-value-should-not-appear';

    try {
      validateEnvironment({
        ...validEnvironment,
        APP_NAME: secretLikeValue,
        APP_PORT: 'secret',
      });
      throw new Error('Expected environment validation to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      if (!(error instanceof Error)) {
        throw error;
      }

      expect(error.message).not.toContain(secretLikeValue);
      expect(error.message).toContain('APP_PORT');
    }
  });
});
