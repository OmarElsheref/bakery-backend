# Bakery & Dessert Backend

A NestJS and TypeScript backend starter for a bakery and dessert management system. The project uses a feature-based modular monolith. Business modules will be added after their requirements are defined.

## Documentation index

The business and architecture documents are the planning reference for future feature and database phases. Requirements marked **PROPOSED** or **TBD** are not approved policy and must not be silently implemented. Phases 5.1–5.4 prepare local PostgreSQL/Prisma tooling, typed environment validation, and explicit database infrastructure around a model-free client. The application still opens no database connection during ordinary startup and has no business models, migrations, or business modules.

- [Project overview](docs/business/project-overview.md)
- [Business requirements and approved decisions](docs/business/business-requirements.md)
- [Functional requirements register](docs/business/functional-requirements.md)
- [Non-functional requirements](docs/business/non-functional-requirements.md)
- [Screen requirements mapping](docs/business/screen-requirements-mapping.md)
- [User roles](docs/business/user-roles.md)
- [Proposed permissions matrix](docs/business/permissions-matrix.md)
- [Proposed business rules](docs/business/business-rules.md)
- [Proposed business workflows](docs/business/business-workflows.md)
- [Domain glossary](docs/business/domain-glossary.md)
- [Open business questions](docs/business/open-questions.md)
- [System architecture](docs/architecture/system-architecture.md)
- [Domain boundaries](docs/architecture/domain-boundaries.md)
- [Module dependencies](docs/architecture/module-dependencies.md)
- [ADR 001: single business with multiple branches](docs/decisions/001-single-business-architecture.md)
- [Database standards (Phase 4.1; proposed)](docs/database/README.md)
- [Database design readiness and unresolved decisions](docs/database/database-design-readiness.md)
- [ADR 002: proposed database conventions](docs/decisions/002-database-standards.md)
- [Identity and authorization database design (Phase 4.2; proposed)](docs/database/identity-authorization/README.md)
- [ADR 003: proposed identity and authorization schema](docs/decisions/003-identity-authorization-schema.md)
- [Customers, employees, and branches database design (Phase 4.3; proposed)](docs/database/customers-employees-branches/README.md)
- [ADR 004: proposed customers, employees, and branches schema](docs/decisions/004-customers-employees-branches-schema.md)
- [Products and customization database design (Phase 4.4; proposed)](docs/database/products-customization/README.md)
- [ADR 005: proposed product customization and variant architecture](docs/decisions/005-products-customization-schema.md)
- [Suppliers and procurement database design (Phase 4.5; proposed)](docs/database/suppliers-procurement/README.md)
- [ADR 006: proposed supplier, purchasing, approval, and receiving architecture](docs/decisions/006-suppliers-procurement-schema.md)
- [Ingredients and inventory database design (Phase 4.6; proposed)](docs/database/ingredients-inventory/README.md)
- [ADR 007: proposed inventory ledger, balance, reservation, lot, transfer, and valuation architecture](docs/decisions/007-ingredients-inventory-architecture.md)
- [Recipes and production database design (Phase 4.7; proposed)](docs/database/recipes-production/README.md)
- [ADR 008: proposed recipe versioning, production batch, scheduling, and costing architecture](docs/decisions/008-recipes-production-architecture.md)
- [Cart, orders, and pricing database design (Phase 4.8; proposed)](docs/database/cart-orders-pricing/README.md)
- [ADR 009: proposed cart, authoritative pricing, order snapshots, and checkout architecture](docs/decisions/009-cart-orders-pricing-architecture.md)
- [Payments, refunds, fulfillment, and cash management database design (Phase 4.9; proposed)](docs/database/payments-fulfillment/README.md)
- [ADR 010: provider-independent payments](docs/decisions/010-provider-independent-payments.md)
- [ADR 011: idempotent financial processing](docs/decisions/011-idempotent-financial-processing.md)
- [ADR 012: immutable financial transactions and cash custody](docs/decisions/012-immutable-financial-transactions-and-cash-custody.md)
- [ADR 013: fulfillment capacity reservations](docs/decisions/013-fulfillment-capacity-reservations.md)
- [Marketing, promotions, loyalty, referrals, and gift cards database design (Phase 4.10; proposed)](docs/database/marketing-loyalty/README.md)
- [ADR 014: versioned promotions and pricing snapshots](docs/decisions/014-versioned-promotions-and-pricing.md)
- [ADR 015: concurrency-safe coupon reservations](docs/decisions/015-concurrency-safe-coupon-reservations.md)
- [ADR 016: immutable loyalty ledger and point lots](docs/decisions/016-immutable-loyalty-ledger-and-point-lots.md)
- [ADR 017: conditional gift-card stored-value boundary](docs/decisions/017-gift-card-stored-value-boundary.md)
- [Content, custom creations, engagement, notifications, support, files, audit, and system infrastructure database design (Phase 4.11; proposed)](docs/database/content-notifications-audit/README.md)
- [ADR 018: versioned content publication](docs/decisions/018-versioned-content-publication.md)
- [ADR 019: immutable quotation versions and acceptance](docs/decisions/019-immutable-quotation-versions-and-acceptance.md)
- [ADR 020: centralized file metadata](docs/decisions/020-centralized-file-metadata.md)
- [ADR 021: notification delivery and consent boundaries](docs/decisions/021-notification-delivery-and-consent-boundaries.md)
- [ADR 022: append-only business audit architecture](docs/decisions/022-append-only-business-audit-architecture.md)
- [ADR 023: transactional outbox and idempotent consumers](docs/decisions/023-transactional-outbox-and-idempotent-consumers.md)
- [ADR 024: versioned settings and retention boundaries](docs/decisions/024-versioned-settings-and-retention-boundaries.md)
- [Phase 4.12 database design final review](docs/database/final-review/README.md)
- [ADR 025: consolidated database design baseline (proposed)](docs/decisions/025-consolidated-database-design-baseline.md)
- [Phase 5.1: PostgreSQL and Prisma environment preparation](docs/database/infrastructure/README.md)
- [Phase 5.2: typed database configuration and validation](docs/database/infrastructure/database-configuration.md)
- [Phase 5.2 verification](docs/database/infrastructure/phase-5.2-verification.md)
- [Phase 5.3: Prisma CLI configuration](docs/database/infrastructure/prisma-configuration.md)
- [Phase 5.3: schema organization and generation](docs/database/infrastructure/prisma-schema-organization.md)
- [Phase 5.3 verification](docs/database/infrastructure/phase-5.3-verification.md)
- [Phase 5.4 DatabaseModule and PrismaService](docs/database/infrastructure/database-module.md)
- [Phase 5.4 PostgreSQL adapter and pool mapping](docs/database/infrastructure/postgresql-adapter.md)
- [Phase 5.4 verification](docs/database/infrastructure/phase-5.4-verification.md)
- [Phase 5.5 connection lifecycle](docs/database/infrastructure/connection-lifecycle.md)
- [Phase 5.5 retry policy](docs/database/infrastructure/connection-retry-policy.md)
- [Phase 5.5 graceful shutdown](docs/database/infrastructure/database-graceful-shutdown.md)
- [Phase 5.5 failure classification](docs/database/infrastructure/database-failure-classification.md)
- [Phase 5.5 verification](docs/database/infrastructure/phase-5.5-verification.md)
- [ADR 026: local PostgreSQL and Prisma version selection (proposed)](docs/decisions/026-local-postgresql-prisma-environment.md)
- [Development roadmap](docs/roadmap/development-roadmap.md)
- [Current API and infrastructure notes](#api-prefix-and-versioning)

## Setup and commands

Requires Node.js and npm. From this directory, install dependencies and start the development server:

```bash
npm install
npm run start:dev
```

Available commands:

```bash
npm run build
npm run lint
npm test -- --maxWorkers=1 --no-file-parallelism
npm run test:e2e -- --maxWorkers=1 --no-file-parallelism
```

The NestJS CLI template uses Vitest. Tests are isolated from a developer's local `.env` file. The E2E command builds the application first because its lifecycle checks launch the compiled app in child processes.

## Environment configuration

`ConfigModule` is global and caches environment lookups. Values are validated at startup with the existing validation pipeline; invalid values stop bootstrap with an error naming the setting and rule, without echoing its value. Application, logging, Swagger, health, lifecycle, and database settings are validated. Unrelated operating system variables are ignored by the validator.

| Variable | Default | Validation |
| --- | --- | --- |
| `NODE_ENV` | `development` | Must be `development`, `production`, or `test` |
| `APP_NAME` | `Bakery Backend` | Non-empty string containing a non-whitespace character |
| `APP_HOST` | `0.0.0.0` | Valid hostname or IP address |
| `APP_PORT` | `3000` | Integer from 1 through 65535; exposed to the app as a number |
| `API_PREFIX` | `api` | One URL path segment; no slash, whitespace, query, or fragment |
| `API_VERSION` | `1` | Positive integer string, without a `v` prefix |
| `LOG_LEVEL` | `debug` in development, `info` in production, `silent` in tests | One of `fatal`, `error`, `warn`, `info`, `debug`, `trace`, or `silent` |
| `LOG_PRETTY` | `true` in development, `false` otherwise | Strict `true` or `false`; pretty output is rejected in production |
| `LOG_HTTP_REQUESTS` | `true` except in tests, where it is `false` | Strict `true` or `false`; disables completion logs only, not request IDs |
| `LOG_SLOW_REQUEST_THRESHOLD_MS` | `1000` | Integer from 1 through 300000 milliseconds (five minutes) |
| `SWAGGER_ENABLED` | `true` in development; `false` in production and tests | Strict boolean; publicly enabled Swagger is rejected in production |
| `SWAGGER_TITLE` | `Bakery & Dessert API` | Non-blank; maximum 160 characters |
| `SWAGGER_DESCRIPTION` | `Bakery & Dessert Management System API` | Non-blank; maximum 2000 characters |
| `SWAGGER_VERSION` | `1.0.0` | Semantic version |
| `SWAGGER_PATH` | `docs` | Safe single URL path segment |
| `HEALTH_CHECK_TIMEOUT_MS` | `3000` | Positive integer, maximum 30000 ms |
| `SHUTDOWN_TIMEOUT_MS` | `30000` | Positive integer, maximum 300000 ms |

Defaults apply only when a variable is absent. An explicitly empty or malformed value is rejected. Boolean values accept only the exact strings `true` and `false`; values such as `TRUE`, `yes`, and `1` are invalid. For example, `APP_PORT=65535`, `API_VERSION=2`, and `LOG_SLOW_REQUEST_THRESHOLD_MS=2500` are valid; `APP_PORT=0`, `API_PREFIX=/api`, `API_VERSION=v1`, and a threshold above `300000` are invalid.

Database variables are documented in [typed database configuration](docs/database/infrastructure/database-configuration.md). `DATABASE_URL` is the application runtime URL; `MIGRATION_DATABASE_URL` is a separate development-only Prisma login; `TEST_DATABASE_URL` and `SHADOW_DATABASE_URL` target isolated databases on the same local PostgreSQL instance. Development and ordinary tests can start without opening a database connection. Explicit database tests never fall back to runtime or migration URLs. Prisma database commands are blocked under `NODE_ENV=production` by the current local safety policy. Production application startup still requires `DATABASE_URL`, verified TLS, and a successful read-only connection before the HTTP listener starts.

### Environment file loading and precedence

The runtime `NODE_ENV` selects the local file profile; if it is absent, the development profile is selected. Within a profile, the first file that defines a setting wins:

- Development: `.env.development.local`, `.env.development`, `.env.local`, `.env`
- Test: `.env.test.local`, `.env.test`, `.env.local`, `.env`
- Production: no environment files are loaded

Runtime-injected variables take precedence over values in all files. Production should receive settings from the process environment or deployment platform and does not require a local `.env` file. Set `NODE_ENV=production` in the runtime to disable file loading.

For local development, copy `.env.example` to `.env` and edit the non-secret application settings. Database URLs in the example contain placeholders; provisioning must replace them with independent generated secrets. The ignored local `.env` contains credentials and must not be copied into source control. Unit and ordinary E2E tests use isolated configuration inputs and do not connect to the local databases.

## Structured logging and request tracking

The backend uses `nestjs-pino`, `pino`, and `pino-http`. `pino-pretty` is a development dependency used only when `LOG_PRETTY=true`. The validated `logging` configuration namespace supplies the logger level, output mode, HTTP completion toggle, and slow-request threshold. Production logs are newline-delimited JSON; development logs use one-line readable output by default; tests are silent by default.

Every structured record includes an ISO-8601 UTC `timestamp`, the configured `service` name, the `environment`, a Nest/application `context`, a stable `event`, and a static human-readable `message`. Application code should use `ApplicationLoggerService` and a stable event name rather than `console.log` or free-form request data:

```typescript
this.logger.info(
  { event: 'catalog.product.retrieved', productId },
  'Catalog product retrieved',
  CatalogService.name,
);
```

Do not put passwords, tokens, card data, request bodies, or exception messages in event metadata or messages. Metadata is copied into a bounded safe object; sensitive field names such as `password`, `token`, `authorization`, `cookie`, `apiKey`, `secret`, `otp`, `pin`, `cardNumber`, `cvv`, and connection-string fields are redacted recursively. Request-shaped keys such as `body`, `headers`, `query`, `params`, `request`, `url`, `ip`, and `userAgent` are omitted. The sanitizer handles arrays and circular objects, inspects own data properties without executing getters, and caps nesting at 8 levels, collections at 100 entries, and strings at 2048 characters. Pino also has a second redaction layer for known fields and request body/header locations. Redaction is defense in depth; it cannot recognize a secret placed under an unrelated key or inside arbitrary prose, so callers must keep log messages static and metadata intentional.

### Request IDs and asynchronous context

`RequestContextMiddleware` runs before Nest's body parser and Pino's HTTP middleware. It creates a cryptographically random UUID with `crypto.randomUUID()` for every HTTP request and ignores any client-supplied `X-Request-ID` or `requestId`. The server-generated ID is placed in the `X-Request-ID` response header and is included in both standardized success and bilingual error metadata. `meta.path` remains query-free, so a URL such as `/api/v1/products?access_token=secret` is returned as `/api/v1/products`.

`RequestContextService` stores the ID, uppercase method, bounded pathname, and monotonic start time in `AsyncLocalStorage`. Its context follows asynchronous work and remains isolated when requests overlap. Inject it into services to read the current ID without passing Express request objects through business layers. A controller can also obtain the ID with `@RequestId()`:

```typescript
@Get(':id')
findOne() {
  this.logger.info(
    { event: 'catalog.product.lookup' },
    'Catalog product lookup started',
    CatalogController.name,
  );
  return this.catalogService.findOne();
}
```

Use the decorator when handler code needs to inspect or return the ID directly:

```typescript
@Get('request-id')
getRequestId(@RequestId() requestId: string) {
  return { requestId };
}
```

`nestjs-pino` binds the middleware's server ID to its request-scoped logger, so `ApplicationLoggerService` log records inherit that ID through Pino's asynchronous context. The wrapper discards caller-provided `requestId` fields; the request ID appears once and cannot be replaced by metadata. `@RequestId()` is intended for HTTP handlers; outside a tracked HTTP request it returns `undefined`.

### One HTTP completion event

`pino-http` supplies Pino's HTTP request context, but its automatic request/response completion logger is disabled. `RequestContextMiddleware` owns the single completion record and listens to both response `finish` and `close`; it removes the other listener after the first event so one request cannot generate duplicate completion records. It measures duration with `performance.now()`, which is monotonic and unaffected by wall-clock changes.

Completion records contain only the request ID, method, bounded query-free path, status code, duration in milliseconds, outcome, slow flag, and stream flag. Matched route templates are preferred where Express provides a concrete route; generic catch-all routes fall back to the request pathname. Query values, headers, bodies, IP addresses, and user-agent strings are not included. Pino request/response/error serializers are also allowlisted and do not serialize raw Express objects or exception messages.

| Completion condition | Level |
| --- | --- |
| HTTP 2xx or 3xx | `info` |
| HTTP 4xx | `warn` |
| HTTP 5xx | `error` |
| Successful request at or above `LOG_SLOW_REQUEST_THRESHOLD_MS` | `warn` |
| Connection closes before the response finishes | `warn`, event `http.request.aborted` |
| Long-lived stream finishes | Status-based level, event `http.stream.completed`; never marked slow |

The slow threshold is inclusive: a request exactly at the threshold is slow. `LOG_HTTP_REQUESTS=false` turns off HTTP completion events, but request IDs, response headers, response metadata, and asynchronous request context remain enabled. A disabled completion logger does not attach response listeners.

Unexpected exceptions are logged as `http.exception.unexpected` with the safe exception type only. The global filter does not log the original exception message, stack, request data, or thrown object, and it keeps the public bilingual error response generic.

Example structured log record:

```json
{
  "level": "info",
  "timestamp": "2026-12-02T10:00:00.000Z",
  "service": "Bakery Backend",
  "environment": "production",
  "context": "HttpRequest",
  "event": "http.request.completed",
  "requestId": "123e4567-e89b-42d3-a456-426614174000",
  "method": "GET",
  "path": "/api/v1/products/:id",
  "statusCode": 200,
  "durationMs": 12.5,
  "outcome": "completed",
  "slow": false,
  "stream": false,
  "message": "HTTP request completed"
}
```

Search logs by the `X-Request-ID` response header or `meta.requestId` to follow a request across application log records. `LOG_LEVEL=silent` suppresses logger output without disabling request tracking.

## API prefix and versioning

The global API prefix is configured independently from the version. Nest uses URI versioning with `API_VERSION` as the default, so future default-version routes will use `/api/v1/...`. A controller or route can declare another version, such as `/api/v2/...`; a route can opt into Nest's version-neutral behavior when needed. Do not add `api` or `v1` to individual route paths because the bootstrap applies these segments.

No business controllers or API endpoints are included yet.

## Swagger, health checks, and graceful shutdown

Development serves Swagger UI at `/api/docs` and the generated OpenAPI JSON at `/api/docs-json`. Production and test environments disable docs by default; production validation rejects `SWAGGER_ENABLED=true`. The only health endpoints are version-neutral `/api/health/live` and `/api/health/ready`. Readiness follows the app lifecycle and future configured required probes; no database or external service health check is configured. Nest shutdown hooks mark the app not ready, reject new requests during drain, wait for active HTTP responses, and force exit only if the configured deadline expires.

The current routes and high-level behavior are summarized in this section; the source implementation is under `src/infrastructure/swagger/`, `src/infrastructure/health/`, and `src/infrastructure/lifecycle/`.

## Global request validation

`GlobalValidationPipe` is registered once through the shared `GLOBAL_HTTP_PROVIDERS` list. It applies to request bodies and to query/route parameter DTOs. The pipe transforms plain payloads into DTO instances, validates them, rejects properties that are not declared on the DTO, and stops the request before the controller runs when a rule fails.

The pipe uses `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`, `forbidUnknownValues: true`, and `stopAtFirstError: false`. Validation targets and rejected values are disabled in class-validator's error objects. Implicit conversion stays disabled: declare the desired conversion explicitly on the DTO rather than relying on TypeScript property types to coerce arbitrary input.

### DTO conventions and safe transforms

- Use class-validator decorators to declare each accepted field and its constraints. Unknown properties are errors; they are not silently discarded.
- Use `@IsOptional()` when a property may be absent or `null`. Required properties should use a required validator such as `@IsDefined()` or a type validator.
- Use `@ValidateNested()` and `@Type(() => ChildDto)` for nested objects. For arrays, use `@ValidateNested({ each: true })` and `@Type(() => ChildDto)`.
- Use `@IsEnum()` for finite string or numeric sets. Use `@Min`, `@Max`, `@MinLength`, `@MaxLength`, `@Length`, `@ArrayMinSize`, and `@ArrayMaxSize` for bounds.
- `@ToFiniteNumber()` converts a non-empty finite numeric string, including `'0'`, to a number. Empty strings, non-numeric strings, `NaN`, and infinity stay unconverted and fail their validators.
- `@ToStrictBoolean()` preserves booleans and converts only the strings `'true'` and `'false'` (case-insensitive, with surrounding whitespace ignored). Values such as `'yes'` and `'0'` stay invalid. A real `false` is preserved.
- Optional DTO fields preserve explicit `null` when class-validator's `@IsOptional()` is used.

Example DTO:

```typescript
class LineDto {
  @ToFiniteNumber()
  @IsInt()
  @Min(1)
  quantity!: number;
}

class CreateRequestDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ToFiniteNumber()
  @IsInt()
  @Min(0)
  quantity!: number;

  @ToStrictBoolean()
  @IsBoolean()
  featured!: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LineDto)
  lines!: LineDto[];
}
```

Use DTO classes as the `@Body()`, `@Query()`, or `@Param()` argument. Keep business DTOs inside their feature module when those modules are added; no business DTO or endpoint is part of this setup.

## Bilingual error responses

Every public error message is an object with non-empty `en` and `ar` strings. `LocalizedMessage` is deliberately reusable for future notifications and success messages, but this phase applies it to errors only. The API always returns both languages. It does not select a language from `Accept-Language`, a query parameter, or a language-specific route; the frontend chooses which translation to display.

The response contract is `ApiErrorResponse`:

```typescript
interface ApiErrorResponse {
  success: false;
  statusCode: number;
  errorCode: string;
  message: LocalizedMessage;
  errors: Array<{
    field: string;
    code: string;
    message: LocalizedMessage;
  }>;
  meta: { timestamp: string; path: string; requestId: string };
}
```

`statusCode` matches the HTTP response status. `timestamp` is generated as an ISO-8601 UTC value. `path` contains the pathname only; query parameters are removed. `requestId` is generated by the server and also returned in the `X-Request-ID` header. `errors` is always an array, including for errors that do not concern a DTO field.

### Common error codes

The common dictionary covers `VALIDATION_ERROR`, `BAD_REQUEST`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `METHOD_NOT_ALLOWED`, `CONFLICT`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `UNPROCESSABLE_ENTITY`, `TOO_MANY_REQUESTS`, `INTERNAL_SERVER_ERROR`, `NOT_IMPLEMENTED`, `BAD_GATEWAY`, `SERVICE_UNAVAILABLE`, `GATEWAY_TIMEOUT`, and `HTTP_ERROR`. Each code has a reviewed English and Arabic message in `ERROR_MESSAGES`; TypeScript checks that every common code has a translation.

The standard validation-message dictionary supports `isDefined`, `isNotEmpty`, `isString`, `isNumber`, `isInt`, `isBoolean`, `isEmail`, `isEnum`, `isArray`, `isObject`, `isUUID`, `isDate`, `isDateString`, `isPositive`, `isNegative`, `min`, `max`, `minLength`, `maxLength`, `length`, `matches`, `arrayNotEmpty`, `arrayMinSize`, `arrayMaxSize`, `nestedValidation`, `whitelistValidation`, and `unknownValue`. Constraint codes are kept in each field error. An unsupported code receives a generic safe bilingual message rather than a raw class-validator string.

### Custom localized validation messages

class-validator's native `message` option accepts a string, so do not put a bilingual object there. Put the custom object in `context` with the reusable `localizedValidationContext()` helper:

```typescript
@IsNotEmpty({
  context: localizedValidationContext({
    localizedMessage: {
      en: 'Product name is required',
      ar: 'اسم المنتج مطلوب',
    },
  }),
})
name!: string;
```

The formatter checks the custom value again at runtime. An invalid or incomplete object is ignored and the standard message for the constraint is used. For dynamic messages, pass only deliberately public values in explicit metadata. For example, `parameters: { minValue: 1 }` can produce a localized `min` message containing the limit; the formatter never tries to recover limits from English validator messages. Use `fieldLabel: { en: 'Quantity', ar: 'الكمية' }` when a human-readable label is needed. Enum values can be included only when explicitly listed in `parameters.allowedValues`.

### Native and business exceptions

Throw native NestJS HTTP exceptions for standard status behavior. The global filter maps the status to a stable common error code and dictionary message. For example, a `NotFoundException('internal detail')` returns a generic bilingual 404 message; the native exception's string, object, or array contents are never trusted as public copy.

Use `BusinessException` only when the application intentionally defines a public, feature-specific message:

```typescript
throw new BusinessException({
  errorCode: 'INSUFFICIENT_STOCK',
  statusCode: HttpStatus.CONFLICT,
  message: {
    en: 'The requested quantity exceeds the available stock',
    ar: 'الكمية المطلوبة تتجاوز المخزون المتاح',
  },
});
```

It requires an uppercase machine-readable error code, a valid HTTP error status (400–599), and non-empty English and Arabic messages. Optional field errors are supported; otherwise `errors` is empty. Feature-specific codes and copy stay with the feature and do not need to be added to the common dictionary.

### Example responses

Validation failure:

```json
{
  "success": false,
  "statusCode": 400,
  "errorCode": "VALIDATION_ERROR",
  "message": { "en": "Validation failed", "ar": "فشل التحقق من البيانات" },
  "errors": [
    {
      "field": "lines[0].quantity",
      "code": "min",
      "message": {
        "en": "Quantity must be greater than or equal to 1",
        "ar": "يجب أن تكون قيمة الكمية أكبر من أو تساوي 1"
      }
    }
  ],
  "meta": { "timestamp": "2026-12-01T10:00:00.000Z", "path": "/api/v1/orders", "requestId": "123e4567-e89b-42d3-a456-426614174000" }
}
```

Business conflict:

```json
{
  "success": false,
  "statusCode": 409,
  "errorCode": "INSUFFICIENT_STOCK",
  "message": {
    "en": "The requested quantity exceeds the available stock",
    "ar": "الكمية المطلوبة تتجاوز المخزون المتاح"
  },
  "errors": [],
  "meta": { "timestamp": "2026-12-01T10:00:00.000Z", "path": "/api/v1/orders", "requestId": "123e4567-e89b-42d3-a456-426614174000" }
}
```

Not found and unexpected server error:

```json
{
  "success": false,
  "statusCode": 404,
  "errorCode": "NOT_FOUND",
  "message": {
    "en": "The requested resource was not found",
    "ar": "لم يتم العثور على المورد المطلوب"
  },
  "errors": [],
  "meta": { "timestamp": "2026-12-01T10:00:00.000Z", "path": "/api/v1/missing", "requestId": "123e4567-e89b-42d3-a456-426614174000" }
}
```

```json
{
  "success": false,
  "statusCode": 500,
  "errorCode": "INTERNAL_SERVER_ERROR",
  "message": {
    "en": "An unexpected error occurred",
    "ar": "حدث خطأ غير متوقع"
  },
  "errors": [],
  "meta": { "timestamp": "2026-12-01T10:00:00.000Z", "path": "/api/v1/request", "requestId": "123e4567-e89b-42d3-a456-426614174000" }
}
```

### Security and fallback behavior

The exception filter ignores raw native exception response strings and objects, never sends stack traces, and returns generic text for unknown exceptions in every environment. Validation formatting uses constraint names and approved bilingual metadata, not the raw rejected value, target object, or validator message. Query strings are excluded from the response path. A malformed localized message falls back to a standard dictionary entry, and an unsupported validation constraint uses the generic bilingual fallback. Unexpected HTTP exceptions produce a safe structured log event containing the server request ID and exception type, without the exception message or stack.

### Testing

Tests use DTOs and controllers defined only under `test/`; production has no test endpoints. End-to-end tests reuse the same `GLOBAL_HTTP_PROVIDERS` as `AppModule` and build configuration from explicit test values, without loading the developer's `.env` files. The project uses Vitest, so run:

```bash
npm run test -- --maxWorkers=1 --no-file-parallelism
npm run test:e2e -- --maxWorkers=1 --no-file-parallelism
```

Vitest does not support Jest's `--runInBand` option. The suites cover DTO transformation, rejected unknown fields, nested paths, bilingual dictionary and fallback behavior, custom exceptions, HTTP status mapping, malformed JSON, unknown routes, safe 500 responses, query-string removal, API prefix/version regressions, asynchronous request-context isolation, log redaction, and one completion event per HTTP request.

## Global bilingual success responses

`GlobalResponseInterceptor` is registered once using `APP_INTERCEPTOR` in the existing `GLOBAL_HTTP_PROVIDERS` list. Controllers and services return raw application data. The interceptor wraps successful HTTP payloads and owns the success envelope; do not construct a second envelope in a controller or service. The interceptor does not identify preformatted data by checking property names such as `success`, `data`, `message`, or `meta`: a business object may use any of those names and is still returned intact under the outer `data` field.

The success contract is `ApiSuccessResponse<T>`:

```typescript
interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  message: LocalizedMessage;
  data: T;
  meta: ResponseMeta;
}

interface ResponseMeta {
  timestamp: string;
  path: string;
  requestId: string;
  pagination?: PaginationMeta;
}
```

`statusCode` is read from the actual HTTP response after Nest has applied defaults and `@HttpCode()`. The interceptor does not change status codes or response headers. `timestamp` is generated as ISO-8601 UTC and `path` contains the request pathname without its query string. Ordinary `undefined` handler results become `data: null`; explicit `null`, `false`, `0`, empty strings, and empty arrays retain their values. Bodyless responses are not given an envelope.

All success messages contain English and Arabic. `SUCCESS_MESSAGES.DEFAULT` is used when no metadata is present. `RETRIEVED`, `CREATED`, `UPDATED`, and `DELETED` are available, but the interceptor never guesses message meaning from HTTP method or status.

Use `@ResponseMessage()` on a controller or handler to provide a specific public message. A method message overrides its controller's message:

```typescript
@ResponseMessage({
  en: 'Catalog response',
  ar: 'استجابة قائمة المنتجات',
})
@Controller('catalog')
class CatalogController {
  @Get(':id')
  @ResponseMessage({
    en: 'Product retrieved successfully',
    ar: 'تم استرجاع المنتج بنجاح',
  })
  findOne() {
    return this.catalogService.findOne();
  }
}
```

The decorator validates and copies its message when applied. The frontend chooses `message.en` or `message.ar`; `Accept-Language` never removes the other translation.

Example success response:

```json
{
  "success": true,
  "statusCode": 200,
  "message": {
    "en": "Operation completed successfully",
    "ar": "تمت العملية بنجاح"
  },
  "data": { "id": 42 },
  "meta": {
    "timestamp": "2026-12-02T10:00:00.000Z",
    "path": "/api/v1/catalog/42",
    "requestId": "123e4567-e89b-42d3-a456-426614174000"
  }
}
```

### Success response exclusions

The interceptor automatically leaves HTTP informational and non-success statuses unchanged, including redirects, as well as `204`, `205`, and `304`. It also skips `HEAD`, `@Redirect()`, `@Sse()`, rendered views, `StreamableFile`, Node readable streams, `Buffer`, `ArrayBuffer`, typed arrays, and routes using `@Res()` or `@Next()` without passthrough. `@Res({ passthrough: true })` remains eligible for normal wrapping; headers explicitly set by the handler are preserved.

For a special raw response type that cannot be identified reliably, mark the handler or controller explicitly:

```typescript
@Get('export')
@SkipTransform()
exportFile() {
  return this.exportService.createStream();
}
```

`@SkipTransform()` changes only success response formatting. It does not affect validation, authentication or authorization added later, or exception handling. A handler-level `@SkipTransform(false)` can override a controller-level skip. Do not use `@Res()` for a body that should pass through standard formatting; prefer its `{ passthrough: true }` option when only setting headers or cookies.

### Existing error contract

The success interceptor uses RxJS `map` and does not catch errors. Exceptions continue to the existing `GlobalExceptionFilter`; validation failures, `BusinessException`, native HTTP exceptions, and generic 500 errors keep the bilingual error contract and are never converted into success responses.

## Offset pagination

`PaginationQueryDto` is reusable by list endpoints and uses the already registered global validation pipe. Page numbering is one-based. If a parameter is missing, `page` defaults to 1 and `limit` to 10. The maximum page is 1,000,000 and the maximum limit is 100. Values outside those limits are rejected rather than clamped.

The query transform validates the original string before converting it. Only canonical base-10 integer strings such as `2` are accepted. Empty or whitespace values, decimals, negative values, scientific notation, hexadecimal strings, repeated parameters (parsed as arrays), unsafe integers, and unexpected query keys fail through the existing bilingual `ValidationException` response. Implicit conversion remains disabled. Feature-specific DTOs may extend `PaginationQueryDto`; each added property still needs class-validator decorators to be whitelisted.

Example endpoint pattern, with the data query supplied by a future feature service:

```typescript
@Get()
async list(@Query() query: PaginationQueryDto) {
  const { skip, take } = getPaginationParams(query);
  const result = await this.service.findPage({ skip, take });

  return createPaginatedResult(result.items, {
    page: query.page,
    limit: query.limit,
    totalItems: result.totalItems,
  });
}
```

`getPaginationParams()` returns `{ skip, take }` and independently checks safe integer and range boundaries. It does not read environment variables or access a database. The service/query layer supplies `totalItems` before pagination; it must not be inferred from the returned items array.

`createPaginatedResult(items, { page, limit, totalItems })` creates the explicit marked result consumed by the interceptor. It preserves the original item order and array reference, does not slice items, checks that the page is not overfilled, and rejects non-empty data for an out-of-range page. Its internal class marker is not serialized. An ordinary object with `items` or `pagination` properties is never treated as a paginated result.

Pagination metadata is placed under `meta.pagination`, not under `data`:

```json
{
  "success": true,
  "statusCode": 200,
  "message": {
    "en": "Data retrieved successfully",
    "ar": "تم استرجاع البيانات بنجاح"
  },
  "data": [{ "id": 11 }, { "id": 12 }],
  "meta": {
    "timestamp": "2026-12-02T10:00:00.000Z",
    "path": "/api/v1/catalog",
    "requestId": "123e4567-e89b-42d3-a456-426614174000",
    "pagination": {
      "page": 2,
      "limit": 10,
      "totalItems": 95,
      "totalPages": 10,
      "hasNextPage": true,
      "hasPreviousPage": true,
      "nextPage": 3,
      "previousPage": 1
    }
  }
}
```

When no records match, the endpoint returns HTTP 200 with `data: []`, `totalPages: 0`, and null next/previous pages. A requested page beyond the results is not rewritten: the response keeps the requested page, returns an empty array, and points `previousPage` to the nearest preceding valid page. For example, page 15 with 95 total items and limit 10 has `previousPage: 10`.

An empty collection still has the normal success envelope and HTTP 200:

```json
{
  "success": true,
  "statusCode": 200,
  "message": {
    "en": "Data retrieved successfully",
    "ar": "تم استرجاع البيانات بنجاح"
  },
  "data": [],
  "meta": {
    "timestamp": "2026-12-02T10:00:00.000Z",
    "path": "/api/v1/catalog",
    "requestId": "123e4567-e89b-42d3-a456-426614174000",
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalItems": 0,
      "totalPages": 0,
      "hasNextPage": false,
      "hasPreviousPage": false,
      "nextPage": null,
      "previousPage": null
    }
  }
}
```

Invalid values such as `?page=0` use the existing bilingual validation error contract with HTTP 400; they are not replaced with defaults:

```json
{
  "success": false,
  "statusCode": 400,
  "errorCode": "VALIDATION_ERROR",
  "message": {
    "en": "Validation failed",
    "ar": "فشل التحقق من البيانات"
  },
  "errors": [
    {
      "field": "page",
      "code": "min",
      "message": {
        "en": "page must meet the minimum value requirement",
        "ar": "يجب أن تحقق قيمة page الحد الأدنى المطلوب"
      }
    }
  ],
  "meta": {
    "timestamp": "2026-12-02T10:00:00.000Z",
    "path": "/api/v1/catalog",
    "requestId": "123e4567-e89b-42d3-a456-426614174000"
  }
}
```

The shared metadata interface is `ResponseMeta` for success responses and `BaseResponseMeta` for errors. Both use the same timestamp, path, and request ID fields; only success metadata can include pagination.

Response and pagination unit and e2e coverage is included in the Vitest suites. Run them with the project-supported commands above; Jest's `--runInBand` option is not supported by Vitest.

## Global HTTP security (Part 2.5)

The Express adapter is retained. `main.ts` disables Nest's automatic body parser so the application can install its explicitly sized parsers. Security configuration is validated with the existing environment validator, exposed through the typed `security` namespace, and applied once during bootstrap.

### Security environment variables

Defaults apply only when a setting is missing. Booleans accept only the literal strings `true` and `false`; numeric settings must be safe base-10 integers. Empty values and invalid values stop startup. The upper bounds below prevent accidental unbounded configuration.

| Variable | Default | Bounds / behavior |
| --- | --- | --- |
| `SECURITY_HELMET_ENABLED` | `true` | Must stay `true` in production |
| `CORS_ENABLED` | `true` | May be set to `false` when browser cross-origin access is not needed |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` in development/test; empty in production | Required when CORS is enabled; production origins must use HTTPS |
| `CORS_CREDENTIALS` | `false` | Explicit boolean; wildcard origins are not supported |
| `CORS_MAX_AGE_SECONDS` | `600` | Integer from 0 through 86400 |
| `RATE_LIMIT_ENABLED` | `true` except in tests, where it is `false` | Must stay `true` in production |
| `RATE_LIMIT_SHORT_TTL_MS` / `RATE_LIMIT_SHORT_MAX` | `1000` / `10` | TTL 1–604800000 ms; count 1–1000000 |
| `RATE_LIMIT_MEDIUM_TTL_MS` / `RATE_LIMIT_MEDIUM_MAX` | `60000` / `60` | Same TTL and count bounds |
| `RATE_LIMIT_LONG_TTL_MS` / `RATE_LIMIT_LONG_MAX` | `3600000` / `1000` | Same TTL and count bounds |
| `REQUEST_JSON_LIMIT_BYTES` | `1048576` | 1–10485760 bytes |
| `REQUEST_URLENCODED_LIMIT_BYTES` | `102400` | 1–1048576 bytes |
| `REQUEST_URLENCODED_PARAMETER_LIMIT` | `100` | 1–1000 fields |
| `TRUST_PROXY` | `false` | `false` or a comma-separated list of explicit IPs/CIDRs; at most 64 entries; wildcard and `/0` are rejected |

The `.env.example` origins are for local development. A production deployment must either set explicit HTTPS origins, or set `CORS_ENABLED=false` if it does not need cross-origin browser requests. The validator never silently enables localhost in production. Test environments disable throttling by default to keep unrelated tests deterministic; security E2E tests turn it on explicitly.

### Middleware order and request IDs

Bootstrap creates a `NestExpressApplication` with `bodyParser: false`, applies Express settings, then installs the request-context middleware, Helmet, the CORS rejection precheck, native Nest/Express CORS, bounded JSON and URL-encoded parsers, and the parser error handler before Nest routes. The security setup is called once. Request context runs first so CORS and parser failures still receive a server-generated `X-Request-ID`, the standard bilingual error envelope, and a request-scoped security log. Parser and early middleware errors do not pass through Nest's exception filter, so the Express error handler maps them to the same public contract directly.

Express uses the `simple` query parser. Nested query syntax is not expanded into nested objects. Repeated query keys become arrays; DTO validation rejects these for scalar properties, while explicitly declared and validated array properties continue to work. The existing global validation pipe still rejects unknown fields. URL-encoded bodies use `extended: false`, a byte limit, and a parameter-count limit. Compressed request bodies are rejected (`inflate: false`) rather than decompressed before those limits are applied. These controls reduce parser ambiguity and resource use; they do not replace DTO validation.

### Helmet headers

Helmet runs before routes and adds its standard protections, including `X-Content-Type-Options: nosniff`. The setup explicitly disables `X-Powered-By`, denies framing, uses `Referrer-Policy: no-referrer`, sets `Cross-Origin-Resource-Policy: same-origin`, and configures a restrictive API-oriented Content Security Policy (`default-src 'self'`, no plugins, no framing, and same-origin form actions). Helmet remains configurable for non-production development, but production validation requires it enabled.

HSTS is disabled outside production, so ordinary local HTTP development is not forced to HTTPS. In production the app emits HSTS for 180 days (`max-age=15552000`) without `includeSubDomains` or `preload`. Production must be served over HTTPS. When TLS terminates at a reverse proxy, configure TLS and forwarded headers there, and set `TRUST_PROXY` only to the actual proxy IP/CIDR ranges. HSTS does not configure TLS and should not be enabled casually before deployment domains are ready.

### CORS policy

CORS uses native NestJS CORS support and a normalized exact-match allowlist. Origins are parsed with the URL parser; whitespace and duplicate entries are normalized, while wildcard, `null`, credentials, paths, query strings, fragments, malformed URLs, and non-HTTP(S) schemes are rejected at startup. Production also rejects HTTP origins. Matching never uses substring or suffix rules and never reflects an arbitrary origin.

The allowed methods are `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, and `OPTIONS`. Allowed request headers are `Content-Type`, `Authorization`, `Accept`, and `Accept-Language`. The server exposes `X-Request-ID` and `Retry-After`, enables credentials only when `CORS_CREDENTIALS=true`, and caches preflight decisions for the configured number of seconds. Legitimate `OPTIONS` preflight requests can complete before the Nest throttling guard. Requests without `Origin` remain usable by server clients and command-line tools and still pass through the parser, Nest validation, and rate limiter.

An explicitly disallowed origin receives HTTP 403 with error code `CORS_ORIGIN_NOT_ALLOWED`; the public message does not reveal the configured allowlist or echo the rejected origin. No allow-origin header is granted. Browsers can block JavaScript from reading this rejection body because the origin was denied. Normal errors from an allowed origin retain CORS headers. CORS is only a browser access policy; it is not authentication or authorization.

### Rate limiting and proxy trust

`@nestjs/throttler` is registered once as a global guard with three named policies: `short` (10 requests per 1000 ms), `medium` (60 per 60000 ms), and `long` (1000 per 3600000 ms). TTL values use milliseconds. All three are checked; the first exceeded policy rejects the request with HTTP 429, the existing bilingual error contract, and a `Retry-After` header rounded up to whole seconds when a block duration is available. Only `Retry-After` is emitted for throttling; the app does not claim to emit remaining/reset quota headers. `@Throttle()` can override a named policy on a handler, and `@SkipThrottle()` remains available for deliberate exclusions.

The tracker uses Express's resolved `req.ip`, not the raw `X-Forwarded-For` header. With the default `TRUST_PROXY=false`, forwarded values are ignored. When a deployment has a known proxy, configure only its explicit IP/CIDR addresses; Express then resolves the client address through those trusted hops. IPv6 tracker values are normalized to a `/64` subnet. Invalid or missing client addresses share a fail-closed `unresolved-client` tracker. The throttler's built-in in-memory store keeps counters per application process; restarts clear them and multiple instances do not share counters. This is not distributed rate limiting or complete DDoS protection, and guard throttling occurs after some HTTP parsing and framework work has already begun.

Security rejections use stable log events such as `security.cors.rejected`, `security.payload.rejected`, `security.request.invalid`, and `security.rate_limit.exceeded`. They use the request-scoped ID and do not log raw origins, IP addresses, request bodies, or parser details. Unexpected middleware errors log only a safe exception type and return a generic bilingual 500 response.

Cookie authentication and CSRF defenses are not included. If cookie-based sessions are added later, review credentialed CORS, cookie attributes, and CSRF protection together. Helmet and throttling help reduce specific risks but do not replace authentication, authorization, application validation, TLS, proxy hardening, or deployment-level traffic protection.

Security unit and end-to-end tests use the commands in Setup and commands. The security E2E suite uses the production bootstrap helpers and test-only controllers; those controllers are not imported into the application. There is no separate integration-test suite configured in this repository.

### Part 2.5 verification record (2026-12-07)

- `npm run build` — passed.
- `npm run lint` — passed.
- `npm run test -- --maxWorkers=1 --no-file-parallelism` — passed: 25 test files, 314 tests.
- `npm run test:e2e -- --maxWorkers=1 --no-file-parallelism` — passed: 6 test files, 71 tests, including the prior API, validation, response, pagination, and logging E2E suites.
- Production startup smoke check — passed: an HTTP request received the standard 404 response and a matching request ID; the check server was stopped afterward.
- Invalid production configuration check — passed: startup exited when CORS was enabled without an explicit production origin list.
- `npm audit --omit=dev` — could not complete. The request to `registry.npmjs.org` failed with OS `EACCES` (network access denied), so production dependency findings remain unknown. Development dependencies were excluded by the requested `--omit=dev` flag.

Even a successful dependency audit would not by itself prove the application secure.

## Architecture and folders

Each future business feature belongs in its own module under `src/modules/`. Shared technical code belongs in `src/common/`; configuration lives in `src/config/`; future persistence code and third-party clients belong in `src/database/` and `src/integrations/`. Add repositories, mappers, and other layers only when they provide value to a feature.

| Path | Responsibility |
| --- | --- |
| `src/common/` | Shared constants, decorators, enums, exceptions, filters, guards, interceptors, interfaces, middleware, pipes, types, and utilities |
| `src/config/` | Environment validation, typed application configuration, and API bootstrap configuration |
| `src/infrastructure/logging/` | Pino setup, safe application logger, and the one HTTP completion event |
| `src/database/` | Explicit Nest DatabaseModule, generated PrismaService, and PostgreSQL adapter configuration |
| `src/integrations/` | Reserved for third-party integrations |
| `src/modules/` | Independent business feature modules |
| `prisma/` | Prisma CLI configuration, model-free PostgreSQL schema foundation, future migration directory, and planned multi-file domain schema |
| `compose.yaml` | One local PostgreSQL 18.7 service hosting isolated development, test, and shadow databases |
| `test/integration/` | Integration tests |
| `test/e2e/` | End-to-end tests |
| `docs/` | Technical documentation and business requirements |

PostgreSQL and Prisma local tooling is prepared through Phase 5.6.3. The existing PostgreSQL 18.7 container and persistent volume host `bakery_dev`, `bakery_test`, and `bakery_shadow`; the databases have separate roles, credentials, database ownership, and explicit connection grants. The service remains loopback-bound at port 5434. Phase 5.6.3 verified positive and negative role connections and configured Prisma 7.10.1's explicit shadow URL without running migrations. The application schema remains empty, and Redis, queues, production provisioning, and migration execution are not configured.
