# Database target safety

## Identity comparison

Database safety compares the PostgreSQL endpoint and database name, not the complete URL string. Credentials, URL scheme spelling, permitted connection query options, and a schema name do not make two database targets distinct. The reusable comparator treats `localhost`, `localhost.`, `127.0.0.1` loopback addresses, and `::1` as the same local endpoint; it also treats omitted port and explicit port `5432` as equivalent. Database names remain case-sensitive after percent decoding.

The runtime URL parser separately rejects URL settings controlled by the typed `DB_*` configuration. In particular, a `schema` URL parameter remains rejected; schema selection cannot be used to disguise a connection to the same database.

## Configured target rules

- `DATABASE_URL` and `MIGRATION_DATABASE_URL` must target the same `bakery_dev` database and use separate explicit PostgreSQL logins.
- `TEST_DATABASE_URL` must target `bakery_test`; test connection helpers accept only `NODE_ENV=test` and never substitute either development URL.
- `SHADOW_DATABASE_URL` must target `bakery_shadow` and is required for commands whose Prisma lifecycle needs a shadow database. It is checked against development and test targets.
- Development migration commands require both the runtime target identity and `MIGRATION_DATABASE_URL`. Runtime credentials are never used as a migration fallback.
- Prisma database commands are blocked under `NODE_ENV=production` in this local phase. Database-independent Prisma commands continue to work without any database URL.
- Invalid or unknown targets fail before a connection operation. Validation messages identify the variable and rule only; they do not echo URLs, usernames, or passwords.

The target comparator cannot prove that different remote DNS names, proxies, tunnels, or port-forwarding routes do not resolve to the same cluster. This local setup pins all three logical databases to one verified loopback endpoint. Before any future destructive test or migration operation, verify the connected `current_database()`, `current_user`, and server identity over that connection and abort if any result differs from the intended database, role, or local server. The existing Prisma config does not perform that live preflight immediately before the CLI connects.

## Prisma CLI override gap

Phase 5.6.4.1 confirmed that the installed Prisma 7.10.1 CLI supports `--url` overrides for selected database commands (including `migrate dev`, `db pull`, and `db push`) and a global `--config` option. `prisma.config.ts` does not reject those options. An alternate config bypasses this project resolver, while `--url` can replace its configured datasource for a supported command. The production `NODE_ENV` check is therefore not a complete protection if an operator invokes a command with a development environment and supplies another target.

Treat CLI migration safety as **BLOCKED** until a reviewed wrapper/entrypoint rejects `--url`, `--config`, and other unapproved target-changing options, uses only a fixed project config, connects to the intended target, and verifies `current_database()`, `current_user`, and local server identity before invoking Prisma. No migration or override-path command was run in this assessment.
