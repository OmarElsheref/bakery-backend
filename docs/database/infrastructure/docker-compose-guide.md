# Docker Compose operations

Compose defines one local PostgreSQL 18.7 service, `postgres-dev`, with a loopback-only host binding on port 5434 and the existing `postgres-dev-data` volume. `bakery_dev`, `bakery_test`, and `bakery_shadow` are logical databases inside that cluster. There is no separate test service or test volume.

## Commands

| Task | PowerShell command |
|---|---|
| Validate without printing interpolated values | `docker compose config --quiet` |
| Start the existing PostgreSQL service | `npm.cmd run db:up` |
| Inspect the service | `npm.cmd run db:status` |
| Follow service logs | `npm.cmd run db:logs` |
| Stop the service and preserve its volume | `npm.cmd run db:stop` |
| Check readiness in the service | `docker compose exec postgres-dev pg_isready -U bakery_dev_user -d bakery_dev` |

Use a database-specific credential URL from the ignored `.env` for host database tools. From another Compose container, use `postgres-dev:5432` with the selected database name and the corresponding dedicated login. `localhost` inside another container refers to that container.

## Data safety

Stopping or restarting `postgres-dev` preserves the existing cluster. Do not use `docker compose down -v`, volume removal, prune, or any command that deletes storage. The PostgreSQL image's `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD` variables are initial-volume settings; changing them does not rename the existing development database or rotate an existing role password.

The host's Windows PostgreSQL listeners on ports 5432 and 5433 are unrelated and remain untouched. See the [Phase 5.6.3 verification record](phase-5.6.3-verification.md) and [test/shadow lifecycle](development-test-shadow-databases.md).
