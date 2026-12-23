import type { LocalizedMessage } from '../common/interfaces/localized-message.interface.js';
import { Environment } from '../common/enums/environment.enum.js';

export const DATABASE_SSL_MODES = [
  'disable',
  'require',
  'verify-full',
] as const;

export type DatabaseSslMode = (typeof DATABASE_SSL_MODES)[number];

export const DATABASE_CONFIGURATION_DEFAULTS = {
  poolMax: 10,
  poolMin: 0,
  connectionTimeoutMs: 5_000,
  idleTimeoutMs: 30_000,
  statementTimeoutMs: 30_000,
  applicationName: 'bakery-backend',
  connectMaxAttempts: 5,
  connectRetryInitialDelayMs: 1_000,
  connectRetryMaxDelayMs: 8_000,
  connectStartupTimeoutMs: 45_000,
} as const;

export const DATABASE_CONFIGURATION_LIMITS = {
  poolMax: 100,
  connectionTimeoutMs: 120_000,
  idleTimeoutMs: 600_000,
  statementTimeoutMs: 600_000,
  applicationNameBytes: 63,
  caPathCharacters: 4_096,
  connectMaxAttempts: 10,
  connectRetryInitialDelayMs: 30_000,
  connectRetryMaxDelayMs: 60_000,
  connectStartupTimeoutMs: 300_000,
} as const;

export interface DatabaseTarget {
  host: string;
  port: number;
  database: string;
}

export interface DatabaseEnvironmentConfiguration {
  DATABASE_URL: string | undefined;
  TEST_DATABASE_URL: string | undefined;
  DB_POOL_MAX: number;
  DB_POOL_MIN: number;
  DB_CONNECTION_TIMEOUT_MS: number;
  DB_IDLE_TIMEOUT_MS: number;
  DB_STATEMENT_TIMEOUT_MS: number;
  DB_SSL_MODE: DatabaseSslMode;
  DB_SSL_CA_PATH: string | undefined;
  DB_APPLICATION_NAME: string;
  DB_CONNECT_MAX_ATTEMPTS: number;
  DB_CONNECT_RETRY_INITIAL_DELAY_MS: number;
  DB_CONNECT_RETRY_MAX_DELAY_MS: number;
  DB_CONNECT_STARTUP_TIMEOUT_MS: number;
}

export interface DatabaseValidationIssue {
  variable: string;
  code: 'required' | 'invalid' | 'conflict' | 'unsupported';
  localizedMessage: LocalizedMessage;
}

export interface DatabaseValidationResult {
  configuration: DatabaseEnvironmentConfiguration;
  issues: DatabaseValidationIssue[];
}

export interface SafeDatabaseConfigurationDiagnostic {
  databaseUrlConfigured: boolean;
  testDatabaseUrlConfigured: boolean;
  sslMode: DatabaseSslMode;
  poolMax: number;
  poolMin: number;
}

type UrlParseResult =
  | { valid: true; target: DatabaseTarget }
  | {
    valid: false;
    code: 'invalid' | 'conflict' | 'unsupported';
  };

const messages = {
  requiredProductionUrl: {
    en: 'is required when NODE_ENV is production',
    ar: 'مطلوب عند تشغيل التطبيق في بيئة الإنتاج.',
  },
  requiredTestUrl: {
    en: 'is required when database integration tests are explicitly enabled',
    ar: 'مطلوب عند تشغيل اختبارات تكامل قاعدة البيانات صراحةً.',
  },
  invalidUrl: {
    en: 'must be a valid PostgreSQL URL with a hostname and database name',
    ar: 'يجب أن يكون عنوان PostgreSQL صالحًا ويحتوي على اسم مضيف وقاعدة بيانات.',
  },
  conflictingUrlParameter: {
    en: 'contains a parameter that conflicts with dedicated database settings',
    ar: 'يحتوي على إعداد يتعارض مع متغير إعداد قاعدة البيانات المخصص.',
  },
  unsupportedUrlParameter: {
    en: 'contains an unsupported PostgreSQL connection parameter',
    ar: 'يحتوي على معامل اتصال PostgreSQL غير مدعوم.',
  },
  invalidInteger: {
    en: 'must be a base-10 safe integer within its documented bounds',
    ar: 'يجب أن يكون عددًا صحيحًا آمنًا بالنظام العشري وضمن الحدود الموثقة.',
  },
  poolMinExceedsMax: {
    en: 'cannot exceed DB_POOL_MAX',
    ar: 'لا يمكن أن تكون قيمة DB_POOL_MIN أكبر من DB_POOL_MAX.',
  },
  invalidSslMode: {
    en: 'must be disable, require, or verify-full',
    ar: 'يجب أن تكون disable أو require أو verify-full.',
  },
  productionSslRequired: {
    en: 'must be verify-full in production',
    ar: 'يجب أن تكون verify-full في بيئة الإنتاج.',
  },
  invalidCaPath: {
    en: 'must be a non-empty path without control characters and only with verify-full',
    ar: 'يجب أن يكون مسارًا غير فارغ بلا محارف تحكم، ويُستخدم فقط مع verify-full.',
  },
  invalidApplicationName: {
    en: 'must be 1–63 UTF-8 bytes without leading, trailing, or control characters',
    ar: 'يجب أن يكون طوله من 1 إلى 63 بايت UTF-8 بلا مسافات طرفية أو محارف تحكم.',
  },
  retryDelayOrder: {
    en: 'must not exceed DB_CONNECT_RETRY_MAX_DELAY_MS',
    ar: 'يجب ألا يتجاوز DB_CONNECT_RETRY_MAX_DELAY_MS.',
  },
  startupTimeoutTooShort: {
    en: 'must be at least DB_CONNECTION_TIMEOUT_MS to allow a connection attempt to start',
    ar: 'يجب ألا يقل عن DB_CONNECTION_TIMEOUT_MS للسماح ببدء محاولة اتصال.',
  },
  sameTestTarget: {
    en: 'must identify a different host, port, and database from DATABASE_URL',
    ar: 'يجب أن يستهدف مضيفًا ومنفذًا وقاعدة بيانات مختلفة عن DATABASE_URL.',
  },
  testEnvironmentRequired: {
    en: 'database integration tests may only run with NODE_ENV=test',
    ar: 'لا يجوز تشغيل اختبارات تكامل قاعدة البيانات إلا عندما تكون NODE_ENV=test.',
  },
} as const satisfies Record<string, LocalizedMessage>;

const supportedUrlParameters = new Set(['client_encoding']);
const settingsOwnedByEnvironment = new Set([
  'application_name',
  'connect_timeout',
  'connectiontimeoutmillis',
  'database',
  'dbname',
  'fallback_application_name',
  'host',
  'idle_timeout',
  'idletimeoutmillis',
  'lock_timeout',
  'max',
  'min',
  'options',
  'password',
  'port',
  'query_timeout',
  'schema',
  'statement_timeout',
  'ssl',
  'sslcert',
  'sslkey',
  'sslmode',
  'sslnegotiation',
  'sslrootcert',
  'uselibpqcompat',
  'user',
]);

export class DatabaseConfigurationError extends Error {
  readonly localizedMessage: LocalizedMessage;

  constructor(variable: string, localizedMessage: LocalizedMessage) {
    super(`${variable}: ${localizedMessage.en}`);
    this.name = 'DatabaseConfigurationError';
    this.localizedMessage = localizedMessage;
  }
}

export function validateDatabaseEnvironment(
  environment: Readonly<Record<string, unknown>>,
  nodeEnvironment: Environment,
): DatabaseValidationResult {
  const issues: DatabaseValidationIssue[] = [];
  const databaseUrl = parseOptionalUrl(
    environment.DATABASE_URL,
    'DATABASE_URL',
    nodeEnvironment === Environment.Production,
    issues,
  );
  const testDatabaseUrl = parseOptionalUrl(
    environment.TEST_DATABASE_URL,
    'TEST_DATABASE_URL',
    false,
    issues,
  );

  const poolMax = parseInteger(
    environment.DB_POOL_MAX,
    'DB_POOL_MAX',
    DATABASE_CONFIGURATION_DEFAULTS.poolMax,
    1,
    DATABASE_CONFIGURATION_LIMITS.poolMax,
    issues,
  );
  const poolMin = parseInteger(
    environment.DB_POOL_MIN,
    'DB_POOL_MIN',
    DATABASE_CONFIGURATION_DEFAULTS.poolMin,
    0,
    DATABASE_CONFIGURATION_LIMITS.poolMax,
    issues,
  );
  const connectionTimeoutMs = parseInteger(
    environment.DB_CONNECTION_TIMEOUT_MS,
    'DB_CONNECTION_TIMEOUT_MS',
    DATABASE_CONFIGURATION_DEFAULTS.connectionTimeoutMs,
    1,
    DATABASE_CONFIGURATION_LIMITS.connectionTimeoutMs,
    issues,
  );
  const idleTimeoutMs = parseInteger(
    environment.DB_IDLE_TIMEOUT_MS,
    'DB_IDLE_TIMEOUT_MS',
    DATABASE_CONFIGURATION_DEFAULTS.idleTimeoutMs,
    0,
    DATABASE_CONFIGURATION_LIMITS.idleTimeoutMs,
    issues,
  );
  const statementTimeoutMs = parseInteger(
    environment.DB_STATEMENT_TIMEOUT_MS,
    'DB_STATEMENT_TIMEOUT_MS',
    DATABASE_CONFIGURATION_DEFAULTS.statementTimeoutMs,
    1,
    DATABASE_CONFIGURATION_LIMITS.statementTimeoutMs,
    issues,
  );
  const connectMaxAttempts = parseInteger(
    environment.DB_CONNECT_MAX_ATTEMPTS,
    'DB_CONNECT_MAX_ATTEMPTS',
    DATABASE_CONFIGURATION_DEFAULTS.connectMaxAttempts,
    1,
    DATABASE_CONFIGURATION_LIMITS.connectMaxAttempts,
    issues,
  );
  const connectRetryInitialDelayMs = parseInteger(
    environment.DB_CONNECT_RETRY_INITIAL_DELAY_MS,
    'DB_CONNECT_RETRY_INITIAL_DELAY_MS',
    DATABASE_CONFIGURATION_DEFAULTS.connectRetryInitialDelayMs,
    1,
    DATABASE_CONFIGURATION_LIMITS.connectRetryInitialDelayMs,
    issues,
  );
  const connectRetryMaxDelayMs = parseInteger(
    environment.DB_CONNECT_RETRY_MAX_DELAY_MS,
    'DB_CONNECT_RETRY_MAX_DELAY_MS',
    DATABASE_CONFIGURATION_DEFAULTS.connectRetryMaxDelayMs,
    1,
    DATABASE_CONFIGURATION_LIMITS.connectRetryMaxDelayMs,
    issues,
  );
  const connectStartupTimeoutMs = parseInteger(
    environment.DB_CONNECT_STARTUP_TIMEOUT_MS,
    'DB_CONNECT_STARTUP_TIMEOUT_MS',
    DATABASE_CONFIGURATION_DEFAULTS.connectStartupTimeoutMs,
    1,
    DATABASE_CONFIGURATION_LIMITS.connectStartupTimeoutMs,
    issues,
  );

  if (connectRetryInitialDelayMs > connectRetryMaxDelayMs) {
    issues.push({
      variable: 'DB_CONNECT_RETRY_INITIAL_DELAY_MS',
      code: 'conflict',
      localizedMessage: messages.retryDelayOrder,
    });
  }

  if (connectStartupTimeoutMs < connectionTimeoutMs) {
    issues.push({
      variable: 'DB_CONNECT_STARTUP_TIMEOUT_MS',
      code: 'conflict',
      localizedMessage: messages.startupTimeoutTooShort,
    });
  }

  if (poolMin > poolMax) {
    issues.push({
      variable: 'DB_POOL_MIN',
      code: 'conflict',
      localizedMessage: messages.poolMinExceedsMax,
    });
  }

  const defaultSslMode: DatabaseSslMode =
    nodeEnvironment === Environment.Production ? 'verify-full' : 'disable';
  const sslMode = parseSslMode(
    environment.DB_SSL_MODE,
    defaultSslMode,
    issues,
  );

  if (
    nodeEnvironment === Environment.Production &&
    sslMode !== 'verify-full'
  ) {
    issues.push({
      variable: 'DB_SSL_MODE',
      code: 'invalid',
      localizedMessage: messages.productionSslRequired,
    });
  }

  const caPath = parseCaPath(environment.DB_SSL_CA_PATH, sslMode, issues);
  const applicationName = parseApplicationName(
    environment.DB_APPLICATION_NAME,
    issues,
  );

  if (databaseUrl.target && testDatabaseUrl.target) {
    if (areSameDatabaseTarget(databaseUrl.target, testDatabaseUrl.target)) {
      issues.push({
        variable: 'TEST_DATABASE_URL',
        code: 'conflict',
        localizedMessage: messages.sameTestTarget,
      });
    }
  }

  return {
    configuration: {
      DATABASE_URL: databaseUrl.value,
      TEST_DATABASE_URL: testDatabaseUrl.value,
      DB_POOL_MAX: poolMax,
      DB_POOL_MIN: poolMin,
      DB_CONNECTION_TIMEOUT_MS: connectionTimeoutMs,
      DB_IDLE_TIMEOUT_MS: idleTimeoutMs,
      DB_STATEMENT_TIMEOUT_MS: statementTimeoutMs,
      DB_SSL_MODE: sslMode,
      DB_SSL_CA_PATH: caPath,
      DB_APPLICATION_NAME: applicationName,
      DB_CONNECT_MAX_ATTEMPTS: connectMaxAttempts,
      DB_CONNECT_RETRY_INITIAL_DELAY_MS: connectRetryInitialDelayMs,
      DB_CONNECT_RETRY_MAX_DELAY_MS: connectRetryMaxDelayMs,
      DB_CONNECT_STARTUP_TIMEOUT_MS: connectStartupTimeoutMs,
    },
    issues,
  };
}

export function requireDatabaseTestUrl(
  configuration: {
    environment: Environment;
    connectionString: string | undefined;
    testConnectionString: string | undefined;
  },
): string {
  if (configuration.environment !== Environment.Test) {
    throw new DatabaseConfigurationError(
      'NODE_ENV',
      messages.testEnvironmentRequired,
    );
  }

  if (configuration.testConnectionString === undefined) {
    throw new DatabaseConfigurationError(
      'TEST_DATABASE_URL',
      messages.requiredTestUrl,
    );
  }

  const testTarget = parsePostgresUrl(configuration.testConnectionString);
  if (!testTarget.valid) {
    throw new DatabaseConfigurationError(
      'TEST_DATABASE_URL',
      messages.invalidUrl,
    );
  }

  if (configuration.connectionString !== undefined) {
    const developmentTarget = parsePostgresUrl(configuration.connectionString);
    if (!developmentTarget.valid) {
      throw new DatabaseConfigurationError('DATABASE_URL', messages.invalidUrl);
    }

    if (
      areSameDatabaseTarget(developmentTarget.target, testTarget.target)
    ) {
      throw new DatabaseConfigurationError(
        'TEST_DATABASE_URL',
        messages.sameTestTarget,
      );
    }
  }

  return configuration.testConnectionString;
}

export function createSafeDatabaseConfigurationDiagnostic(
  configuration: DatabaseEnvironmentConfiguration,
): SafeDatabaseConfigurationDiagnostic {
  return {
    databaseUrlConfigured: configuration.DATABASE_URL !== undefined,
    testDatabaseUrlConfigured:
      configuration.TEST_DATABASE_URL !== undefined,
    sslMode: configuration.DB_SSL_MODE,
    poolMax: configuration.DB_POOL_MAX,
    poolMin: configuration.DB_POOL_MIN,
  };
}

export function parsePostgresUrl(value: string): UrlParseResult {
  if (
    value.length === 0 ||
    value !== value.trim() ||
    /[\s\\]/u.test(value) ||
    /%(?![A-Fa-f0-9]{2})/u.test(value)
  ) {
    return { valid: false, code: 'invalid' };
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { valid: false, code: 'invalid' };
  }

  if (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:') {
    return { valid: false, code: 'invalid' };
  }

  if (value.includes('#') || url.hash.length > 0) {
    return { valid: false, code: 'invalid' };
  }

  const schemeDelimiter = value.indexOf('://');
  if (schemeDelimiter < 0) {
    return { valid: false, code: 'invalid' };
  }

  const afterScheme = value.slice(schemeDelimiter + 3);
  const authority = afterScheme.split(/[/?#]/u, 1)[0] ?? '';
  if (authority.length === 0) {
    return { valid: false, code: 'invalid' };
  }

  const atCount = [...authority].filter((character) => character === '@').length;
  if (atCount > 1) {
    return { valid: false, code: 'invalid' };
  }

  if (atCount === 1) {
    const userInfo = authority.slice(0, authority.indexOf('@'));
    const credentialParts = userInfo.split(':');
    if (credentialParts.length > 2) {
      return { valid: false, code: 'invalid' };
    }

    try {
      for (const part of credentialParts) {
        if (hasControlCharacters(decodeURIComponent(part))) {
          return { valid: false, code: 'invalid' };
        }
      }
    } catch {
      return { valid: false, code: 'invalid' };
    }
  }

  const authorityHost =
    atCount === 1 ? authority.slice(authority.indexOf('@') + 1) : authority;
  if (hasInvalidExplicitPort(authorityHost)) {
    return { valid: false, code: 'invalid' };
  }

  if (url.hostname.length === 0) {
    return { valid: false, code: 'invalid' };
  }

  const port = url.port.length === 0 ? 5432 : Number(url.port);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65_535) {
    return { valid: false, code: 'invalid' };
  }

  const pathStart = afterScheme.indexOf('/');
  if (pathStart < 0) {
    return { valid: false, code: 'invalid' };
  }

  const pathAndQuery = afterScheme.slice(pathStart);
  const queryStart = pathAndQuery.indexOf('?');
  const rawPath = queryStart < 0 ? pathAndQuery : pathAndQuery.slice(0, queryStart);
  const rawDatabaseName = rawPath.slice(1);
  if (
    rawPath.length < 2 ||
    rawDatabaseName.length === 0 ||
    rawDatabaseName.includes('/') ||
    rawPath !== url.pathname
  ) {
    return { valid: false, code: 'invalid' };
  }

  let database: string;
  try {
    database = decodeURI(rawDatabaseName);
  } catch {
    return { valid: false, code: 'invalid' };
  }
  if (database.trim().length === 0 || hasControlCharacters(database)) {
    return { valid: false, code: 'invalid' };
  }

  const queryParameters = [...url.searchParams.entries()];
  const seenParameters = new Set<string>();
  for (const [name, parameterValue] of queryParameters) {
    if (seenParameters.has(name)) {
      return { valid: false, code: 'unsupported' };
    }
    seenParameters.add(name);

    if (settingsOwnedByEnvironment.has(name.toLowerCase())) {
      return { valid: false, code: 'conflict' };
    }

    if (
      !supportedUrlParameters.has(name) ||
      parameterValue.toUpperCase() !== 'UTF8'
    ) {
      return { valid: false, code: 'unsupported' };
    }
  }

  if (value.includes('?') && queryParameters.length === 0) {
    return { valid: false, code: 'unsupported' };
  }

  const unbracketedHost =
    url.hostname.startsWith('[') && url.hostname.endsWith(']')
      ? url.hostname.slice(1, -1)
      : url.hostname;

  return {
    valid: true,
    target: {
      host: unbracketedHost.toLowerCase().replace(/\.$/u, ''),
      port,
      database,
    },
  };
}

function parseOptionalUrl(
  rawValue: unknown,
  variable: 'DATABASE_URL' | 'TEST_DATABASE_URL',
  required: boolean,
  issues: DatabaseValidationIssue[],
): { value: string | undefined; target: DatabaseTarget | undefined } {
  if (rawValue === undefined) {
    if (required) {
      issues.push({
        variable,
        code: 'required',
        localizedMessage: messages.requiredProductionUrl,
      });
    }
    return { value: undefined, target: undefined };
  }

  if (typeof rawValue !== 'string') {
    issues.push({
      variable,
      code: 'invalid',
      localizedMessage: messages.invalidUrl,
    });
    return { value: undefined, target: undefined };
  }

  const result = parsePostgresUrl(rawValue);
  if (!result.valid) {
    const localizedMessage =
      result.code === 'conflict'
        ? messages.conflictingUrlParameter
        : result.code === 'unsupported'
          ? messages.unsupportedUrlParameter
          : messages.invalidUrl;
    issues.push({ variable, code: result.code, localizedMessage });
    return { value: undefined, target: undefined };
  }

  return { value: rawValue, target: result.target };
}

function parseInteger(
  rawValue: unknown,
  variable: string,
  defaultValue: number,
  minimum: number,
  maximum: number,
  issues: DatabaseValidationIssue[],
): number {
  if (rawValue === undefined) {
    return defaultValue;
  }

  let parsed: number;
  if (typeof rawValue === 'number') {
    parsed = rawValue;
  } else if (typeof rawValue === 'string' && /^\d+$/u.test(rawValue)) {
    parsed = Number(rawValue);
  } else {
    issues.push({
      variable,
      code: 'invalid',
      localizedMessage: messages.invalidInteger,
    });
    return defaultValue;
  }

  if (
    !Number.isSafeInteger(parsed) ||
    parsed < minimum ||
    parsed > maximum
  ) {
    issues.push({
      variable,
      code: 'invalid',
      localizedMessage: messages.invalidInteger,
    });
    return defaultValue;
  }

  return parsed;
}

function parseSslMode(
  rawValue: unknown,
  defaultValue: DatabaseSslMode,
  issues: DatabaseValidationIssue[],
): DatabaseSslMode {
  if (rawValue === undefined) {
    return defaultValue;
  }
  if (
    typeof rawValue === 'string' &&
    isDatabaseSslMode(rawValue)
  ) {
    return rawValue;
  }

  issues.push({
    variable: 'DB_SSL_MODE',
    code: 'invalid',
    localizedMessage: messages.invalidSslMode,
  });
  return defaultValue;
}

function isDatabaseSslMode(value: string): value is DatabaseSslMode {
  return DATABASE_SSL_MODES.some((mode) => mode === value);
}

function parseCaPath(
  rawValue: unknown,
  sslMode: DatabaseSslMode,
  issues: DatabaseValidationIssue[],
): string | undefined {
  if (rawValue === undefined) {
    return undefined;
  }

  if (
    typeof rawValue !== 'string' ||
    rawValue.length === 0 ||
    rawValue !== rawValue.trim() ||
    rawValue.length > DATABASE_CONFIGURATION_LIMITS.caPathCharacters ||
    hasControlCharacters(rawValue) ||
    sslMode !== 'verify-full'
  ) {
    issues.push({
      variable: 'DB_SSL_CA_PATH',
      code: 'invalid',
      localizedMessage: messages.invalidCaPath,
    });
    return undefined;
  }

  return rawValue;
}

function parseApplicationName(
  rawValue: unknown,
  issues: DatabaseValidationIssue[],
): string {
  if (rawValue === undefined) {
    return DATABASE_CONFIGURATION_DEFAULTS.applicationName;
  }

  if (
    typeof rawValue === 'string' &&
    rawValue.length > 0 &&
    rawValue === rawValue.trim() &&
    Buffer.byteLength(rawValue, 'utf8') <=
    DATABASE_CONFIGURATION_LIMITS.applicationNameBytes &&
    !hasControlCharacters(rawValue)
  ) {
    return rawValue;
  }

  issues.push({
    variable: 'DB_APPLICATION_NAME',
    code: 'invalid',
    localizedMessage: messages.invalidApplicationName,
  });
  return DATABASE_CONFIGURATION_DEFAULTS.applicationName;
}

function areSameDatabaseTarget(
  first: DatabaseTarget,
  second: DatabaseTarget,
): boolean {
  return (
    first.host === second.host &&
    first.port === second.port &&
    first.database === second.database
  );
}

function hasControlCharacters(value: string): boolean {
  return [...value].some((character) => {
    const codePoint = character.codePointAt(0);
    return codePoint !== undefined && (codePoint < 32 || codePoint === 127);
  });
}

function hasInvalidExplicitPort(authorityHost: string): boolean {
  if (authorityHost.startsWith('[')) {
    const closingBracket = authorityHost.indexOf(']');
    if (closingBracket < 0) {
      return true;
    }
    const suffix = authorityHost.slice(closingBracket + 1);
    return (
      (suffix.length > 0 && !suffix.startsWith(':')) ||
      suffix === ':'
    );
  }

  const firstColon = authorityHost.indexOf(':');
  if (firstColon < 0) {
    return false;
  }

  return (
    firstColon !== authorityHost.lastIndexOf(':') ||
    authorityHost.endsWith(':')
  );
}
