# Bakery & Dessert Backend

A NestJS and TypeScript backend starter for a bakery and dessert management system. The project is organized as a feature-based modular monolith so business areas can be added as independent NestJS modules when their requirements are defined.

## Project setup

Requires Node.js and npm. From this directory:

```bash
npm install
```

Copy `.env.example` to `.env` and adjust local settings as needed. The example file contains no secrets.

## Commands

```bash
npm run start:dev  # Start in watch mode
npm run build      # Compile the application
npm run start      # Start the compiled application through Nest
npm run start:prod # Run the compiled entry point directly
npm run lint       # Check source and test files with Oxlint
npm test           # Run unit tests with Vitest
npm run test:e2e   # Run end-to-end tests with Vitest
```

The current NestJS CLI template uses Vitest for tests. The generated sample tests were removed; test directories and runner configuration are ready for project tests to be added.

## Architecture

The application follows a feature-based modular monolith. Each business feature will live in its own folder under `src/modules/` and expose only the module boundaries needed by the rest of the application. Add layers such as repositories, mappers, and interfaces when a feature's requirements justify them.

Shared technical components belong in `src/common/`. Application settings belong in `src/config/`, future persistence code in `src/database/`, and third-party clients in `src/integrations/`. `AppModule` composes the application and makes environment configuration globally available. `main.ts` is the application entry point.

## Directory responsibilities

| Path | Responsibility |
| --- | --- |
| `src/common/` | Reusable constants, decorators, enums, exceptions, filters, guards, interceptors, interfaces, middleware, pipes, types, and utilities |
| `src/config/` | Application configuration |
| `src/database/` | Future database connection and service code |
| `src/integrations/` | Future third-party integrations |
| `src/modules/` | Independent business feature modules |
| `prisma/` | Reserved for a future Prisma schema, migrations, and seed files |
| `test/integration/` | Integration tests |
| `test/e2e/` | End-to-end tests |
| `docs/` | Technical documentation and business requirements |

No business features or database schema are included yet. PostgreSQL, Prisma, Redis, queues, and related infrastructure are intentionally not configured in this setup phase.
