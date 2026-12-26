# Local database configuration

## Current state

An ignored local `.env` now exists, created from `.env.example` because no prior local file was present. It configures the verified bakery development database/user on `127.0.0.1:5434`, with local SSL mode `disable`. The configured user, database, and password came from the existing container initialization settings; the credential matches the local-only template placeholder and was not reset. Its complete URL and password are intentionally not repeated here.

Authentication through the configured local URL succeeded. No credentials were generated or reset. The Windows PostgreSQL services on ports 5432 and 5433 remain untouched. `TEST_DATABASE_URL` and `SHADOW_DATABASE_URL` are absent from the local `.env`; no test/shadow database was provisioned. Changing POSTGRES_PASSWORD after initialization would not change the existing database role password.

## Runtime and Prisma behavior

The existing typed environment validator permits development and ordinary test startup without a database URL. Production requires `DATABASE_URL` and `DB_SSL_MODE=verify-full`. Local `DB_SSL_MODE=disable` is consistent with the existing local policy and is not a production setting. `TEST_DATABASE_URL`, when used for database integration tests, must identify a separate host/port/database target. There is no configured shadow URL, and no test or shadow database was provisioned in this phase.

Prisma CLI configuration uses the existing environment-file selection and URL validation helpers. No competing environment loader or fallback URL was added. Prisma CLI version detection passed. The generated model-free client exists under `src/generated/prisma`; `prisma/schema.prisma` still has no business models, and no schema or generated-client files were changed in this phase.

## Credential handling

The existing initialized database uses the value recorded in the container's initialization environment; it is a template placeholder and authentication succeeded with it. This phase preserved that value to avoid an unauthorized password reset. If the owner wants a stronger local credential, plan a role-password rotation separately and update the ignored `.env` only after the database-side change is authorized. URL-encode reserved characters in URL credentials. Do not use production credentials or put a credential-bearing URL in logs, source files, or documentation.

The existing scripts are non-destructive in intent: `npm.cmd run db:up`, `db:status`, `db:logs`, and `db:stop` target the development Compose service; `db:test:*` targets only the separately profiled test service. Development is running on port 5434. `db:stop` preserves the named volume. The test profile was not started and its current host port 5433 needs separate review.
