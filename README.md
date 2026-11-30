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
