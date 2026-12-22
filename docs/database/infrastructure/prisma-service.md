# PrismaService

## Implementation

`PrismaService` in `src/database/prisma.service.ts` extends the generated `PrismaClient` and receives a `PrismaPg` adapter through the private `PRISMA_PG_ADAPTER` Nest token. It is `@Injectable()` with Nest's default singleton scope and is exported by `DatabaseModule`.

```ts
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(@Inject(PRISMA_PG_ADAPTER) adapter: PrismaPg) {
    super({ adapter });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
```

Inheritance is the simplest fit for the installed generated client: future generated model delegates and Prisma methods remain directly available with their generated types. Composition would require a second public forwarding surface for the same client. No `any`, hand-written model type, or unsafe assertion is used.

The current schema is intentionally model-free. The generated Prisma Client is real and compiles with the Nest build, but it has no business delegates yet. This provider establishes infrastructure only.

## Initialization behavior

The constructor receives a prepared adapter and passes it to the generated client. It does not call `$connect()` and does not run a query. The installed Prisma 7 `PrismaPg` implementation stores `PoolConfig` and creates its internal `pg.Pool` from `connect()`, so creating the Nest provider does not open a socket. The first explicit Prisma connection or query starts the driver connection path.

The adapter factory resolves the correct environment URL before returning an adapter. Missing URL and missing/invalid test URL errors name the setting and rule without printing credentials or the URL. There is no hidden PG environment fallback.

## Cleanup

Nest calls `onModuleDestroy()` when its application context closes. It delegates once to Prisma's `$disconnect()`, which disposes the adapter. No separate `Pool.end()` call exists in application code. This is the basic resource hook only; startup readiness, bounded connection attempts, retry policy, and full integration with the existing application lifecycle remain Phase 5.5 work.

## Logging and query policy

Prisma query logging is not enabled. If the existing global `ApplicationLoggerService` is available, the adapter reports the stable event `database.pool.idle_client_error` without passing through the raw driver error. If it is unavailable, adapter construction does not create an alternate logger. Runtime Prisma error translation and HTTP response policy remain Phase 5.9 scope.
