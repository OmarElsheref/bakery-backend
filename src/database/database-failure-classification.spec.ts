import {
  classifyDatabaseFailure,
  type DatabaseFailureCategory,
} from './database-failure-classification.js';

describe('database startup failure classification', () => {
  it.each([
    ['ECONNREFUSED', 'network_unavailable'],
    ['ECONNRESET', 'network_unavailable'],
    ['EHOSTUNREACH', 'network_unavailable'],
    ['ENETUNREACH', 'network_unavailable'],
    ['EAI_AGAIN', 'network_unavailable'],
    ['ENOTFOUND', 'network_unavailable'],
    ['ETIMEDOUT', 'connection_timeout'],
    ['P1001', 'network_unavailable'],
    ['P1002', 'connection_timeout'],
    ['P1017', 'network_unavailable'],
    ['08006', 'network_unavailable'],
    ['57P03', 'postgres_startup'],
  ] as const)(
    'classifies structured retryable code %s',
    (code, category: DatabaseFailureCategory) => {
      expect(classifyDatabaseFailure({ code })).toEqual({
        category,
        retryable: true,
      });
    },
  );

  it.each([
    ['P1000', 'authentication'],
    ['28P01', 'authentication'],
    ['3D000', 'database_missing'],
    ['P1003', 'database_missing'],
    ['42501', 'permission_denied'],
    ['P1010', 'permission_denied'],
    ['P1011', 'ssl_configuration'],
    ['P1012', 'invalid_configuration'],
    ['0A000', 'invalid_configuration'],
    ['ERR_TLS_CERT_ALTNAME_INVALID', 'ssl_configuration'],
    ['SELF_SIGNED_CERT_IN_CHAIN', 'ssl_configuration'],
  ] as const)(
    'does not retry permanent structured code %s',
    (code, category: DatabaseFailureCategory) => {
      expect(classifyDatabaseFailure({ code })).toEqual({
        category,
        retryable: false,
      });
    },
  );

  it.each([
    ['DatabaseNotReachable', 'network_unavailable', true],
    ['ConnectionClosed', 'network_unavailable', true],
    ['SocketTimeout', 'connection_timeout', true],
    ['DatabaseDoesNotExist', 'database_missing', false],
    ['DatabaseAccessDenied', 'permission_denied', false],
    ['AuthenticationFailed', 'authentication', false],
    ['TlsConnectionError', 'ssl_configuration', false],
  ] as const)(
    'classifies Prisma PostgreSQL adapter kind %s',
    (kind, category: DatabaseFailureCategory, retryable) => {
      expect(classifyDatabaseFailure({ kind })).toEqual({ category, retryable });
    },
  );

  it('walks nested causes and metadata without relying on their messages', () => {
    const nested = {
      meta: { sqlState: '08001' },
      cause: { code: 'ECONNREFUSED', message: 'contains a private database URL' },
    };

    expect(classifyDatabaseFailure(nested)).toEqual({
      category: 'network_unavailable',
      retryable: true,
    });
  });

  it('classifies the installed Prisma PostgreSQL adapter error nested beneath P2010 metadata', () => {
    expect(
      classifyDatabaseFailure({
        code: 'P2010',
        meta: {
          driverAdapterError: {
            cause: {
              kind: 'DatabaseNotReachable',
              host: 'sensitive-host-is-not-used',
              port: 5432,
            },
          },
        },
      }),
    ).toEqual({ category: 'network_unavailable', retryable: true });
  });

  it('gives permanent evidence precedence when nested codes disagree', () => {
    expect(
      classifyDatabaseFailure({
        code: 'ECONNRESET',
        cause: { code: '28P01' },
      }),
    ).toEqual({ category: 'authentication', retryable: false });
  });

  it('handles cyclic error causes and unknown errors conservatively', () => {
    const error: { code?: string; cause?: unknown } = { code: 'E_CUSTOM' };
    error.cause = error;

    expect(classifyDatabaseFailure(error)).toEqual({
      category: 'unknown',
      retryable: false,
    });
    expect(classifyDatabaseFailure(new Error('connection refused'))).toEqual({
      category: 'unknown',
      retryable: false,
    });
  });
});
