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

- **Connection timeout (`connectionTimeoutMillis`):** the installed node-postgres pool option bounds connecting a new client and a `Pool.connect()` call that waits for capacity. The project exposes one `DB_CONNECTION_TIMEOUT_MS`; it is not Prisma's interactive transaction `maxWait`, a statement deadline, or a complete business-operation deadline.
- **Idle timeout (`idleTimeoutMillis`):** how long an idle pool client can remain unused before the pool disconnects it, subject to `min`.
- **Query timeout (`query_timeout`):** a client-side per-query timeout. It is distinct from PostgreSQL cancelling a statement. This phase does not expose it as another setting.
- **Statement timeout (`statement_timeout`):** a PostgreSQL session setting that cancels a statement after the configured elapsed time. Phase 5.4 maps `DB_STATEMENT_TIMEOUT_MS` through the `pg.PoolConfig` used by `PrismaPg`; no live server test was run in that phase.
- **Lock timeout (`lock_timeout`):** limits waiting to acquire a database lock. It is a separate PostgreSQL setting and is not configured in Phase 5.2.
- **Transaction timeout:** limits an interactive transaction's acquisition or total lifetime through ORM transaction options. It is not equivalent to a query or statement timeout; transaction-specific behavior is deferred to Phase 5.8.

Phase 5.4 gives the `PoolConfig` to `PrismaPg`, which creates and owns its internal pool lazily on connect. No separate pool is constructed by Nest, and this phase did not execute a statement or transaction against a live database. The exact driver parameters were checked against the installed `pg` and `@types/pg` APIs and Prisma 7 adapter constructor types.

In production, Phase 5.5 uses the existing `connectionTimeoutMillis` during bounded startup attempts. The verification query also uses the configured PostgreSQL `statement_timeout`. These driver limits do not provide cancellation for an already-running Prisma operation; see the [startup deadline limitation](connection-lifecycle.md#deadline-and-driver-limits).

## References

- [node-postgres Pool API](https://node-postgres.com/apis/pool)
- [node-postgres Client API](https://node-postgres.com/apis/client)
- [Prisma ORM 7 driver adapter connection pools](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/databases-connections)
