# Environment and secret protection

## Existing and updated rules

- .env, .env.*, local overrides and test environment files remain ignored; .env.example is explicitly kept in the repository.
- The Compose file contains no password. Credentials are supplied through Compose interpolation from a local environment file.
- .env.example values are explicitly local-only examples and must be replaced for a developer's environment.
- Test credentials, database, host port and named volume are separate from development.
- Database URLs, passwords, private keys, dumps and backup directories are ignored by the updated rules.
- Generated Prisma output directories src/generated/prisma and generated/prisma are ignored; schema sources and migrations are not ignored.
- Development and ordinary `NODE_ENV=test` startup may omit DATABASE_URL; production startup requires it. TEST_DATABASE_URL is required only by the explicit database integration-test helper. All supplied database variables are validated and loaded into the typed `database` namespace, but no connection is opened.

## Safe handling

Never commit .env, print a complete DATABASE_URL, pass credentials in shell history, or reuse sample values in shared environments. Prefer environment variables or the local ignored .env file. If a URL is included in a diagnostic, redact username/password and any query parameters that reveal secrets.

The .env.example template remains available. No .env file was created or overwritten. Production credential injection, rotation, managed secret storage, service roles and deployment policy are Phase 5+ operational decisions, not approved by this local setup.

