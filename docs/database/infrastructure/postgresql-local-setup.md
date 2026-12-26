# PostgreSQL local setup

## Instance and persistence

The local service uses the pinned official `postgres:18.7-bookworm` image. Compose runs one service, `postgres-dev`, bound to `127.0.0.1:5434`. The existing `bakery-backend_postgres-dev-data` volume remains mounted at `/var/lib/postgresql`; do not replace, rename, or remove it. The same instance hosts `bakery_dev`, `bakery_test`, and `bakery_shadow`.

## Configuration

Keep the existing `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD` initialization settings for the retained cluster. These settings do not create/rotate credentials after the volume is initialized. Application URLs are separate: `DATABASE_URL` (runtime), `MIGRATION_DATABASE_URL` (development Prisma), `TEST_DATABASE_URL` (test), and `SHADOW_DATABASE_URL` (shadow). Their actual credentials are stored only in the ignored local `.env`. `.env.example` contains placeholders.

Validate the Compose file with `docker compose config --quiet` and start only `postgres-dev` with `npm.cmd run db:up`. Wait for its health check before connecting. This phase did not add an automatic role/database provisioning command or run migrations.

## Storage safety

Stopping the service leaves all three databases and the existing volume intact. Never run `docker compose down -v`, `docker volume rm`, a prune command, or a database reset as a troubleshooting shortcut. Changing initialization variables does not change existing database ownership, passwords, or data.

The Windows PostgreSQL services on ports 5432 and 5433 remain outside this Compose target and were not modified. The Screw project is outside this cluster and was not modified. See [environment isolation](database-environments.md), [credential handling](local-database-credential-rotation.md), and the [Phase 5.6.3 verification record](phase-5.6.3-verification.md).
