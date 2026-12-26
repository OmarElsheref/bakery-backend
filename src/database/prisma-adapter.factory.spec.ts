import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { Environment } from '../common/enums/environment.enum.js';
import type { DatabaseConfiguration } from '../config/configuration.interface.js';
import {
  DatabaseConfigurationError,
  validateDatabaseEnvironment,
} from '../config/database.validation.js';
import {
  createPgPoolConfig,
  loadTrustedCaCertificate,
  resolveRuntimeDatabaseUrl,
} from './prisma-adapter.factory.js';

function createDatabaseConfiguration(
  overrides: Partial<DatabaseConfiguration> = {},
): DatabaseConfiguration {
  return {
    environment: Environment.Development,
    connectionString: 'postgresql://app:secret@localhost:5432/bakery_dev',
    migrationConnectionString: undefined,
    testConnectionString: undefined,
    shadowConnectionString: undefined,
    applicationName: 'bakery-backend-test',
    pool: {
      max: 12,
      min: 2,
      connectionTimeoutMillis: 4_000,
      idleTimeoutMillis: 25_000,
      statementTimeoutMillis: 35_000,
    },
    ssl: { mode: 'disable', caPath: undefined },
    lifecycle: {
      connectMaxAttempts: 5,
      connectRetryInitialDelayMs: 1_000,
      connectRetryMaxDelayMs: 8_000,
      connectStartupTimeoutMs: 45_000,
    },
    ...overrides,
  };
}

describe('PostgreSQL adapter configuration', () => {
  it('maps the runtime URL and every configured pool and timeout field', () => {
    const configuration = createDatabaseConfiguration();
    const connectionString = resolveRuntimeDatabaseUrl(configuration);
    const poolConfig = createPgPoolConfig(configuration, connectionString);

    expect(poolConfig).toMatchObject({
      connectionString,
      max: 12,
      min: 2,
      connectionTimeoutMillis: 4_000,
      idleTimeoutMillis: 25_000,
      statement_timeout: 35_000,
      application_name: 'bakery-backend-test',
      ssl: false,
    });
  });

  it('uses TEST_DATABASE_URL only in test and never falls back to DATABASE_URL', () => {
    const configuration = createDatabaseConfiguration({
      environment: Environment.Test,
      testConnectionString:
        'postgresql://test:secret@localhost:5433/bakery_test',
    });

    expect(resolveRuntimeDatabaseUrl(configuration)).toBe(
      configuration.testConnectionString,
    );
    expect(() =>
      resolveRuntimeDatabaseUrl({
        ...configuration,
        testConnectionString: undefined,
      }),
    ).toThrow(DatabaseConfigurationError);
  });

  it('rejects a missing runtime URL with a sanitized configuration error', () => {
    expect(() =>
      resolveRuntimeDatabaseUrl(
        createDatabaseConfiguration({ connectionString: undefined }),
      ),
    ).toThrow('DATABASE_URL: must be configured');
  });

  it('keeps TLS verification enabled for production and accepts a custom CA', () => {
    const configuration = createDatabaseConfiguration({
      environment: Environment.Production,
      ssl: { mode: 'verify-full', caPath: '/private/ca.pem' },
    });
    const poolConfig = createPgPoolConfig(
      configuration,
      'postgresql://app:secret@db.example.test:5432/bakery',
      '-----BEGIN CERTIFICATE-----\ntest\n-----END CERTIFICATE-----',
    );

    expect(poolConfig.ssl).toEqual({
      rejectUnauthorized: true,
      ca: '-----BEGIN CERTIFICATE-----\ntest\n-----END CERTIFICATE-----',
    });
  });

  it('allows the configured unverified TLS mode only outside production', () => {
    const configuration = createDatabaseConfiguration({
      ssl: { mode: 'require', caPath: undefined },
    });
    const poolConfig = createPgPoolConfig(
      configuration,
      configuration.connectionString ?? '',
    );

    expect(poolConfig.ssl).toEqual({ rejectUnauthorized: false });
  });

  it('rejects weaker production TLS and missing custom CA contents', () => {
    const productionConfiguration = createDatabaseConfiguration({
      environment: Environment.Production,
      ssl: { mode: 'require', caPath: undefined },
    });
    expect(() =>
      createPgPoolConfig(
        productionConfiguration,
        productionConfiguration.connectionString ?? '',
      ),
    ).toThrow('DB_SSL_MODE: must use verify-full');

    const caConfiguration = createDatabaseConfiguration({
      ssl: { mode: 'verify-full', caPath: '/private/ca.pem' },
    });
    expect(() =>
      createPgPoolConfig(
        caConfiguration,
        caConfiguration.connectionString ?? '',
      ),
    ).toThrow('DB_SSL_CA_PATH: could not be read');
  });

  it('loads custom CA contents without changing them', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'bakery-ca-'));
    const caPath = join(directory, `${randomUUID()}.pem`);
    const certificate =
      '-----BEGIN CERTIFICATE-----\nlocal-test\n-----END CERTIFICATE-----\n';

    try {
      await writeFile(caPath, certificate, 'utf8');
      await expect(loadTrustedCaCertificate(caPath)).resolves.toBe(certificate);
      await expect(readFile(caPath, 'utf8')).resolves.toBe(certificate);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it('hides missing CA paths and certificate data from errors', async () => {
    const privatePath = join(tmpdir(), `missing-${randomUUID()}.pem`);
    let message = '';
    try {
      await loadTrustedCaCertificate(privatePath);
    } catch (error) {
      if (error instanceof Error) {
        message = error.message;
      }
    }

    expect(message).toContain('DB_SSL_CA_PATH');
    expect(message).not.toContain(privatePath);
    expect(message).not.toContain('BEGIN CERTIFICATE');
  });

  it('rejects URL SSL parameters before the adapter can override TLS policy', () => {
    const result = validateDatabaseEnvironment(
      {
        DATABASE_URL:
          'postgresql://app:private-password@localhost:5432/bakery?sslmode=require',
      },
      Environment.Development,
    );

    expect(result.issues).toContainEqual(
      expect.objectContaining({
        variable: 'DATABASE_URL',
        code: 'conflict',
      }),
    );
    expect(JSON.stringify(result.issues)).not.toContain('private-password');
  });
});
