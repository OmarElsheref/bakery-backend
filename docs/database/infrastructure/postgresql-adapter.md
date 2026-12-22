# PostgreSQL driver adapter

## Adapter and pool ownership

Phase 5.4 uses the installed `@prisma/adapter-pg` 7.10.1 `PrismaPg` with the generated Prisma Client 7.10.1 and `pg` 8.23.1. The adapter receives one `pg.PoolConfig` object built from the validated `database` namespace. Application code does not create a separate `pg.Pool`; `PrismaPg` owns its internal pool and creates it lazily when Prisma connects.

The mapping is centralized in `src/database/prisma-adapter.factory.ts`:

| Project setting | `pg` field | Meaning |
| --- | --- | --- |
| Runtime database URL | `connectionString` | `DATABASE_URL`, or only `TEST_DATABASE_URL` in `NODE_ENV=test`. |
| `DB_POOL_MAX` | `max` | Maximum clients in this process's pool. |
| `DB_POOL_MIN` | `min` | Idle clients are not evicted below this count; it does not pre-open clients. |
| `DB_CONNECTION_TIMEOUT_MS` | `connectionTimeoutMillis` | Driver pool connection/connect wait limit. This is not Prisma transaction `maxWait`. |
| `DB_IDLE_TIMEOUT_MS` | `idleTimeoutMillis` | Time an unused client sits before eviction, subject to `min`. |
| `DB_STATEMENT_TIMEOUT_MS` | `statement_timeout` | PostgreSQL server statement-duration limit. |
| `DB_APPLICATION_NAME` | `application_name` | Identifies this backend in PostgreSQL activity views. |

No `query_timeout`, `lock_timeout`, interactive transaction timeout, or isolation policy is added. Those controls have different semantics. Interactive transaction configuration belongs to Phase 5.8.

## Pool capacity and waiting

One normal Nest application context has one `PrismaService`, one `PrismaPg`, and at most one internally owned pool with the configured maximum. The defaults remain `max=10` and `min=0`. `pg` creates clients as needed; `min` does not prewarm the pool. When all clients are checked out, requests queue for a released client; a connection timeout is not a business-operation deadline.

Capacity must be budgeted across replicas:

```text
application replicas × DB_POOL_MAX
+ migration, worker, and admin clients
≤ PostgreSQL connection limit minus an operations reserve
```

For example, four replicas at the default maximum can account for 40 application connections. Deployment sizing and database capacity remain operational decisions; the default is not an approved production capacity.

## URL selection and conflicts

Test runtime selection calls the existing test URL guard and cannot fall back to the development URL. The Phase 5.2 validator rejects SSL-related URL parameters because node-postgres can let those URL values replace the explicit `ssl` object and discard CA/verification settings. SSL policy comes only from validated `DB_SSL_MODE` and optional `DB_SSL_CA_PATH`.

## SSL/TLS mapping

| Validated mode | `pg` SSL value | Policy |
| --- | --- | --- |
| `disable` | `false` | Local development/test setting where allowed by environment validation. |
| `require` | `{ rejectUnauthorized: false }` | Permitted only outside production for explicitly configured local troubleshooting. The server certificate is not verified. |
| `verify-full` | `{ rejectUnauthorized: true, ca? }` | Production policy. Node verifies the certificate chain and the requested host identity. |

When a CA path is configured, the factory reads the non-empty file into memory and supplies the certificate contents as `ssl.ca`. File errors become a generic `DB_SSL_CA_PATH` configuration error without exposing the path or contents. With no custom CA, the system trust store is used. Production mode is checked again at mapping time and refuses every mode except `verify-full`.

## Source references

- [Prisma 7 PostgreSQL adapter setup](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/database-drivers)
- [Prisma 7 connection pool settings](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/databases-connections/connection-pool)
- [node-postgres Pool API](https://node-postgres.com/apis/pool)
- [node-postgres SSL configuration](https://node-postgres.com/features/ssl)
