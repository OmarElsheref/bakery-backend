# Bakery & Dessert Backend

A NestJS and TypeScript backend starter for a bakery and dessert management system. The project uses a feature-based modular monolith. Business modules will be added after their requirements are defined.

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

The NestJS CLI template uses Vitest. Tests are isolated from a developer's local `.env` file.

## Environment configuration

`ConfigModule` is global and caches environment lookups. Values are validated at startup with `class-validator` and `class-transformer`; invalid values stop bootstrap with an error naming the setting and rule, without echoing its value. Only the six application settings below are validated. Unrelated operating system variables are ignored by the validator.

| Variable | Default | Validation |
| --- | --- | --- |
| `NODE_ENV` | `development` | Must be `development`, `production`, or `test` |
| `APP_NAME` | `Bakery Backend` | Non-empty string containing a non-whitespace character |
| `APP_HOST` | `0.0.0.0` | Valid hostname or IP address |
| `APP_PORT` | `3000` | Integer from 1 through 65535; exposed to the app as a number |
| `API_PREFIX` | `api` | One URL path segment; no slash, whitespace, query, or fragment |
| `API_VERSION` | `1` | Positive integer string, without a `v` prefix |

Defaults apply only when a variable is absent. An explicitly empty or malformed value is rejected. For example, `APP_PORT=65535` and `API_VERSION=2` are valid; `APP_PORT=0`, `API_PREFIX=/api`, and `API_VERSION=v1` are invalid.

### Environment file loading and precedence

The runtime `NODE_ENV` selects the local file profile; if it is absent, the development profile is selected. Within a profile, the first file that defines a setting wins:

- Development: `.env.development.local`, `.env.development`, `.env.local`, `.env`
- Test: `.env.test.local`, `.env.test`, `.env.local`, `.env`
- Production: no environment files are loaded

Runtime-injected variables take precedence over values in all files. Production should receive settings from the process environment or deployment platform and does not require a local `.env` file. Set `NODE_ENV=production` in the runtime to disable file loading.

For local development, copy `.env.example` to `.env` and edit the non-secret application settings. The example file contains no credentials. Tests use isolated configuration inputs and temporary files rather than the developer's `.env`.

## API prefix and versioning

The global API prefix is configured independently from the version. Nest uses URI versioning with `API_VERSION` as the default, so future default-version routes will use `/api/v1/...`. A controller or route can declare another version, such as `/api/v2/...`; a route can opt into Nest's version-neutral behavior when needed. Do not add `api` or `v1` to individual route paths because the bootstrap applies these segments.

No business controllers or API endpoints are included yet.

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
  meta: { timestamp: string; path: string };
}
```

`statusCode` matches the HTTP response status. `timestamp` is generated as an ISO-8601 UTC value. `path` contains the pathname only; query parameters are removed. `errors` is always an array, including for errors that do not concern a DTO field.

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
  "meta": { "timestamp": "2026-12-01T10:00:00.000Z", "path": "/api/v1/orders" }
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
  "meta": { "timestamp": "2026-12-01T10:00:00.000Z", "path": "/api/v1/orders" }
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
  "meta": { "timestamp": "2026-12-01T10:00:00.000Z", "path": "/api/v1/missing" }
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
  "meta": { "timestamp": "2026-12-01T10:00:00.000Z", "path": "/api/v1/request" }
}
```

### Security and fallback behavior

The exception filter ignores raw native exception response strings and objects, never sends stack traces, and returns generic text for unknown exceptions in every environment. Validation formatting uses constraint names and approved bilingual metadata, not the raw rejected value, target object, or validator message. Query strings are excluded from the response path. A malformed localized message falls back to a standard dictionary entry, and an unsupported validation constraint uses the generic bilingual fallback. Minimal internal reporting logs a static message for unexpected HTTP exceptions without request data or credentials.

### Testing

Tests use DTOs and controllers defined only under `test/`; production has no test endpoints. End-to-end tests reuse the same `GLOBAL_HTTP_PROVIDERS` as `AppModule` and build configuration from explicit test values, without loading the developer's `.env` files. The project uses Vitest, so run:

```bash
npm run test -- --maxWorkers=1 --no-file-parallelism
npm run test:e2e -- --maxWorkers=1 --no-file-parallelism
```

Vitest does not support Jest's `--runInBand` option. The suites cover DTO transformation, rejected unknown fields, nested paths, bilingual dictionary and fallback behavior, custom exceptions, HTTP status mapping, malformed JSON, unknown routes, safe 500 responses, query-string removal, and API prefix/version regressions.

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
    "path": "/api/v1/catalog/42"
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
    "path": "/api/v1/catalog"
  }
}
```

The shared metadata interface is `ResponseMeta` for success responses and `BaseResponseMeta` for errors. This reuses timestamp/path typing without adding pagination to or changing the existing error JSON shape.

Response and pagination unit and e2e coverage is included in the Vitest suites. Run them with the project-supported commands above; Jest's `--runInBand` option is not supported by Vitest.

## Architecture and folders

Each future business feature belongs in its own module under `src/modules/`. Shared technical code belongs in `src/common/`; configuration lives in `src/config/`; future persistence code and third-party clients belong in `src/database/` and `src/integrations/`. Add repositories, mappers, and other layers only when they provide value to a feature.

| Path | Responsibility |
| --- | --- |
| `src/common/` | Shared constants, decorators, enums, exceptions, filters, guards, interceptors, interfaces, middleware, pipes, types, and utilities |
| `src/config/` | Environment validation, typed application configuration, and API bootstrap configuration |
| `src/database/` | Reserved for future database connection and service code |
| `src/integrations/` | Reserved for third-party integrations |
| `src/modules/` | Independent business feature modules |
| `prisma/` | Reserved for a future Prisma schema, migrations, and seed files |
| `test/integration/` | Integration tests |
| `test/e2e/` | End-to-end tests |
| `docs/` | Technical documentation and business requirements |

PostgreSQL, Prisma, Redis, queues, and other infrastructure are not configured in this phase.
