# Docker Compose operations

The Compose file defines postgres-dev by default and postgres-test under the test profile. All commands below act only on these named services.

## Validate and start

| Task | PowerShell command |
|---|---|
| Validate without printing interpolated values | docker compose config --quiet |
| Start development PostgreSQL | npm.cmd run db:up |
| Start only the isolated test service | npm.cmd run db:test:up |
| Inspect default services | npm.cmd run db:status |
| Inspect test-profile services | npm.cmd run db:test:status |

Direct equivalents:

- docker compose up -d postgres-dev
- docker compose --profile test up -d postgres-test
- docker compose ps --all
- docker compose --profile test ps --all

The test service is not started during ordinary development startup. Commands target postgres-test explicitly.

## Health, logs, and connections

| Task | PowerShell command |
|---|---|
| Follow development logs | npm.cmd run db:logs |
| Follow test logs | npm.cmd run db:test:logs |
| Check development readiness | docker compose exec postgres-dev pg_isready -U bakery_dev_user -d bakery_dev |
| Check test readiness | docker compose --profile test exec postgres-test pg_isready -U bakery_test_user -d bakery_test |
| Open psql in development | docker compose exec postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' |
| Open psql in test | docker compose --profile test exec postgres-test sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' |

In psql, run SELECT 1; and exit with \q. Use the actual local usernames from .env if they differ from the example names.

Database GUI tools should connect to localhost and the host port from .env. From another container on the Compose network, connect to postgres-dev:5432 or postgres-test:5432; localhost inside a container refers to that container itself.

## Stop, restart, and preserve data

- Stop development: npm.cmd run db:stop
- Stop test: npm.cmd run db:test:stop
- Restart development: docker compose restart postgres-dev
- Restart test: docker compose --profile test restart postgres-test

Stop leaves the named volumes intact. Do not use docker compose down -v, docker volume rm, docker system prune, or any cleanup command that removes storage. During Phase 5.2, the development service was checked with Docker internal networking and `psql`, then stopped while preserving its named volume; Windows denied publishing host port 5432. Phase 5.6.2 verified that volume and recovered postgres-dev on loopback port 5434. The test-profile service has not been started. See the [Phase 5.2 verification record](phase-5.2-verification.md) and [Phase 5.6.2 verification record](phase-5.6.2-verification.md).

