# Local database configuration

## Current state

Only `.env.example` exists in the project; it is not loaded as the local configuration file. The sample defines PostgreSQL 18.7, development database/user defaults, a local port of 5432, local SSL mode `disable`, and distinct test database/user defaults on port 5433. The example `DATABASE_URL` and `TEST_DATABASE_URL` use `localhost` and separate database names/ports, with placeholder passwords. Their complete values are intentionally not repeated here.

No ignored `.env` file was created because the target database and port could not be verified. No credentials were generated or reset. Existing Windows PostgreSQL services are listening on both default Compose host ports, 5432 and 5433, so neither sample URL is currently a verified target. The sample's password fields are PostgreSQL initialization examples; changing them after a data directory has already been initialized would not change the database role password.

## Runtime and Prisma behavior

The existing typed environment validator permits development and ordinary test startup without a database URL. Production requires `DATABASE_URL` and `DB_SSL_MODE=verify-full`. Local `DB_SSL_MODE=disable` is consistent with the existing local policy and is not a production setting. `TEST_DATABASE_URL`, when used for database integration tests, must identify a separate host/port/database target. There is no configured shadow URL, and no test or shadow database was provisioned in this phase.

Prisma CLI configuration uses the existing environment-file selection and URL validation helpers. No competing environment loader or fallback URL was added. Prisma CLI version detection passed. The generated model-free client exists under `src/generated/prisma`; `prisma/schema.prisma` still has no business models, and no schema or generated-client files were changed in this phase.

## After a local target has been verified

Copy `.env.example` to the ignored `.env`, set a strong project-specific local password, and make the development URL match the verified host port, user, and database. Keep test credentials and URL distinct, and do not set a shadow target to the development database. URL-encode reserved characters in URL credentials. Do not use production credentials or put a credential-bearing URL in logs, source files, or documentation.

The existing scripts are non-destructive in intent: `npm.cmd run db:up`, `db:status`, `db:logs`, and `db:stop` target the development Compose service; `db:test:*` targets only the separately profiled test service. None was run in this assessment. `db:stop` preserves the named volume.
