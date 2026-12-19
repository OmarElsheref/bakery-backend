# Database connection guide

## Host machine connection

When an application runs directly on the developer's host, use the host mapping and loopback hostname:

- Development: postgresql://bakery_dev_user:local_dev_only_change_me@localhost:5432/bakery_dev?schema=public
- Test: postgresql://bakery_test_user:local_test_only_change_me@localhost:5433/bakery_test?schema=public

These are examples only. Read the values from the local .env file. The development application variable is DATABASE_URL; the isolated test variable is TEST_DATABASE_URL. This phase does not load either value into typed application configuration.

## Container-to-container connection

From another service on the same Compose network, use the Compose service name and the internal PostgreSQL port:

- Development: postgres-dev:5432
- Test: postgres-test:5432

Use the corresponding database name, user and password. Do not use localhost from another container: localhost points to the calling container.

## URL encoding

Percent-encode reserved URL characters in the username and password before inserting them into a PostgreSQL URL. For example, @ becomes %40, : becomes %3A, / becomes %2F, # becomes %23, and % becomes %25. Keep a separate variable for the raw password; do not log or paste a complete credential-bearing URL into issue reports.

The example password uses underscores, which need no percent encoding. Prisma's schema/public query parameter is part of the sample connection URL. No database query was run in this environment because Docker is unavailable.

