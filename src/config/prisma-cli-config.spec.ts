import { resolve } from 'node:path';
import {
  isDatabaseDependentPrismaCommand,
  resolvePrismaCliDatasourceUrl,
} from './prisma-cli-config.js';

const projectRoot = 'D:/bakery-backend';
const developmentUrl =
  'postgresql://dev:development-secret@localhost:5432/bakery_dev';
const testUrl =
  'postgresql://test:test-secret@localhost:5433/bakery_test';

describe('Prisma CLI configuration', () => {
  it('does not require a database URL for schema-only commands', () => {
    for (const arguments_ of [
      ['validate'],
      ['format'],
      ['generate'],
      ['--version'],
    ]) {
      expect(
        resolvePrismaCliDatasourceUrl(arguments_, {}, projectRoot),
      ).toBe('');
    }

    expect(
      resolvePrismaCliDatasourceUrl(
        ['validate'],
        { NODE_ENV: 'production' },
        projectRoot,
      ),
    ).toBe('');
  });

  it('requires a development URL for database-dependent commands', () => {
    expect(() =>
      resolvePrismaCliDatasourceUrl(['migrate', 'dev'], {}, projectRoot),
    ).toThrow('DATABASE_URL: is required for Prisma migrate commands');
  });

  it('requires TEST_DATABASE_URL and never falls back to DATABASE_URL', () => {
    expect(() =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'dev'],
        { NODE_ENV: 'test', DATABASE_URL: developmentUrl },
        projectRoot,
      ),
    ).toThrow('TEST_DATABASE_URL');

    expect(() =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'dev'],
        { NODE_ENV: 'test', DATABASE_URL: developmentUrl },
        projectRoot,
      ),
    ).not.toThrow(/development-secret/u);
  });

  it('selects the isolated test URL and preserves Phase 5.2 SSL settings', () => {
    const connectionUrl = resolvePrismaCliDatasourceUrl(
      ['migrate', 'status'],
      {
        NODE_ENV: 'test',
        DATABASE_URL: developmentUrl,
        TEST_DATABASE_URL: testUrl,
      },
      projectRoot,
    );

    const parsedUrl = new URL(connectionUrl);
    expect(parsedUrl.hostname).toBe('localhost');
    expect(parsedUrl.port).toBe('5433');
    expect(parsedUrl.pathname).toBe('/bakery_test');
    expect(parsedUrl.searchParams.get('sslmode')).toBe('disable');
    expect(connectionUrl).not.toContain('development-secret');
  });

  it('enforces verified TLS and maps an optional CA path for production CLI use', () => {
    const connectionUrl = resolvePrismaCliDatasourceUrl(
      ['migrate', 'deploy'],
      {
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://db.example.test/bakery',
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

  it('rejects weaker SSL modes for production database commands', () => {
    expect(() =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'deploy'],
        {
          NODE_ENV: 'production',
          DATABASE_URL: 'postgresql://db.example.test/bakery',
          DB_SSL_MODE: 'require',
        },
        projectRoot,
      ),
    ).toThrow('DB_SSL_MODE');
  });

  it('rejects invalid URLs and conflicting test targets without echoing credentials', () => {
    const invalidSslUrl = () =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'dev'],
        {
          DATABASE_URL:
            'postgresql://dev:do-not-log@localhost:5432/bakery_dev?sslmode=require',
        },
        projectRoot,
      );
    expect(invalidSslUrl).toThrow('DATABASE_URL');
    expect(invalidSslUrl).not.toThrow(/do-not-log/u);

    const conflictingTargets = () =>
      resolvePrismaCliDatasourceUrl(
        ['migrate', 'dev'],
        {
          NODE_ENV: 'test',
          DATABASE_URL: developmentUrl,
          TEST_DATABASE_URL:
            'postgresql://test:do-not-log@localhost:5432/bakery_dev',
        },
        projectRoot,
      );
    expect(conflictingTargets).toThrow('TEST_DATABASE_URL');
    expect(conflictingTargets).not.toThrow(/do-not-log/u);
  });

  it('identifies all configured database-dependent commands', () => {
    expect(isDatabaseDependentPrismaCommand(['migrate', 'deploy'])).toBe(true);
    expect(isDatabaseDependentPrismaCommand(['db', 'pull'])).toBe(true);
    expect(isDatabaseDependentPrismaCommand(['studio'])).toBe(true);
    expect(isDatabaseDependentPrismaCommand(['generate', '--sql'])).toBe(true);
    expect(isDatabaseDependentPrismaCommand(['generate'])).toBe(false);
    expect(isDatabaseDependentPrismaCommand(['validate'])).toBe(false);
  });
});
