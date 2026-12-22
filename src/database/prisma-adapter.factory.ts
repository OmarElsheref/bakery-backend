import { readFile } from 'node:fs/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import type { PoolConfig } from 'pg';
import type { ApplicationLoggerService } from '../infrastructure/logging/application-logger.service.js';
import type { DatabaseConfiguration } from '../config/configuration.interface.js';
import { Environment } from '../common/enums/environment.enum.js';
import type { LocalizedMessage } from '../common/interfaces/localized-message.interface.js';
import {
  DatabaseConfigurationError,
  requireDatabaseTestUrl,
} from '../config/database.validation.js';

const messages = {
  missingDatabaseUrl: {
    en: 'must be configured before the database module is imported',
    ar: 'يجب ضبطه قبل استيراد وحدة قاعدة البيانات.',
  },
  unreadableCa: {
    en: 'could not be read as a non-empty trusted CA certificate',
    ar: 'تعذر قراءته كشهادة موثوقة غير فارغة.',
  },
  productionTlsRequired: {
    en: 'must use verify-full in production',
    ar: 'يجب استخدام verify-full في بيئة الإنتاج.',
  },
} as const satisfies Record<string, LocalizedMessage>;

export function resolveRuntimeDatabaseUrl(
  configuration: DatabaseConfiguration,
): string {
  if (configuration.environment === Environment.Test) {
    return requireDatabaseTestUrl(configuration);
  }

  if (configuration.connectionString === undefined) {
    throw new DatabaseConfigurationError(
      'DATABASE_URL',
      messages.missingDatabaseUrl,
    );
  }

  return configuration.connectionString;
}

export function createPgPoolConfig(
  configuration: DatabaseConfiguration,
  connectionString: string,
  caCertificate?: string,
): PoolConfig {
  if (
    configuration.environment === Environment.Production &&
    configuration.ssl.mode !== 'verify-full'
  ) {
    throw new DatabaseConfigurationError(
      'DB_SSL_MODE',
      messages.productionTlsRequired,
    );
  }

  if (
    configuration.ssl.caPath !== undefined &&
    (caCertificate === undefined || caCertificate.trim().length === 0)
  ) {
    throw new DatabaseConfigurationError(
      'DB_SSL_CA_PATH',
      messages.unreadableCa,
    );
  }

  const ssl: PoolConfig['ssl'] =
    configuration.ssl.mode === 'disable'
      ? false
      : configuration.ssl.mode === 'require'
        ? { rejectUnauthorized: false }
        : {
          rejectUnauthorized: true,
          ...(caCertificate === undefined ? {} : { ca: caCertificate }),
        };

  return {
    connectionString,
    max: configuration.pool.max,
    min: configuration.pool.min,
    connectionTimeoutMillis: configuration.pool.connectionTimeoutMillis,
    idleTimeoutMillis: configuration.pool.idleTimeoutMillis,
    statement_timeout: configuration.pool.statementTimeoutMillis,
    application_name: configuration.applicationName,
    ssl,
  };
}

export async function loadTrustedCaCertificate(
  caPath: string | undefined,
): Promise<string | undefined> {
  if (caPath === undefined) {
    return undefined;
  }

  try {
    const certificate = await readFile(caPath, 'utf8');
    if (certificate.trim().length === 0) {
      throw new Error('Empty certificate');
    }
    return certificate;
  } catch {
    throw new DatabaseConfigurationError(
      'DB_SSL_CA_PATH',
      messages.unreadableCa,
    );
  }
}

export async function createPrismaPgAdapter(
  configuration: DatabaseConfiguration,
  logger?: ApplicationLoggerService,
): Promise<PrismaPg> {
  const connectionString = resolveRuntimeDatabaseUrl(configuration);
  const caCertificate = await loadTrustedCaCertificate(
    configuration.ssl.caPath,
  );
  const poolConfig = createPgPoolConfig(
    configuration,
    connectionString,
    caCertificate,
  );

  return new PrismaPg(
    poolConfig,
    logger === undefined
      ? undefined
      : {
        onPoolError: () => {
          logger.error(
            { event: 'database.pool.idle_client_error' },
            'PostgreSQL pool reported an idle client error',
            'Database',
          );
        },
      },
  );
}
