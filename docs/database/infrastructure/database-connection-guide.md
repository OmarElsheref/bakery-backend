# Database connection guide

## Host machine connection

When an application runs directly on the developer's host, use the host mapping and loopback hostname:

- Development: postgresql://bakery_dev_user:local_dev_only_change_me@127.0.0.1:5434/bakery_dev
- Test: postgresql://bakery_test_user:local_test_only_change_me@localhost:5433/bakery_test

These are examples only; their credentials are placeholders from .env.example. Read actual local values from .env. Phase 5.2 now parses these variables into the typed `database` configuration namespace but does not open a database connection. The optional `client_encoding=UTF8` query parameter is supported. Keep SSL, application name, and statement timeout in their dedicated `DB_*` variables; `schema` is configured through the future Prisma adapter option rather than this PostgreSQL driver URL.

## Container-to-container connection

From another service on the same Compose network, use the Compose service name and the internal PostgreSQL port:

- Development: postgres-dev:5432
- Test: postgres-test:5432

Use the corresponding database name, user and password. Do not use localhost from another container: localhost points to the calling container.

The Windows host currently has a PostgreSQL service on port 5433. The test mapping is not part of Phase 5.6.2 and must be verified or moved before test database provisioning.

## URL encoding

Percent-encode reserved URL characters in the username and password before inserting them into a PostgreSQL URL. For example, @ becomes %40, : becomes %3A, / becomes %2F, # becomes %23, and % becomes %25. Keep a separate variable for the raw password; do not log or paste a complete credential-bearing URL into issue reports.

The example password uses underscores, which need no percent encoding. During Phase 5.2, `pg_isready` and `SELECT 1` were run with container-local `psql` against the development service. No application client or host-published port was used; see the [verification record](phase-5.2-verification.md).

