import { resolve } from 'node:path';
import { Environment } from '../common/enums/environment.enum.js';
import {
  DatabaseConfigurationError,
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

export function resolvePrismaCliDatasourceUrl(
  arguments_: readonly string[],
  environment: PrismaCliEnvironment,
  projectRoot: string,
): string {
  const command = arguments_.find((argument) => !argument.startsWith('-'));
  const requiresDatabase = isDatabaseDependentPrismaCommand(arguments_);
  const nodeEnvironment = parseNodeEnvironment(environment.NODE_ENV);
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

  const testConfiguration = {
    environment: nodeEnvironment,
    connectionString: validation.configuration.DATABASE_URL,
    testConnectionString: validation.configuration.TEST_DATABASE_URL,
  };

  let connectionString =
    nodeEnvironment === Environment.Test
      ? validation.configuration.TEST_DATABASE_URL
      : validation.configuration.DATABASE_URL;

  if (requiresDatabase && nodeEnvironment === Environment.Test) {
    connectionString = requireDatabaseTestUrl(testConfiguration);
  }

  if (requiresDatabase && connectionString === undefined) {
    const variable =
      nodeEnvironment === Environment.Test
        ? 'TEST_DATABASE_URL'
        : 'DATABASE_URL';
    const localizedMessage = {
      en: `is required for Prisma ${command ?? 'database'} commands`,
      ar: `مطلوب لأوامر Prisma التي تتصل بقاعدة البيانات (${command ?? 'database'}).`,
    };
    throw new DatabaseConfigurationError(variable, localizedMessage);
  }

  if (connectionString === undefined) {
    return '';
  }

  return addCliSslSettings(
    connectionString,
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
