# Development, test, and shadow database isolation

Phase 5.6.3 provisions three logical databases inside the existing PostgreSQL 18.7 instance. There is one `postgres-dev` Compose service, one local cluster, one existing persistent volume, and one loopback host mapping (`127.0.0.1:5434`). No test container or additional volume is used.

| Purpose | Database | Login | Owner | Connection variable | Intended authority |
|---|---|---|---|---|---|
| Application runtime | `bakery_dev` | `bakery_app` | Existing `bakery_dev_user` | `DATABASE_URL` | Connect, use `public`; future DML grants only |
| Development migrations | `bakery_dev` | `bakery_migrator` | Existing `bakery_dev_user` | `MIGRATION_DATABASE_URL` | Connect and create/manage objects in `public` |
| Integration tests | `bakery_test` | `bakery_test_user` | `bakery_test_user` | `TEST_DATABASE_URL` | Own test database and its `public` schema |
| Prisma shadow | `bakery_shadow` | `bakery_shadow_user` | `bakery_shadow_user` | `SHADOW_DATABASE_URL` | Own shadow database and its `public` schema |

All four URLs use `127.0.0.1:5434` locally. Their usernames and independent random passwords are stored only in the ignored local `.env`; this document intentionally omits complete URLs and secrets. `POSTGRES_USER` and `POSTGRES_PASSWORD` remain the pre-existing local container initialization account settings. They are not runtime application credentials.

## Isolation rules

- PostgreSQL's default `PUBLIC` `CONNECT` and `TEMPORARY` grants were revoked only on these three project databases. The existing development database owner remains unchanged.
- `bakery_app` and `bakery_migrator` can connect only to `bakery_dev` among the project databases.
- `bakery_test_user` owns `bakery_test`; `bakery_shadow_user` owns `bakery_shadow`. Neither login can connect to the other project databases.
- Public schema access for `PUBLIC` was revoked in all three databases. PostgreSQL 18's `pg_database_owner` retains control of each database-local public schema. The application gets `USAGE`; the development migrator gets `USAGE, CREATE`.
- No test, shadow, or development application tables, fixtures, migration records, or business rows were created. The development database and its existing volume were preserved.
- Ordinary unit and HTTP E2E tests remain database independent. A future database test must require `NODE_ENV=test` and use `TEST_DATABASE_URL`; there is no fallback to `DATABASE_URL` or `MIGRATION_DATABASE_URL`.

See the [role and privilege strategy](database-role-and-privilege-strategy.md), [test and shadow lifecycle](development-test-shadow-databases.md), [target safety rules](database-target-safety.md), and [Phase 5.6.3 verification](phase-5.6.3-verification.md).
