# DatabaseModule

## Purpose and registration

`DatabaseModule` in `src/database/database.module.ts` owns the application Prisma provider and exports only `PrismaService`. Its Nest providers use the default singleton scope. Feature modules that need persistence import the same `DatabaseModule`; they do not declare a second Prisma client or a request-scoped provider.

```ts
@Module({
  imports: [DatabaseModule],
  providers: [CatalogService],
})
export class CatalogModule {}
```

```ts
@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}
}
```

The current generated schema contains no models, so this phase deliberately adds no `prisma.product` or other business delegate. The first legitimate model will appear only after its schema phase is authorized and the client is regenerated.

## Configuration dependency

The module injects `databaseConfig.KEY`, whose value is created by the existing global `ConfigModule.forRoot()` and `registerAs('database', ...)` setup. It does not call `ConfigModule.forRoot()` again or read `process.env` itself. Pool, timeout, SSL, and URL validation stay in the Phase 5.2 configuration path.

When `NODE_ENV=test`, the provider selects only `TEST_DATABASE_URL` through `requireDatabaseTestUrl`; it never falls back to `DATABASE_URL`. In other environments it requires `DATABASE_URL`. This matters because node-postgres otherwise accepts missing connection details and can read its own `PG*` environment defaults. A missing runtime URL therefore fails with a sanitized configuration error before any connection attempt.

## Production registration and database-independent execution

`AppModule` imports `DatabaseModule` when runtime `NODE_ENV=production`. Its lifecycle provider opens and verifies the required database connection during `OnApplicationBootstrap`, before `main.ts` opens the HTTP listener. Missing configuration, permanent failure, retry exhaustion, or deadline exhaustion prevents normal startup. There is no production bypass.

Development and ordinary E2E startup remain database independent. A development or test feature can explicitly import `DatabaseModule`; importing it requires that environment's correct runtime URL and also opts into its startup connection policy. Unit tests and Prisma CLI validation/generation do not import this runtime module. Existing health endpoints are unchanged and no database-specific health endpoint was added.

## Testing consumers

In unit tests, provide a focused mock under the `PrismaService` token:

```ts
const prismaMock = {
  $connect: vi.fn(),
  $disconnect: vi.fn(),
};

const moduleRef = await Test.createTestingModule({
  providers: [CatalogService],
})
  .useMocker((token) => (token === PrismaService ? prismaMock : undefined))
  .compile();
```

When a model exists, add the exact delegates used by that unit under the mock. Keep service tests independent of PostgreSQL. Database integration tests are separate and must use an isolated `TEST_DATABASE_URL`.

## Domain ownership and later transactions

Injection shares connection infrastructure; it does not grant one domain ownership of another domain's persistence. A domain service should persist its own records and expose an application contract to other domains. Cross-domain orchestration belongs in an application service that coordinates those contracts.

The exported service is the root Prisma client. Transaction-scoped clients, isolation choices, transaction timeouts, and transaction helper APIs belong to Phase 5.8. Do not create a fresh `PrismaClient` inside a business service or per request.
