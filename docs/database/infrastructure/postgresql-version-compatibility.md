# PostgreSQL version compatibility

## Selected development image

Compose uses the Docker Official Image tag `postgres:18.7-bookworm`, already present locally. Docker image inspection confirmed Linux AMD64. It is a fixed PostgreSQL 18 maintenance tag rather than an unbounded `latest` tag. See the [official image tag listing](https://hub.docker.com/_/postgres/tags?name=18.7-bookworm).

Prisma ORM 7 documents PostgreSQL 18 as supported. The installed CLI/Client are 7.10.1; the selected adapter and PostgreSQL driver are 7.10.1 and 8.23.1. A live PostgreSQL 18.7 handshake and Prisma schema validation both passed. See [Prisma's Prisma 7 supported database versions](https://www.prisma.io/docs/orm/v7/reference/supported-databases).

The Windows host also has running automatic services named `postgresql-x64-14` and `postgresql-x64-18`. Their registrations point to version-specific binaries and data paths, but access to each `PG_VERSION` file was denied. These service names identify installed service majors, not verified data-cluster versions or bakery-project ownership. Both must remain untouched until ownership and data are established; neither is currently a verified project database target.

## PostgreSQL 18 storage path

The official image uses `PGDATA=/var/lib/postgresql/18/docker` and declares `/var/lib/postgresql` as its volume location for PostgreSQL 18. The project's volume target in Compose is `/var/lib/postgresql`, which matches that image convention. PostgreSQL 17 and earlier use a different default convention; an older cluster must not be mounted directly into this PostgreSQL 18 service. See the [official Postgres image storage notes](https://github.com/docker-library/docs/blob/master/postgres/content.md).

## UUID v7

PostgreSQL 18 provides the built-in `uuidv7()` function, which returns the native `uuid` type. `uuid_extract_version()` can report version 7 for a generated value. See [PostgreSQL 18 UUID functions](https://www.postgresql.org/docs/18/functions-uuid.html).

The running bakery service returned PostgreSQL 18.7. A read-only query confirmed that `uuidv7()` returns type `uuid` and `uuid_extract_version()` returns 7. The existing volume's stored major version is 18 and its mount path matches the official image convention.
