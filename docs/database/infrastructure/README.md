# PostgreSQL and Prisma infrastructure

The project uses PostgreSQL 18.7 in one loopback-only Docker service at `127.0.0.1:5434`. Phase 5.6.3 added isolated `bakery_test` and `bakery_shadow` databases to the existing cluster, preserved the existing `bakery_dev` database and volume, added least-privilege application-facing roles, and wired separate runtime/migration/test/shadow URLs. Phase 5.6.4.1 independently reverified database identities and isolation, and recorded the remaining schema, credential, and Prisma CLI safety gates. No migration or application table was created or executed.

## Start here

1. [Local PostgreSQL setup](postgresql-local-setup.md) and [Compose operations](docker-compose-guide.md)
2. [Database environment topology](database-environments.md) and [connection guide](database-connection-guide.md)
3. [Role and privilege strategy](database-role-and-privilege-strategy.md)
4. [Development, test, and shadow lifecycle](development-test-shadow-databases.md)
5. [Database target safety](database-target-safety.md)
6. [Credential handling and rotation plan](local-database-credential-rotation.md)
7. [Phase 5.6.4.1 final readiness assessment](phase-5.6.4.1-verification.md)
8. [Phase 5.6.3 target isolation verification](phase-5.6.3-verification.md)

## Configuration and Prisma

- [Typed database configuration](database-configuration.md)
- [URL and environment validation](database-validation.md)
- [Pool and timeout settings](connection-pool.md)
- [SSL policy](database-ssl.md)
- [Prisma CLI configuration](prisma-configuration.md)
- [Prisma CLI commands](prisma-cli-commands.md)
- [Schema organization](prisma-schema-organization.md)
- [Migration workflow plan](migration-workflow-plan.md)

## Earlier phase records

- [PostgreSQL/Prisma environment preparation](phase-5.1-verification.md)
- [Database configuration and validation](phase-5.2-verification.md)
- [Prisma schema organization](phase-5.3-verification.md)
- [DatabaseModule integration](phase-5.4-verification.md)
- [Connection lifecycle and shutdown](phase-5.5-verification.md)
- [Initial schema/migration gates](phase-5.6-verification.md)
- [Owner approval and final specification](../final-review/foundation-schema-owner-approval.md)
- [Phase 5.6.2 PostgreSQL recovery](phase-5.6.2-verification.md)
- [Phase 5.6.4.1 final foundation/schema and credential review](phase-5.6.4.1-verification.md)

## Current gates

The app runtime role is restricted to `bakery_dev`; the test and shadow roles cannot connect to other project databases. The existing bootstrap superuser credential still matches the template placeholder and remains a local hardening issue because rotation was not authorized. Prisma's model-free schema and migration directory remain unchanged, and there is no application schema or migration history. Residual foundation field/default/constraint decisions remain in [the remaining-decision register](../final-review/foundation-schema-remaining-decisions.md). The current resolver does not reject Prisma CLI `--url`/alternate `--config` overrides and has no live identity preflight; its default ACL also needs an explicit migration-history exclusion. Migration generation and execution remain blocked pending these fixes, schema decisions, and separate authorization.
