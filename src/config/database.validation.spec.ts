import { Environment } from '../common/enums/environment.enum.js';
import {
  areSamePostgresDatabaseUrls,
  createSafeDatabaseConfigurationDiagnostic,
  DatabaseConfigurationError,
  DATABASE_CONFIGURATION_DEFAULTS,
  parsePostgresUrl,
  requireDatabaseMigrationUrl,
  requireDatabaseShadowUrl,
  requireDatabaseTestUrl,
  validateDatabaseEnvironment,
} from './database.validation.js';
import { EnvironmentConfigurationError, validateEnvironment } from './env.validation.js';

const developmentUrl =
  'postgresql://bakery_dev:dev-only-secret@localhost:5432/bakery_dev';
const testUrl =
  'postgresql://bakery_test:test-only-secret@localhost:5433/bakery_test';

describe('database environment validation', () => {
  it('uses safe local defaults without requiring a database during normal startup', () => {
    const result = validateDatabaseEnvironment({}, Environment.Development);

    expect(result.issues).toEqual([]);
    expect(result.configuration).toEqual({
      DATABASE_URL: undefined,
      MIGRATION_DATABASE_URL: undefined,
      TEST_DATABASE_URL: undefined,
      SHADOW_DATABASE_URL: undefined,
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
    });
  });

  it('applies explicit development and testing overrides', () => {
    for (const nodeEnvironment of [Environment.Development, Environment.Test]) {
      const result = validateDatabaseEnvironment(
        {
          DATABASE_URL: developmentUrl,
          TEST_DATABASE_URL: testUrl,
          DB_POOL_MAX: '20',
          DB_POOL_MIN: '2',
          DB_CONNECTION_TIMEOUT_MS: '8000',
          DB_IDLE_TIMEOUT_MS: '45000',
          DB_STATEMENT_TIMEOUT_MS: '60000',
          DB_SSL_MODE: 'require',
          DB_APPLICATION_NAME: 'bakery-api',
          DB_CONNECT_MAX_ATTEMPTS: '3',
          DB_CONNECT_RETRY_INITIAL_DELAY_MS: '500',
          DB_CONNECT_RETRY_MAX_DELAY_MS: '2000',
          DB_CONNECT_STARTUP_TIMEOUT_MS: '12000',
        },
        nodeEnvironment,
      );

      expect(result.issues).toEqual([]);
      expect(result.configuration).toMatchObject({
        DATABASE_URL: developmentUrl,
        TEST_DATABASE_URL: testUrl,
        DB_POOL_MAX: 20,
        DB_POOL_MIN: 2,
        DB_CONNECTION_TIMEOUT_MS: 8_000,
        DB_IDLE_TIMEOUT_MS: 45_000,
        DB_STATEMENT_TIMEOUT_MS: 60_000,
        DB_SSL_MODE: 'require',
        DB_APPLICATION_NAME: 'bakery-api',
        DB_CONNECT_MAX_ATTEMPTS: 3,
        DB_CONNECT_RETRY_INITIAL_DELAY_MS: 500,
        DB_CONNECT_RETRY_MAX_DELAY_MS: 2_000,
        DB_CONNECT_STARTUP_TIMEOUT_MS: 12_000,
      });
    }
  });

  it('requires DATABASE_URL and verified TLS policy in production', () => {
    const missingUrl = validateDatabaseEnvironment({}, Environment.Production);
    expect(missingUrl.issues).toContainEqual(
      expect.objectContaining({ variable: 'DATABASE_URL', code: 'required' }),
    );
    expect(missingUrl.configuration.DB_SSL_MODE).toBe('verify-full');

    const disabledTls = validateDatabaseEnvironment(
      {
        DATABASE_URL: 'postgresql://db.example.com/bakery',
        DB_SSL_MODE: 'disable',
      },
      Environment.Production,
    );
    expect(disabledTls.issues).toContainEqual(
      expect.objectContaining({ variable: 'DB_SSL_MODE', code: 'invalid' }),
    );

    const validProduction = validateDatabaseEnvironment(
      { DATABASE_URL: 'postgresql://db.example.com/bakery' },
      Environment.Production,
    );
    expect(validProduction.issues).toEqual([]);
    expect(validProduction.configuration.DB_SSL_MODE).toBe('verify-full');
  });

  it('accepts optional URL components, encoded credentials, IPv6, and UTF8', () => {
    expect(parsePostgresUrl('postgresql://localhost/bakery_dev')).toEqual({
      valid: true,
      target: { host: 'loopback', port: 5432, database: 'bakery_dev' },
    });
    expect(
      parsePostgresUrl(
        'postgres://bakery%40team:p%3A%2F%40ss@[2001:db8::1]:5544/bakery%20dev?client_encoding=UTF8',
      ),
    ).toEqual({
      valid: true,
      target: { host: '2001:db8::1', port: 5_544, database: 'bakery dev' },
    });
    expect(
      parsePostgresUrl('postgresql://localhost/bakery?client_encoding=UTF8'),
    ).toMatchObject({ valid: true });
  });

  it.each([
    'https://localhost/bakery',
    'postgresql://localhost',
    'postgresql:///bakery',
    'postgresql://localhost:/bakery',
    'postgresql://localhost:0/bakery',
    'postgresql://localhost:65536/bakery',
    'postgresql://localhost:not-a-port/bakery',
    'postgresql://user:pass%ZZ@localhost/bakery',
    'postgresql://user:pa@ss@localhost/bakery',
    'postgresql://user:pass:extra@localhost/bakery',
    'postgresql://localhost/bakery#fragment',
    'postgresql://localhost/../bakery',
    'postgresql://localhost/bakery?client_encoding=LATIN1',
    'postgresql://localhost/bakery?unknown=value',
    'postgresql://localhost/bakery?client_encoding=UTF8&client_encoding=UTF8',
  ])('rejects malformed or unsupported URL input without echoing it: %s', (url) => {
    const result = parsePostgresUrl(url);
    expect(result.valid).toBe(false);

    const validation = validateDatabaseEnvironment(
      { DATABASE_URL: url },
      Environment.Development,
    );
    expect(validation.issues).toHaveLength(1);
    expect(validation.issues[0]?.localizedMessage.en).not.toContain(url);
  });

  it.each([
    ['sslmode', 'require'],
    ['sslrootcert', 'C:/secrets/ca.pem'],
    ['host', 'other-db.example.com'],
    ['port', '5433'],
    ['application_name', 'override-name'],
    ['statement_timeout', '0'],
    ['schema', 'public'],
  ])('rejects URL query settings owned by explicit configuration: %s', (key, value) => {
    const result = parsePostgresUrl(
      `postgresql://localhost/bakery?${key}=${encodeURIComponent(value)}`,
    );
    expect(result).toMatchObject({ valid: false, code: 'conflict' });
  });

  it.each([
    ['DB_POOL_MAX', '-1'],
    ['DB_POOL_MAX', '0'],
    ['DB_POOL_MAX', '101'],
    ['DB_POOL_MIN', '-1'],
    ['DB_POOL_MIN', '1.5'],
    ['DB_POOL_MIN', 'not-a-number'],
    ['DB_POOL_MIN', ''],
    ['DB_POOL_MIN', '   '],
    ['DB_POOL_MIN', 'Infinity'],
    ['DB_POOL_MIN', '9007199254740992'],
    ['DB_CONNECTION_TIMEOUT_MS', '0'],
    ['DB_CONNECTION_TIMEOUT_MS', '-1'],
    ['DB_CONNECTION_TIMEOUT_MS', '1.5'],
    ['DB_CONNECTION_TIMEOUT_MS', '120001'],
    ['DB_IDLE_TIMEOUT_MS', '-1'],
    ['DB_IDLE_TIMEOUT_MS', '600001'],
    ['DB_STATEMENT_TIMEOUT_MS', '0'],
    ['DB_STATEMENT_TIMEOUT_MS', '600001'],
    ['DB_CONNECT_MAX_ATTEMPTS', '0'],
    ['DB_CONNECT_MAX_ATTEMPTS', '11'],
    ['DB_CONNECT_RETRY_INITIAL_DELAY_MS', '0'],
    ['DB_CONNECT_RETRY_INITIAL_DELAY_MS', '30001'],
    ['DB_CONNECT_RETRY_MAX_DELAY_MS', '0'],
    ['DB_CONNECT_RETRY_MAX_DELAY_MS', '60001'],
    ['DB_CONNECT_STARTUP_TIMEOUT_MS', '0'],
    ['DB_CONNECT_STARTUP_TIMEOUT_MS', '300001'],
  ])('rejects invalid integer configuration %s=%s', (variable, value) => {
    const result = validateDatabaseEnvironment(
      { [variable]: value },
      Environment.Development,
    );
    expect(result.issues).toContainEqual(
      expect.objectContaining({ variable, code: 'invalid' }),
    );
  });

  it('allows zero only for pool minimum and idle timeout', () => {
    const result = validateDatabaseEnvironment(
      { DB_POOL_MIN: '0', DB_IDLE_TIMEOUT_MS: '0' },
      Environment.Development,
    );
    expect(result.issues).toEqual([]);
    expect(result.configuration.DB_POOL_MIN).toBe(0);
    expect(result.configuration.DB_IDLE_TIMEOUT_MS).toBe(0);
  });

  it('rejects retry delays in the wrong order and startup deadlines shorter than a connection attempt', () => {
    const result = validateDatabaseEnvironment(
      {
        DB_CONNECTION_TIMEOUT_MS: '5000',
        DB_CONNECT_RETRY_INITIAL_DELAY_MS: '2000',
        DB_CONNECT_RETRY_MAX_DELAY_MS: '1000',
        DB_CONNECT_STARTUP_TIMEOUT_MS: '4999',
      },
      Environment.Development,
    );

    expect(result.issues).toContainEqual(
      expect.objectContaining({
        variable: 'DB_CONNECT_RETRY_INITIAL_DELAY_MS',
        code: 'conflict',
      }),
    );
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        variable: 'DB_CONNECT_STARTUP_TIMEOUT_MS',
        code: 'conflict',
      }),
    );
  });

  it('rejects a minimum pool larger than its maximum', () => {
    const result = validateDatabaseEnvironment(
      { DB_POOL_MIN: '11', DB_POOL_MAX: '10' },
      Environment.Development,
    );
    expect(result.issues).toContainEqual(
      expect.objectContaining({ variable: 'DB_POOL_MIN', code: 'conflict' }),
    );
  });

  it('normalizes equivalent connection targets regardless of credentials and URL spelling', () => {
    const result = validateDatabaseEnvironment(
      {
        DATABASE_URL: 'postgresql://dev:one@LOCALHOST./bakery_dev',
        TEST_DATABASE_URL: 'postgres://test:two@localhost:5432/bakery_dev',
      },
      Environment.Test,
    );
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        variable: 'TEST_DATABASE_URL',
        code: 'conflict',
      }),
    );
  });

  it('requires an isolated test URL only when database integration tests opt in', () => {
    expect(() =>
      requireDatabaseTestUrl({
        environment: Environment.Test,
        connectionString: developmentUrl,
        testConnectionString: undefined,
      }),
    ).toThrow('TEST_DATABASE_URL: is required');

    expect(
      requireDatabaseTestUrl({
        environment: Environment.Test,
        connectionString: developmentUrl,
        testConnectionString: testUrl,
      }),
    ).toBe(testUrl);

    expect(() =>
      requireDatabaseTestUrl({
        environment: Environment.Production,
        connectionString: developmentUrl,
        testConnectionString: testUrl,
      }),
    ).toThrow('NODE_ENV: database integration tests');
  });

  it('rejects same database targets even when test credentials differ', () => {
    expect(() =>
      requireDatabaseTestUrl({
        environment: Environment.Test,
        connectionString: 'postgresql://dev:secret@localhost/bakery_dev',
        testConnectionString:
          'postgres://test:another-secret@localhost:5432/bakery_dev',
      }),
    ).toThrow('must target bakery_test');
  });

  it('validates SSL modes and permits a CA path only for verify-full', () => {
    const valid = validateDatabaseEnvironment(
      {
        DB_SSL_MODE: 'verify-full',
        DB_SSL_CA_PATH: 'C:\\private\\postgres-root.crt',
      },
      Environment.Development,
    );
    expect(valid.issues).toEqual([]);
    expect(valid.configuration.DB_SSL_CA_PATH).toBe(
      'C:\\private\\postgres-root.crt',
    );

    for (const value of ['prefer', 'verify-ca', 'TRUE', '']) {
      expect(
        validateDatabaseEnvironment(
          { DB_SSL_MODE: value },
          Environment.Development,
        ).issues,
      ).toContainEqual(
        expect.objectContaining({ variable: 'DB_SSL_MODE' }),
      );
    }

    expect(
      validateDatabaseEnvironment(
        { DB_SSL_MODE: 'disable', DB_SSL_CA_PATH: 'ca.pem' },
        Environment.Development,
      ).issues,
    ).toContainEqual(expect.objectContaining({ variable: 'DB_SSL_CA_PATH' }));
  });

  it('validates application name length, whitespace, and control characters', () => {
    expect(
      validateDatabaseEnvironment(
        { DB_APPLICATION_NAME: 'a'.repeat(64) },
        Environment.Development,
      ).issues,
    ).toContainEqual(
      expect.objectContaining({ variable: 'DB_APPLICATION_NAME' }),
    );
    expect(
      validateDatabaseEnvironment(
        { DB_APPLICATION_NAME: ' bakery ' },
        Environment.Development,
      ).issues,
    ).toContainEqual(
      expect.objectContaining({ variable: 'DB_APPLICATION_NAME' }),
    );
  });

  it('requires URL errors to remain bilingual and redact supplied secrets', () => {
    const secretUrl = 'postgresql://private-user:private-password@localhost/bakery';
    let capturedError: unknown;
    try {
      validateEnvironment({
        NODE_ENV: Environment.Production,
        DATABASE_URL: secretUrl,
        DB_SSL_MODE: 'disable',
        CORS_ENABLED: 'false',
      });
    } catch (error) {
      capturedError = error;
    }

    expect(capturedError).toBeInstanceOf(EnvironmentConfigurationError);
    if (!(capturedError instanceof EnvironmentConfigurationError)) {
      throw new Error('Expected bilingual environment validation error');
    }
    expect(capturedError.message).not.toContain('private-user');
    expect(capturedError.message).not.toContain('private-password');
    expect(capturedError.localizedMessages).toContainEqual(
      expect.objectContaining({ en: expect.any(String), ar: expect.any(String) }),
    );
    expect(capturedError.message).toContain('DB_SSL_MODE');
  });

  it('returns a safe diagnostic summary that does not contain URLs or credentials', () => {
    const validation = validateDatabaseEnvironment(
      { DATABASE_URL: developmentUrl, TEST_DATABASE_URL: testUrl },
      Environment.Test,
    );
    const diagnostic = createSafeDatabaseConfigurationDiagnostic(
      validation.configuration,
    );

    expect(diagnostic).toEqual({
      databaseUrlConfigured: true,
      migrationDatabaseUrlConfigured: false,
      testDatabaseUrlConfigured: true,
      shadowDatabaseUrlConfigured: false,
      sslMode: 'disable',
      poolMax: DATABASE_CONFIGURATION_DEFAULTS.poolMax,
      poolMin: DATABASE_CONFIGURATION_DEFAULTS.poolMin,
    });
    expect(JSON.stringify(diagnostic)).not.toContain('secret');
    expect(JSON.stringify(diagnostic)).not.toContain('postgresql://');
  });

  it('treats host aliases, default ports, credentials, query settings, and schemas as one database identity', () => {
    expect(
      areSamePostgresDatabaseUrls(
        'postgresql://runtime:first@localhost/bakery_dev?schema=public',
        'postgres://migrator:second@127.0.0.1:5432/bakery_dev?schema=private',
      ),
    ).toBe(true);
    expect(
      areSamePostgresDatabaseUrls(
        'postgresql://runtime:first@localhost./bakery_dev?client_encoding=UTF8',
        'postgres://migrator:second@[::1]:5432/bakery_dev?schema=another',
      ),
    ).toBe(true);
  });

  it('requires a distinct migration login on the configured development database', () => {
    const migrationUrl =
      'postgresql://migrator:migration-secret@127.0.0.1:5432/bakery_dev';
    expect(
      requireDatabaseMigrationUrl({
        environment: Environment.Development,
        connectionString: developmentUrl,
        migrationConnectionString: migrationUrl,
      }),
    ).toBe(migrationUrl);

    expect(() =>
      requireDatabaseMigrationUrl({
        environment: Environment.Development,
        connectionString: developmentUrl,
        migrationConnectionString: undefined,
      }),
    ).toThrow('MIGRATION_DATABASE_URL: is required');
    expect(() =>
      requireDatabaseMigrationUrl({
        environment: Environment.Development,
        connectionString: developmentUrl,
        migrationConnectionString:
          'postgresql://bakery_dev:another-secret@localhost:5432/bakery_dev',
      }),
    ).toThrow('separate PostgreSQL login');
    expect(() =>
      requireDatabaseMigrationUrl({
        environment: Environment.Test,
        connectionString: developmentUrl,
        migrationConnectionString: migrationUrl,
      }),
    ).toThrow('NODE_ENV');
    expect(() =>
      requireDatabaseMigrationUrl({
        environment: Environment.Development,
        connectionString: developmentUrl,
        migrationConnectionString:
          'postgresql://migrator:secret@localhost:5432/unrecognized_target',
      }),
    ).toThrow('must target bakery_dev');
  });

  it('requires an isolated explicit shadow URL and rejects development or test targets', () => {
    const migrationUrl =
      'postgresql://migrator:migration-secret@localhost/bakery_dev';
    const shadowUrl =
      'postgresql://shadow:shadow-secret@localhost/bakery_shadow';
    expect(
      requireDatabaseShadowUrl({
        environment: Environment.Development,
        connectionString: developmentUrl,
        migrationConnectionString: migrationUrl,
        testConnectionString: testUrl,
        shadowConnectionString: shadowUrl,
      }),
    ).toBe(shadowUrl);

    for (const [candidate, expectedMessage] of [
      [undefined, 'SHADOW_DATABASE_URL: is required'],
      [developmentUrl, 'must target bakery_shadow'],
      [testUrl, 'must target bakery_shadow'],
      [
        'postgresql://shadow:secret@localhost/unrecognized_target',
        'must target bakery_shadow',
      ],
    ] as const) {
      expect(() =>
        requireDatabaseShadowUrl({
          environment: Environment.Development,
          connectionString: developmentUrl,
          migrationConnectionString: migrationUrl,
          testConnectionString: testUrl,
          shadowConnectionString: candidate,
        }),
      ).toThrow(expectedMessage);
    }
  });

  it('attaches a bilingual message to explicit database test configuration errors', () => {
    let capturedError: unknown;
    try {
      requireDatabaseTestUrl({
        environment: Environment.Test,
        connectionString: developmentUrl,
        testConnectionString: undefined,
      });
    } catch (error) {
      capturedError = error;
    }

    expect(capturedError).toBeInstanceOf(DatabaseConfigurationError);
    if (!(capturedError instanceof DatabaseConfigurationError)) {
      throw new Error('Expected a database configuration error');
    }
    expect(capturedError.localizedMessage.en).toContain('required');
    expect(capturedError.localizedMessage.ar.length).toBeGreaterThan(0);
    expect(capturedError.message).not.toContain('dev-only-secret');
  });
});
