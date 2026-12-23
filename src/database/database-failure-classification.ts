export type DatabaseFailureCategory =
  | 'network_unavailable'
  | 'connection_timeout'
  | 'postgres_startup'
  | 'authentication'
  | 'database_missing'
  | 'permission_denied'
  | 'ssl_configuration'
  | 'invalid_configuration'
  | 'unknown';

export interface DatabaseFailureClassification {
  category: DatabaseFailureCategory;
  retryable: boolean;
}

const RETRYABLE_NODE_CODES = new Map<string, DatabaseFailureCategory>([
  ['ECONNREFUSED', 'network_unavailable'],
  ['ECONNRESET', 'network_unavailable'],
  ['EHOSTUNREACH', 'network_unavailable'],
  ['ENETUNREACH', 'network_unavailable'],
  ['EAI_AGAIN', 'network_unavailable'],
  ['ECONNABORTED', 'network_unavailable'],
  ['ENOTFOUND', 'network_unavailable'],
  ['ETIMEDOUT', 'connection_timeout'],
]);

const RETRYABLE_PRISMA_CODES = new Map<string, DatabaseFailureCategory>([
  ['P1001', 'network_unavailable'],
  ['P1002', 'connection_timeout'],
  ['P1017', 'network_unavailable'],
]);

const PERMANENT_PRISMA_CODES = new Map<string, DatabaseFailureCategory>([
  ['P1000', 'authentication'],
  ['P1003', 'database_missing'],
  ['P1010', 'permission_denied'],
  ['P1011', 'ssl_configuration'],
  ['P1012', 'invalid_configuration'],
  ['P1013', 'invalid_configuration'],
  ['P1014', 'database_missing'],
]);

const PERMANENT_POSTGRES_CODES = new Map<string, DatabaseFailureCategory>([
  ['3D000', 'database_missing'],
  ['42501', 'permission_denied'],
  ['57P03', 'postgres_startup'],
]);

const RETRYABLE_POSTGRES_CODES = new Set(['57P03']);

export function classifyDatabaseFailure(
  error: unknown,
): DatabaseFailureClassification {
  const pending: unknown[] = [error];
  const visited = new Set<object>();
  let permanent: DatabaseFailureCategory | undefined;
  let retryable: DatabaseFailureClassification | undefined;

  while (pending.length > 0) {
    const candidate = pending.pop();
    if (candidate === null || typeof candidate !== 'object') {
      continue;
    }
    if (visited.has(candidate)) {
      continue;
    }
    visited.add(candidate);

    const record = candidate as Record<string, unknown>;
    for (const key of ['code', 'errorCode', 'errno', 'sqlState', 'kind']) {
      const value = record[key];
      if (typeof value !== 'string') {
        continue;
      }
      const code = value.toUpperCase();
      if (key === 'kind') {
        const adapterFailure = classifyAdapterFailureKind(code);
        if (adapterFailure?.retryable === true) {
          retryable ??= adapterFailure;
        } else if (adapterFailure !== undefined) {
          permanent ??= adapterFailure.category;
        }
        continue;
      }
      const nodeCategory = RETRYABLE_NODE_CODES.get(code);
      if (nodeCategory !== undefined) {
        retryable ??= { category: nodeCategory, retryable: true };
        continue;
      }
      const prismaRetryCategory = RETRYABLE_PRISMA_CODES.get(code);
      if (prismaRetryCategory !== undefined) {
        retryable ??= { category: prismaRetryCategory, retryable: true };
        continue;
      }
      const prismaPermanentCategory = PERMANENT_PRISMA_CODES.get(code);
      if (prismaPermanentCategory !== undefined) {
        permanent ??= prismaPermanentCategory;
        continue;
      }
      const postgresCategory = PERMANENT_POSTGRES_CODES.get(code);
      if (postgresCategory !== undefined) {
        if (RETRYABLE_POSTGRES_CODES.has(code)) {
          retryable ??= { category: postgresCategory, retryable: true };
        } else {
          permanent ??= postgresCategory;
        }
        continue;
      }
      if (code.startsWith('08')) {
        retryable ??= { category: 'network_unavailable', retryable: true };
      } else if (code.startsWith('28')) {
        permanent ??= 'authentication';
      } else if (code === '0A000') {
        permanent ??= 'invalid_configuration';
      } else if (
        /^(?:ERR_TLS|ERR_SSL|CERT_)/u.test(code) ||
        code === 'SELF_SIGNED_CERT_IN_CHAIN' ||
        code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
        code === 'UNABLE_TO_GET_ISSUER_CERT' ||
        code === 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY' ||
        code === 'DEPTH_ZERO_SELF_SIGNED_CERT' ||
        code === 'CERT_HAS_EXPIRED'
      ) {
        permanent ??= 'ssl_configuration';
      }
    }

    const meta = record.meta;
    if (meta !== null && typeof meta === 'object') {
      pending.push(meta);
    }
    if (record.driverAdapterError !== undefined) {
      pending.push(record.driverAdapterError);
    }
    if (record.cause !== undefined) {
      pending.push(record.cause);
    }
    if (Array.isArray(record.errors)) {
      pending.push(...record.errors);
    }
  }

  if (permanent !== undefined) {
    return { category: permanent, retryable: false };
  }
  return retryable ?? { category: 'unknown', retryable: false };
}

function classifyAdapterFailureKind(
  kind: string,
): DatabaseFailureClassification | undefined {
  switch (kind) {
    case 'DATABASENOTREACHABLE':
    case 'CONNECTIONCLOSED':
      return { category: 'network_unavailable', retryable: true };
    case 'SOCKETTIMEOUT':
      return { category: 'connection_timeout', retryable: true };
    case 'DATABASEDOESNOTEXIST':
      return { category: 'database_missing', retryable: false };
    case 'DATABASEACCESSDENIED':
      return { category: 'permission_denied', retryable: false };
    case 'AUTHENTICATIONFAILED':
      return { category: 'authentication', retryable: false };
    case 'TLSCONNECTIONERROR':
      return { category: 'ssl_configuration', retryable: false };
    default:
      return undefined;
  }
}
