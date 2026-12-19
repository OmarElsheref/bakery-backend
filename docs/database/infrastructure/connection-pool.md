# Connection pool and timeout settings

## Pool sizing

| Setting | Default | Allowed range | node-postgres mapping |
|---|---:|---:|---|
| `DB_POOL_MAX` | 10 | 1–100 | `PoolConfig.max` |
| `DB_POOL_MIN` | 0 | 0–100, at most max | `PoolConfig.min` |
| `DB_CONNECTION_TIMEOUT_MS` | 5000 | 1–120000 | `PoolConfig.connectionTimeoutMillis` |
| `DB_IDLE_TIMEOUT_MS` | 30000 | 0–600000 | `PoolConfig.idleTimeoutMillis` |
| `DB_STATEMENT_TIMEOUT_MS` | 30000 | 1–600000 | `ClientConfig.statement_timeout` |

The defaults align with a modest local service and place finite limits on process connections and query duration. Tune them only after the database's connection budget, hosting constraints, workload, and approved service targets are known.

`pg.Pool` starts empty and opens connections lazily as they are requested. `min` does **not** pre-create that number of connections; it prevents idle clients from being evicted below the minimum. `min=0` allows all idle clients to age out. `idleTimeoutMillis=0` disables automatic idle eviction, so this project defaults it to 30 seconds instead.

## Connection budget

`DB_POOL_MAX` applies per application process. A conservative upper bound is:

```text
application instances × DB_POOL_MAX
+ migration/admin/worker connections
≤ database connection limit minus an operational reserve
```

For example, four processes at the default maximum can consume up to 40 database connections before maintenance or other services. This is a budget illustration, not an approved deployment size. Future deployment configuration must allocate the total across replicas and reserve connections for administration and recovery.

## Timeout meanings

- **Connection timeout (`connectionTimeoutMillis`):** node-postgres limits both a new client's connection attempt and how long a `Pool.connect()` waiter may remain queued. The project exposes one `DB_CONNECTION_TIMEOUT_MS` because the driver uses one setting for both cases; it is not a separately tunable queue timeout.
- **Idle timeout (`idleTimeoutMillis`):** how long an idle pool client can remain unused before the pool disconnects it, subject to `min`.
- **Query timeout (`query_timeout`):** a client-side per-query timeout. It is distinct from PostgreSQL cancelling a statement. This phase does not expose it as another setting.
- **Statement timeout (`statement_timeout`):** a PostgreSQL session setting that cancels a statement after the configured elapsed time. Phase 5.4 must map `DB_STATEMENT_TIMEOUT_MS` through the pool/client config and verify the server behavior.
- **Lock timeout (`lock_timeout`):** limits waiting to acquire a database lock. It is a separate PostgreSQL setting and is not configured in Phase 5.2.
- **Transaction timeout:** limits an interactive transaction's acquisition or total lifetime through ORM transaction options. It is not equivalent to a query or statement timeout; transaction-specific behavior is deferred to Phase 5.8.

No pool is constructed and no statement or transaction is executed in Phase 5.2. The exact driver parameters were checked against the installed `pg` and `@types/pg` APIs and Prisma 7 adapter constructor types.

## References

- [node-postgres Pool API](https://node-postgres.com/apis/pool)
- [node-postgres Client API](https://node-postgres.com/apis/client)
- [Prisma ORM 7 driver adapter connection pools](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/databases-connections)
