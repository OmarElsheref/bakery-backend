import { resolve } from 'node:path';
import { Environment } from '../common/enums/environment.enum.js';
import {
  DatabaseConfigurationError,
  requireDatabaseMigrationUrl,
  requireDatabaseShadowUrl,
  requireDatabaseTestUrl,
  validateDatabaseEnvironment,
} from './database.validation.js';

export type PrismaCliEnvironment = Readonly<
  Record<string, string | undefined>
>;

export function isDatabaseDependentPrismaCommand(
  arguments_: readonly string[],
): boolean {
  const command = arguments_.find((argument) => !argument.startsWith('-'));

  return (
    command === 'migrate' ||
    command === 'db' ||
    command === 'studio' ||
    (command === 'generate' && arguments_.includes('--sql'))
  );
}

export function requiresPrismaShadowDatabase(
  arguments_: readonly string[],
): boolean {
  const commandIndex = arguments_.findIndex(
    (argument) => !argument.startsWith('-'),
  );
  const command = arguments_[commandIndex];
  const subcommand = arguments_[commandIndex + 1];

  return (
    command === 'migrate' &&
    (subcommand === 'dev' ||
      (subcommand === 'diff' &&
        (arguments_.includes('--from-migrations') ||
          arguments_.includes('--to-migrations'))))
  );
}

export function resolvePrismaCliDatasourceUrl(
  arguments_: readonly string[],
  environment: PrismaCliEnvironment,
  projectRoot: string,
): string {
  const command = arguments_.find((argument) => !argument.startsWith('-'));
  const requiresDatabase = isDatabaseDependentPrismaCommand(arguments_);
  const nodeEnvironment = parseNodeEnvironment(environment.NODE_ENV);

  if (requiresDatabase && nodeEnvironment === Environment.Production) {
    throw new DatabaseConfigurationError('NODE_ENV', {
      en: 'Prisma database commands are disabled in production by the local database safety policy',
      ar: 'أوامر Prisma المتصلة بقاعدة البيانات معطلة في الإنتاج وفق سياسة أمان قواعد البيانات المحلية.',
    });
  }

  const validationEnvironment =
    !requiresDatabase && nodeEnvironment === Environment.Production
      ? Environment.Development
      : nodeEnvironment;
  const validation = validateDatabaseEnvironment(
    environment,
    validationEnvironment,
  );

  if (validation.issues.length > 0) {
    const details = validation.issues
      .map((issue) => `${issue.variable}: ${issue.localizedMessage.en}`)
      .join('; ');
    throw new Error(`Invalid Prisma CLI database configuration: ${details}`);
  }

  let connectionString: string | undefined;
  if (requiresDatabase && nodeEnvironment === Environment.Test) {
    connectionString = requireDatabaseTestUrl({
      environment: nodeEnvironment,
      connectionString: validation.configuration.DATABASE_URL,
      migrationConnectionString:
        validation.configuration.MIGRATION_DATABASE_URL,
      testConnectionString: validation.configuration.TEST_DATABASE_URL,
    });
  } else if (requiresDatabase) {
    connectionString = requireDatabaseMigrationUrl({
      environment: nodeEnvironment,
      connectionString: validation.configuration.DATABASE_URL,
      migrationConnectionString:
        validation.configuration.MIGRATION_DATABASE_URL,
    });
  }

  if (requiresDatabase && connectionString === undefined) {
    const variable =
      nodeEnvironment === Environment.Test
        ? 'TEST_DATABASE_URL'
        : 'MIGRATION_DATABASE_URL';
    throw new DatabaseConfigurationError(variable, {
      en: `is required for Prisma ${command ?? 'database'} commands`,
      ar: `مطلوب لأوامر Prisma التي تتصل بقاعدة البيانات (${command ?? 'database'}).`,
    });
  }

  if (connectionString === undefined) return '';

  return addCliSslSettings(
    connectionString,
    validation.configuration.DB_SSL_MODE,
    validation.configuration.DB_SSL_CA_PATH,
    projectRoot,
  );
}

export function resolvePrismaCliShadowDatabaseUrl(
  arguments_: readonly string[],
  environment: PrismaCliEnvironment,
  projectRoot: string,
): string | undefined {
  if (!requiresPrismaShadowDatabase(arguments_)) return undefined;

  const nodeEnvironment = parseNodeEnvironment(environment.NODE_ENV);
  const validation = validateDatabaseEnvironment(
    environment,
    nodeEnvironment === Environment.Production
      ? Environment.Development
      : nodeEnvironment,
  );
  if (validation.issues.length > 0) {
    const details = validation.issues
      .map((issue) => `${issue.variable}: ${issue.localizedMessage.en}`)
      .join('; ');
    throw new Error(`Invalid Prisma CLI database configuration: ${details}`);
  }

  requireDatabaseMigrationUrl({
    environment: nodeEnvironment,
    connectionString: validation.configuration.DATABASE_URL,
    migrationConnectionString:
      validation.configuration.MIGRATION_DATABASE_URL,
  });
  const shadowConnectionString = requireDatabaseShadowUrl({
    environment: nodeEnvironment,
    connectionString: validation.configuration.DATABASE_URL,
    migrationConnectionString:
      validation.configuration.MIGRATION_DATABASE_URL,
    testConnectionString: validation.configuration.TEST_DATABASE_URL,
    shadowConnectionString: validation.configuration.SHADOW_DATABASE_URL,
  });

  return addCliSslSettings(
    shadowConnectionString,
    validation.configuration.DB_SSL_MODE,
    validation.configuration.DB_SSL_CA_PATH,
    projectRoot,
  );
}

function parseNodeEnvironment(value: string | undefined): Environment {
  if (value === undefined) {
    return Environment.Development;
  }

  const supportedEnvironment = Object.values(Environment).find(
    (environment) => environment === value,
  );
  if (supportedEnvironment !== undefined) {
    return supportedEnvironment;
  }

  throw new Error(
    'NODE_ENV: must be development, test, or production for Prisma CLI commands.',
  );
}

function addCliSslSettings(
  connectionString: string,
  sslMode: 'disable' | 'require' | 'verify-full',
  caPath: string | undefined,
  projectRoot: string,
): string {
  const url = new URL(connectionString);
  url.searchParams.set('sslmode', sslMode);

  if (caPath !== undefined) {
    url.searchParams.set('sslrootcert', resolve(projectRoot, caPath));
  }

  return url.toString();
}
