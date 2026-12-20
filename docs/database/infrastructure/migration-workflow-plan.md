# Migration workflow plan

## Current state

Prisma is configured to use `prisma/migrations/`. The directory contains only `.gitkeep`; there is no `migration_lock.toml`, migration SQL, baseline, or migration history. Phase 5.3 did not run `migrate dev`, `migrate deploy`, `migrate reset`, `db push`, or introspection.

## Development workflow for a future authorized phase

1. Resolve the Phase 4 owner decisions that affect the domain and confirm its model design.
2. Add real models in the owning domain `.prisma` file and run schema formatting and validation.
3. Review the proposed schema and generated SQL, including constraint names, referential actions, indexes, data movement, and rollback implications.
4. On an explicitly selected local development database, create a timestamped, descriptive migration with `prisma migrate dev --name <short-purpose>`.
5. Review and, where necessary, edit custom SQL for data-preserving changes. Generate the client explicitly with `npm.cmd run prisma:generate`.
6. Keep the schema change, migration history, and relevant tests together. Never rewrite a migration already applied to a shared environment.

Prisma 7 does not make client generation an implicit substitute for the explicit `prisma generate` script. Migration and generated-client workflows remain separate.

## Production workflow plan

Production migration deployment should use a reviewed, immutable migration history and a controlled deployment identity with least privilege. Run `prisma migrate deploy` only from an explicitly authorized deployment job after verifying the target and `verify-full` TLS policy. Production deployment should never use `migrate dev`, `db push`, or `migrate reset`.

Custom SQL, backfills, and data transformations require review of locking, duration, retry/idempotency, rollback or forward-fix behavior, and operational monitoring. Preserve `migration_lock.toml` and every applied migration. No command, production URL, or connection is introduced by this plan.

## Readiness gates

Phase 4 remains a proposed design with 59 open questions. Domain-specific migrations must wait for the owner decisions that affect each domain. This plan does not approve policies, create tables, or close those questions.
