# Migration workflow plan

## Current state

Prisma is configured to use `prisma/migrations/`. The directory contains only `.gitkeep`; there is no `migration_lock.toml`, migration SQL, baseline, or migration history. Phase 5.3 did not run `migrate dev`, `migrate deploy`, `migrate reset`, `db push`, or introspection.

## Development workflow for a future authorized phase

1. Resolve the foundation field decisions in [foundation-schema-remaining-decisions.md](../final-review/foundation-schema-remaining-decisions.md) and confirm the affected model design.
2. Add real models in the owning domain `.prisma` file and run schema formatting and validation.
3. Review the proposed schema and generated SQL, including constraint names, referential actions, indexes, data movement, and rollback implications.
4. On an explicitly selected local development database, create a timestamped, descriptive migration with `prisma migrate dev --name <short-purpose>`.
5. Review and, where necessary, edit custom SQL for data-preserving changes. Generate the client explicitly with `npm.cmd run prisma:generate`.
6. Keep the schema change, migration history, and relevant tests together. Never rewrite a migration already applied to a shared environment.

Before the first migration, also resolve the Phase 5.6.4.1 operational gates: reject Prisma `--url` and alternate `--config` invocations at a controlled entrypoint; verify `current_database()`, `current_user`, and server identity on the intended connection before invoking Prisma; and explicitly exclude `_prisma_migrations` and other infrastructure tables from `bakery_app` privileges or use a per-application-table allowlist. Confirm the migration owner and recovery path. The current `bakery_migrator` default ACL otherwise grants runtime DML on every future table it creates.

Prisma 7 does not make client generation an implicit substitute for the explicit `prisma generate` script. Migration and generated-client workflows remain separate.

## Production workflow plan

Production migration deployment should use a reviewed, immutable migration history and a controlled deployment identity with least privilege. Run `prisma migrate deploy` only from an explicitly authorized deployment job after verifying the target and `verify-full` TLS policy. Production deployment should never use `migrate dev`, `db push`, or `migrate reset`.

Custom SQL, backfills, and data transformations require review of locking, duration, retry/idempotency, rollback or forward-fix behavior, and operational monitoring. Preserve `migration_lock.toml` and every applied migration. No command, production URL, or connection is introduced by this plan.

## Readiness gates

Phase 4 remains a proposed design with 59 open questions. The exact eight-model foundation schema also remains blocked by RD-001–RD-014. No shadow replay or migration command is authorized by this plan. Domain-specific migrations must wait for the owner decisions that affect each domain. This plan does not approve policies, create tables, or close those questions.
