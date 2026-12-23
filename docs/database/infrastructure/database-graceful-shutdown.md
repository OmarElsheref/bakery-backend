# Database graceful shutdown

## Existing shutdown owner

`main.ts` continues to register Nest shutdown hooks for `SIGINT` and `SIGTERM`. `ApplicationLifecycleService` owns the single existing `SHUTDOWN_TIMEOUT_MS` timer and application shutdown state. Phase 5.5 adds no signal listener and no competing shutdown deadline.

## Order

1. Nest begins shutdown once. `ApplicationLifecycleService` starts the existing shutdown timer; readiness stops reflecting `Ready`.
2. `DatabaseConnectionLifecycleService.onModuleDestroy()` marks database initialization as closing and aborts retry sleeps. It does not disconnect yet because active requests may still need Prisma.
3. `ApplicationLifecycleService.beforeApplicationShutdown()` marks the HTTP drain service as draining and waits for active responses to finish.
4. After HTTP drain completes, the lifecycle service runs its registered database cleanup task. The database coordinator waits for any already active startup call to settle, then calls Prisma `$disconnect()` exactly once.
5. Nest closes the HTTP adapter and finishes application shutdown. A cleanup error is logged with the task name only; other registered cleanup tasks still run. Completion reports cleanup errors without exposing a driver error.

The explicit Nest `app.close()` path uses the same hooks, including test teardown and bootstrap cleanup after a startup error. A standalone test context importing `DatabaseModule` without the global lifecycle provider uses the database service's `BeforeApplicationShutdown` fallback.

## Idempotency and deadlines

Repeated shutdown calls share the same shutdown and disconnect promises. Shutdown before initialization still disposes the adapter. Shutdown during a retry cancels the delay and prevents another attempt. Shutdown during an active connection operation waits for it to settle before disconnecting, so Prisma is never disconnected underneath an in-flight initialization call.

The existing `SHUTDOWN_TIMEOUT_MS` is the only application hard process-level bound. A deployment platform may also enforce its own termination grace period; this code does not create or tune that external setting. If the driver does not settle in time, the existing lifecycle service logs `application.shutdown.timeout` and invokes its existing process terminator without logging shutdown as successful. `SIGKILL`, power loss, and process crashes cannot be handled gracefully. Operating-system signal delivery can differ; no platform-specific signal guarantee is added.

## Resource cleanup

Nest creates `PrismaService` once per application module graph. Its adapter receives `PoolConfig`, so `PrismaPg` creates and owns its internal `pg.Pool`. The lifecycle coordinator calls Prisma `$disconnect()`, which disposes the adapter and pool. Application code neither creates a second pool nor calls `pool.end()` separately. See [resource ownership](database-resource-ownership.md).
