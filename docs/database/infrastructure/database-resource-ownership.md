# Database resource ownership

## Ownership chain

```text
Nest application context
└── DatabaseModule (explicit import; required in production)
    ├── PrismaService (one default-scoped provider)
    │   └── generated PrismaClient
    └── private PrismaPg adapter provider
        └── internal pg.Pool (created lazily by PrismaPg)
```

`DatabaseModule` creates one adapter and one singleton `PrismaService` for its Nest module graph. The factory passes a `pg.PoolConfig` to `PrismaPg`; it does not pass a separately constructed `pg.Pool`. The installed adapter stores this configuration and owns the internal pool it creates. Its adapter disposal closes that pool, and Prisma `$disconnect()` disposes the adapter.

Do not add `pool.end()` to application code for this configuration. There is no second pool. If a future change supplies an externally constructed `pg.Pool`, ownership changes: `PrismaPg` defaults `disposeExternalPool` to false, so the explicit adapter option and cleanup responsibility must be reviewed before changing the current ownership contract.

## Startup and cleanup owner

`DatabaseConnectionLifecycleService` owns connection initialization, startup state, retry cancellation, and idempotent disconnect. `PrismaService` exposes the generated client and the two narrow lifecycle operations but does not independently implement a Nest destroy hook. This prevents it from disconnecting before HTTP requests drain.

During production startup, `OnApplicationBootstrap` calls `$connect()` and read-only `SELECT 1`. During shutdown, the database lifecycle service marks closing in `OnModuleDestroy`; after `ApplicationLifecycleService` drains active HTTP responses, its registered cleanup task waits for any in-flight initialization and calls `$disconnect()` once. Tests that import `DatabaseModule` without the global application lifecycle provider use the service's `BeforeApplicationShutdown` fallback.

Each independent Nest application context owns its own Prisma service, adapter, and pool budget. Multiple consumers within the same module graph do not create additional clients. Unit tests use fake lifecycle clients or close an unconnected Prisma context; no test constructs a second pool.

## Error handling

Adapter idle-pool errors use the existing safe event `database.pool.idle_client_error`. Startup and shutdown logs contain stable categories and event names only. Raw driver errors and URLs are not logged. See [failure classification](database-failure-classification.md) and [graceful shutdown](database-graceful-shutdown.md).

## Version-specific verification

This ownership statement is specific to the installed Prisma 7.10.1 `@prisma/adapter-pg` and `pg` 8.23.1 configuration. The adapter's installed type declaration accepts `PoolConfig`, `pg.Pool`, or a connection string and documents `disposeExternalPool` for an externally supplied pool. Recheck ownership if these versions or constructor arguments change.
