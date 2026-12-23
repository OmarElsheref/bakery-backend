# PrismaService

`PrismaService` in `src/database/prisma.service.ts` extends the generated Prisma Client and receives one `PrismaPg` adapter through the private Nest token. It is singleton scoped by default and exported by `DatabaseModule`. The generated client is real and model free; it has no business delegates.

## Lifecycle operations

The service exposes two narrow operations for `DatabaseConnectionLifecycleService`:

```ts
async connectAndVerify(): Promise<void> {
  await this.$connect();
  await this.$queryRaw`SELECT 1`;
}

async disconnect(): Promise<void> {
  await this.$disconnect();
}
```

The first startup method is called by exactly one coordinator during `OnApplicationBootstrap` in the required database path. `$connect()` initializes the Prisma adapter connection path; the read-only query confirms that an actual database operation completes. The constructor does not open a socket or execute queries. No migration, seed, transaction, or business query runs at startup.

`PrismaService` has no independent `OnModuleDestroy` hook. This is deliberate: disconnecting in that hook could close the pool before the existing application lifecycle has drained in-flight HTTP requests. The lifecycle coordinator waits for HTTP draining and then calls `$disconnect()` once. See [graceful shutdown](database-graceful-shutdown.md).

## Resource ownership

The adapter factory passes `PoolConfig` to `PrismaPg`; the adapter owns its internal pool. Prisma `$disconnect()` disposes the adapter and pool. Application code does not call `pool.end()` separately. See [resource ownership](database-resource-ownership.md).

## Logging and errors

Prisma query logging is not enabled. The adapter's idle-pool handler logs only the stable `database.pool.idle_client_error` event. Startup classification logs safe categories and attempt counts, not raw errors or credentials. Runtime Prisma error translation and HTTP response policy remain Phase 5.9 scope.
