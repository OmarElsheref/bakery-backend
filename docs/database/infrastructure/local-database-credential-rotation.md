# Local PostgreSQL credential handling and rotation plan

## New local roles

Phase 5.6.3 generated a separate 256-bit random password for each of `bakery_app`, `bakery_migrator`, `bakery_test_user`, and `bakery_shadow_user`. URL-safe encoding was used for the local connection URLs. The four credential-bearing URLs are present only in the ignored local `.env`; no password is present in tracked source, Compose, a SQL file, or project documentation. Logs and validation errors redact the four URL variables and typed connection-string fields.

The `.env.example` values are placeholders and must be replaced with distinct generated secrets before use. Do not copy a complete credential-bearing URL into a ticket, terminal transcript, or documentation.

## Existing bootstrap administrator

The preserved `bakery_dev_user` remains the owner of `bakery_dev` and is a PostgreSQL superuser with `CREATEDB` and `CREATEROLE`. Its initialized password still matches the old local-only placeholder. Phase 5.6.3 did not rotate it, because authorization for that existing account was not included. The application runtime and Prisma migration URLs no longer use this role.

`POSTGRES_PASSWORD` in Compose is used by the official image during first initialization; changing it after a data directory has been initialized does not change the PostgreSQL role password. Keep the existing value in local configuration until an authorized rotation is performed. A future rotation should use the verified local `bakery_dev` connection and an interactive password change that does not place the secret in command arguments or shell history, then update the ignored `.env` immediately. Re-verify the administrator connection and all four independent application URLs without printing them. Do not rotate the account by deleting or recreating the volume.

## Security readiness

The application-facing roles satisfy the configured least-privilege checks and are isolated by explicit database grants. The retained local superuser credential is a **known hardening issue**, so this development cluster is not a production security baseline. Production must use separately provisioned accounts, managed secrets, network policy, TLS, and migration operations approved for that environment; none of those are configured here.
