# Database SSL policy

## One authoritative setting

Use `DB_SSL_MODE` and optional `DB_SSL_CA_PATH` as the sole SSL configuration source. SSL-related URL parameters (`ssl`, `sslmode`, `sslcert`, `sslkey`, `sslrootcert`, `sslnegotiation`, and `uselibpqcompat`) are rejected. node-postgres documents that SSL URL parameters can replace the explicit `ssl` object, which could discard a trusted CA or verification settings. Do not put SSL parameters in `DATABASE_URL`.

## Supported modes

| Mode | Implemented `pg` option | Semantics | Policy |
|---|---|---|---|
| `disable` | `ssl: false` | No TLS; the PostgreSQL server connection is unencrypted. | Default only for local development and ordinary tests. Rejected in production. |
| `require` | `ssl: { rejectUnauthorized: false }` | TLS is used, but the client does not validate the server certificate chain or hostname; vulnerable to an active intermediary. | Local troubleshooting / explicitly local test systems only. Rejected in production. |
| `verify-full` | `ssl: { rejectUnauthorized: true, ca? }` | TLS is required; certificate trust is validated and Node TLS checks that the certificate identity matches the requested hostname. | Production default and only allowed production mode. |

The current `pg-connection-string` parser has its own handling for URL `sslmode` values, and non-libpq compatibility behavior can differ from libpq/PostgreSQL expectations. The project avoids that ambiguity by rejecting URL SSL options and building the TLS object from the validated mode. Phase 5.4 verified the mapping against the installed driver and centralized it in `src/database/prisma-adapter.factory.ts`.

## Trusted CA path

`DB_SSL_CA_PATH` is optional and accepted only with `verify-full`. When supplied, Phase 5.4 reads a non-empty certificate file and passes its contents as `ssl.ca`. A read failure becomes a sanitized configuration error that does not expose the path or certificate contents. The path must be supplied by deployment configuration and must not be exposed through logs, health endpoints, or Swagger.

Production uses the Node.js trusted CA store when no custom CA is configured. Never turn off `rejectUnauthorized` to work around an invalid production certificate. If the hostname does not match, configure a certificate for the correct service hostname.

## Defaults and startup policy

- Development/test default: `DB_SSL_MODE=disable` for the local Compose service.
- Production default: `DB_SSL_MODE=verify-full`; explicit `disable` or `require` fails configuration validation.
- If a production database URL or custom CA cannot be loaded, importing `DatabaseModule` fails with a sanitized configuration error. The module is not imported by `AppModule` until Phase 5.5 defines startup readiness and connection policy.

See [database URL validation](database-validation.md) and [Phase 5.4 implementation requirements](prisma-integration-plan.md).

## References

- [node-postgres SSL configuration and URL precedence](https://node-postgres.com/features/ssl)
- [pg-connection-string URL SSL parameter behavior](https://github.com/brianc/node-postgres/tree/master/packages/pg-connection-string)
- [Prisma ORM 7 PostgreSQL adapter setup](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/database-drivers)
