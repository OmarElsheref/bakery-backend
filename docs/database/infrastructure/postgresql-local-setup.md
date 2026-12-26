# PostgreSQL local setup

## Image and service

Compose pins the official image tag postgres:18.7-bookworm for both local services. PostgreSQL 18 is supported by Prisma 7, and 18.7 is the current maintenance release recorded at selection time. The image is not tagged latest.

The development service is named postgres-dev. It uses the bakery_dev database, maps its container port to 127.0.0.1:5434 by default, and restarts unless stopped. The test service is named postgres-test, is enabled only by the test profile, uses bakery_test, maps to 127.0.0.1:5433 by default, and has its own named volume and credentials. The test host port is currently occupied by a Windows PostgreSQL service and remains unverified for future test use.

PostgreSQL 18's Docker Official Image uses a version-specific PGDATA below /var/lib/postgresql/18/docker. The named volume is therefore mounted at /var/lib/postgresql, matching the official image layout. Do not change the mount to the older /var/lib/postgresql/data path. See the [official image documentation](https://github.com/docker-library/docs/blob/master/postgres/content.md).

## Credentials and startup

1. The verified local .env already exists. If recreating a local setup, copy .env.example only when no .env exists and preserve any existing settings.
2. For an initialized database, use its verified existing credentials; changing POSTGRES_PASSWORD does not reset the database role. Do not reuse local credentials in a shared or deployed environment.
3. Validate Compose with docker compose config --quiet. It validates without printing resolved connection credentials.
4. Start only the development service with npm.cmd run db:up.
5. Wait until docker compose ps reports postgres-dev as healthy.

The development database is bound to loopback, not all network interfaces. Compose does not set trust authentication. The service is for local development only; the standard container bootstrap account has administrative rights within this local database and must not be reused as a production application account.

## Persistence and data safety

postgres-dev-data persists the development cluster and postgres-test-data persists test data independently. Stopping either service preserves its volume. A newly initialized volume reads POSTGRES_DB/USER/PASSWORD once; changing those environment variables later does not rewrite credentials or rename the existing database.

Do not delete, prune, or reset volumes to resolve a login issue. First identify the exact Compose project and volume, use the original credentials or a reviewed local credential change, and preserve a backup if data matters. Major PostgreSQL image upgrades require a planned database upgrade; changing the image tag alone does not convert an existing cluster.

