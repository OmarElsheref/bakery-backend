import { resolve } from 'node:path';
import {
  isDatabaseDependentPrismaCommand,
  requiresPrismaShadowDatabase,
  resolvePrismaCliDatasourceUrl,
  resolvePrismaCliShadowDatabaseUrl,
} from './prisma-cli-config.js';

const projectRoot = 'D:/bakery-backend';
const developmentUrl =
  'postgresql://app:runtime-secret@localhost:5434/bakery_dev';
const migrationUrl =
  'postgresql://migrator:migration-secret@127.0.0.1:5434/bakery_dev';
const testUrl =
  'postgresql://test:test-secret@localhost:5433/bakery_test';
const shadowUrl =
  'postgresql://shadow:shadow-secret@localhost:5434/bakery_shadow';

describe('Prisma CLI configuration', () => {
  it('does not require database URLs for schema-only commands', () => {
    for (const arguments_ of [
      ['validate'],
      ['format'],
      ['generate'],
      ['--version'],
    ]) {
      expect(
        resolvePrismaCliDatasourceUrl(arguments_, {}, projectRoot),
      ).toBe('');
      expect(
        resolvePrismaCliShadowDatabaseUrl(arguments_, {}, projectRoot),
      ).toBeUndefined();
    }

    expect(
      resolvePrismaCliDatasourceUrl(
        ['validate'],
        { NODE_ENV: 'production' },
        projectRoot,
      ),
    ).toBe('');
  });

  it('requires MIGRATION_DATABASE_URL for development Prisma operations and never falls back to runtime credentials', () => {
    expect(() =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'dev'],
        { DATABASE_URL: developmentUrl },
        projectRoot,
      ),
    ).toThrow('MIGRATION_DATABASE_URL: is required');

    const missingMigrationUrl = () =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'dev'],
        {
          DATABASE_URL: developmentUrl,
          MIGRATION_DATABASE_URL: undefined,
        },
        projectRoot,
      );
    expect(missingMigrationUrl).toThrow('MIGRATION_DATABASE_URL');
    expect(missingMigrationUrl).not.toThrow(/runtime-secret/u);
  });

  it('requires TEST_DATABASE_URL and never falls back to development or migration URLs', () => {
    expect(() =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'status'],
        {
          NODE_ENV: 'test',
          DATABASE_URL: developmentUrl,
          MIGRATION_DATABASE_URL: migrationUrl,
        },
        projectRoot,
      ),
    ).toThrow('TEST_DATABASE_URL');

    expect(() =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'status'],
        {
          NODE_ENV: 'test',
          DATABASE_URL: developmentUrl,
          MIGRATION_DATABASE_URL: migrationUrl,
        },
        projectRoot,
      ),
    ).not.toThrow(/runtime-secret|migration-secret/u);
  });

  it('selects the migration URL on development and the test URL in test', () => {
    const developmentTarget = resolvePrismaCliDatasourceUrl(
      ['migrate', 'status'],
      {
        DATABASE_URL: developmentUrl,
        MIGRATION_DATABASE_URL: migrationUrl,
      },
      projectRoot,
    );
    const developmentParsed = new URL(developmentTarget);
    expect(developmentParsed.username).toBe('migrator');
    expect(developmentParsed.port).toBe('5434');
    expect(developmentParsed.pathname).toBe('/bakery_dev');
    expect(developmentParsed.searchParams.get('sslmode')).toBe('disable');
    expect(developmentTarget).not.toContain('runtime-secret');

    const testTarget = resolvePrismaCliDatasourceUrl(
      ['migrate', 'status'],
      {
        NODE_ENV: 'test',
        DATABASE_URL: developmentUrl,
        MIGRATION_DATABASE_URL: migrationUrl,
        TEST_DATABASE_URL: testUrl,
      },
      projectRoot,
    );
    const testParsed = new URL(testTarget);
    expect(testParsed.username).toBe('test');
    expect(testParsed.port).toBe('5433');
    expect(testParsed.pathname).toBe('/bakery_test');
    expect(testTarget).not.toContain('migration-secret');
  });

  it('requires and selects an explicit isolated shadow URL only for operations that need it', () => {
    expect(() =>
      resolvePrismaCliShadowDatabaseUrl(
        ['migrate', 'dev'],
        { DATABASE_URL: developmentUrl, MIGRATION_DATABASE_URL: migrationUrl },
        projectRoot,
      ),
    ).toThrow('SHADOW_DATABASE_URL: is required');

    const selected = resolvePrismaCliShadowDatabaseUrl(
      ['migrate', 'dev'],
      {
        DATABASE_URL: developmentUrl,
        MIGRATION_DATABASE_URL: migrationUrl,
        TEST_DATABASE_URL: testUrl,
        SHADOW_DATABASE_URL: shadowUrl,
      },
      projectRoot,
    );
    expect(selected).toBeDefined();
    const parsed = new URL(selected ?? '');
    expect(parsed.username).toBe('shadow');
    expect(parsed.pathname).toBe('/bakery_shadow');
    expect(selected).not.toContain('migration-secret');

    expect(
      resolvePrismaCliShadowDatabaseUrl(
        ['migrate', 'status'],
        {},
        projectRoot,
      ),
    ).toBeUndefined();
  });

  it('rejects shadow targets matching development, migration, or test even with different credentials', () => {
    for (const candidate of [
      'postgresql://shadow:other@localhost:5432/bakery_dev',
      'postgresql://shadow:other@localhost:5433/bakery_test',
    ]) {
      expect(() =>
        resolvePrismaCliShadowDatabaseUrl(
          ['migrate', 'dev'],
          {
            DATABASE_URL: developmentUrl,
            MIGRATION_DATABASE_URL: migrationUrl,
            TEST_DATABASE_URL: testUrl,
            SHADOW_DATABASE_URL: candidate,
          },
          projectRoot,
        ),
      ).toThrow('SHADOW_DATABASE_URL');
    }
  });

  it('rejects a test URL that aliases the configured development target', () => {
    expect(() =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'status'],
        {
          NODE_ENV: 'test',
          DATABASE_URL: developmentUrl,
          MIGRATION_DATABASE_URL: migrationUrl,
          TEST_DATABASE_URL:
            'postgresql://test:other@127.0.0.1:5434/bakery_dev?schema=private',
        },
        projectRoot,
      ),
    ).toThrow('TEST_DATABASE_URL');
  });

  it('enforces verified TLS and maps an optional CA path when commands need a database', () => {
    const connectionUrl = resolvePrismaCliDatasourceUrl(
      ['migrate', 'status'],
      {
        DATABASE_URL: developmentUrl,
        MIGRATION_DATABASE_URL: migrationUrl,
        DB_SSL_MODE: 'verify-full',
        DB_SSL_CA_PATH: 'certificates/root-ca.pem',
      },
      projectRoot,
    );

    const parsedUrl = new URL(connectionUrl);
    expect(parsedUrl.searchParams.get('sslmode')).toBe('verify-full');
    expect(parsedUrl.searchParams.get('sslrootcert')).toBe(
      resolve(projectRoot, 'certificates/root-ca.pem'),
    );
  });

  it('blocks all production Prisma database operations under this phase safety policy', () => {
    expect(() =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'deploy'],
        {
          NODE_ENV: 'production',
          DATABASE_URL: 'postgresql://db.example.test/bakery_prod',
          MIGRATION_DATABASE_URL:
            'postgresql://migrator:prod-secret@db.example.test/bakery_prod',
          DB_SSL_MODE: 'verify-full',
        },
        projectRoot,
      ),
    ).toThrow('disabled in production');
  });

  it('rejects invalid URL parameters and redacts credentials from errors', () => {
    const invalidMigrationUrl = () =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'dev'],
        {
          DATABASE_URL: developmentUrl,
          MIGRATION_DATABASE_URL:
            'postgresql://migrator:do-not-log@localhost/bakery_dev?sslmode=require',
        },
        projectRoot,
      );
    expect(invalidMigrationUrl).toThrow('MIGRATION_DATABASE_URL');
    expect(invalidMigrationUrl).not.toThrow(/do-not-log/u);
  });

  it('identifies database and shadow-dependent Prisma commands', () => {
    expect(isDatabaseDependentPrismaCommand(['migrate', 'deploy'])).toBe(true);
    expect(isDatabaseDependentPrismaCommand(['db', 'pull'])).toBe(true);
    expect(isDatabaseDependentPrismaCommand(['studio'])).toBe(true);
    expect(isDatabaseDependentPrismaCommand(['generate', '--sql'])).toBe(true);
    expect(isDatabaseDependentPrismaCommand(['generate'])).toBe(false);
    expect(isDatabaseDependentPrismaCommand(['validate'])).toBe(false);
    expect(requiresPrismaShadowDatabase(['migrate', 'dev'])).toBe(true);
    expect(
      requiresPrismaShadowDatabase([
        'migrate',
        'diff',
        '--from-migrations',
        'prisma/migrations',
      ]),
    ).toBe(true);
    expect(requiresPrismaShadowDatabase(['migrate', 'status'])).toBe(false);
  });
});
