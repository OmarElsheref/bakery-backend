# Database connection guide

## Local host

All three databases use the existing PostgreSQL instance at `127.0.0.1:5434`. Select the database and login through the corresponding URL in the ignored local `.env`:

| Purpose | URL variable | Database | Login |
|---|---|---|---|
| Runtime | `DATABASE_URL` | `bakery_dev` | `bakery_app` |
| Development Prisma commands | `MIGRATION_DATABASE_URL` | `bakery_dev` | `bakery_migrator` |
| Integration tests | `TEST_DATABASE_URL` | `bakery_test` | `bakery_test_user` |
| Prisma shadow | `SHADOW_DATABASE_URL` | `bakery_shadow` | `bakery_shadow_user` |

Do not copy or print a complete credential-bearing URL. The example file uses placeholders; the ignored `.env` stores four independent local passwords.

## Container-to-container connection

From another service on the same Compose network, connect to `postgres-dev:5432`, then select one of the database names above and its matching login. Do not use `localhost` from another container; that name refers to the calling container.

## URL encoding and target checks

Percent-encode reserved URL characters in a PostgreSQL login or password when constructing a URL. The configured URL parser permits only `client_encoding=UTF8` as a query parameter; SSL, pool, application-name, and schema settings remain owned by the typed configuration. Target checks ignore credentials and query settings and normalize local loopback aliases, so different usernames or schema values cannot disguise the same database.

See [typed database configuration](database-configuration.md), [target safety](database-target-safety.md), and [Phase 5.6.3 verification](phase-5.6.3-verification.md).
