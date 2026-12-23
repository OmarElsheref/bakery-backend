# Database startup failure classification

The lifecycle service reads structured error codes from the outer error, Prisma metadata, nested `cause` values, and aggregate errors. For the installed Prisma PostgreSQL adapter, it also recognizes the adapter's typed `kind` values inside `meta.driverAdapterError.cause` (for example, an outer `P2010` wrapping `DatabaseNotReachable`). It does not read exception messages. Permanent structured evidence takes precedence when nested codes conflict; unknown errors fail safely without retry.

| Evidence | Category | Startup action |
| --- | --- | --- |
| Node `ECONNREFUSED`, `ECONNRESET`, `EHOSTUNREACH`, `ENETUNREACH`, `EAI_AGAIN`, `ECONNABORTED` | `network_unavailable` | Retry within the policy. |
| Node `ETIMEDOUT`; Prisma `P1002` | `connection_timeout` | Retry within the policy. |
| Prisma `P1001`, `P1017`; PostgreSQL SQLSTATE class `08xxx` | `network_unavailable` | Retry within the policy. |
| Adapter `DatabaseNotReachable`, `ConnectionClosed` | `network_unavailable` | Retry within the policy. |
| Adapter `SocketTimeout` | `connection_timeout` | Retry within the policy. |
| PostgreSQL `57P03` (server not accepting connections during startup) | `postgres_startup` | Retry within the policy. |
| Prisma `P1000`; PostgreSQL SQLSTATE class `28xxx` | `authentication` | Fail immediately. |
| Prisma `P1003`, `P1014`; PostgreSQL `3D000` | `database_missing` | Fail immediately. |
| Prisma `P1010`; PostgreSQL `42501` | `permission_denied` | Fail immediately. |
| Prisma `P1011`, known TLS/certificate codes such as `ERR_TLS_*`, `ERR_SSL_*`, `CERT_*`, `SELF_SIGNED_CERT_IN_CHAIN`, `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | `ssl_configuration` | Fail immediately. |
| Adapter `TlsConnectionError` | `ssl_configuration` | Fail immediately. |
| Adapter `AuthenticationFailed`, `DatabaseAccessDenied`, `DatabaseDoesNotExist` | `authentication`, `permission_denied`, `database_missing` | Fail immediately. |
| Prisma `P1012`, `P1013`; PostgreSQL `0A000` | `invalid_configuration` | Fail immediately. |
| Any unrecognized code or error without a recognized structured code | `unknown` | Fail immediately. |

This classification is intentionally conservative. For example, an unrecognized provider error, pool limit, or PostgreSQL condition is not assumed transient. The list can be revised only with verified error shapes from the pinned Prisma/adapter/`pg` versions.

Logs contain the safe category and retry metadata only. Raw error objects, messages, causes, URLs, credentials, certificates, and stack details are not passed to Pino. This is startup classification only; it is not the Phase 5.9 Prisma-to-HTTP error mapper.
