# Database resource ownership

## Ownership chain

```text
Nest application context
└── DatabaseModule (explicit module import)
    ├── PrismaService (one default-scoped provider)
    │   └── generated PrismaClient
    └── private PrismaPg adapter provider
        └── internal pg.Pool (created lazily by PrismaPg on connect)
```

`DatabaseModule` creates the adapter provider and `PrismaService`. Prisma Client holds the adapter. Because the adapter receives `PoolConfig` rather than a separately constructed `Pool`, the adapter creates and owns its internal pool. Prisma `$disconnect()` disposes that adapter and ends the internal pool. `PrismaService.onModuleDestroy()` calls `$disconnect()`; application code must not separately call `pool.end()` or dispose the adapter a second time.

The provider is singleton-scoped inside its Nest module graph. Multiple consumers of the same imported `DatabaseModule` resolve the same `PrismaService` in one application context. Independent Nest application contexts each own their own service and pool budget.

## What happens on shutdown

The service has a minimal Nest destroy hook so any pool used by an imported module is released when its context closes. It does not eagerly connect at startup. Phase 5.5 still owns the complete policy for startup readiness, bounded attempts, failure classification, retries, and coordination with the existing graceful shutdown service. No automatic unbounded retry loop is present.

## Tests

Unit tests use an inert local-looking URL and never invoke `$connect()` or a query. `PrismaPg` construction stores configuration only; no pool socket is opened. Closing the Nest test context invokes `PrismaService.onModuleDestroy()` and resolves without a PostgreSQL service. The test suite must not construct a separate `pg.Pool` and must not leave connected handles open.

The optional read-only local connectivity check is separate. It is only valid when the intended development database target is running and verified. A mocked configuration test is not evidence of successful connectivity.
