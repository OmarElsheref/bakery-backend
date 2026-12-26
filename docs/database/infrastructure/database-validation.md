# Database environment and URL validation

## One validation path

The existing `validateEnvironment` function remains the authoritative entry point. It adds the dedicated database parser, returns normalized typed values, and aggregates field-only validation errors. `databaseConfig` maps that result to the existing NestJS configuration namespace. No database URL is used to open a network connection during parsing.

Errors name the setting and rule but never include its supplied value. Database-specific error details also retain English and Arabic `LocalizedMessage` values for diagnostics and future callers. Startup errors occur before an HTTP server or HTTP exception filter exists, so they remain configuration failures rather than API responses.

## URL format

Accepted forms include:

```text
postgresql://user:encoded-password@localhost:5432/bakery_dev
postgres://[2001:db8::1]/bakery_dev
postgresql://localhost/bakery_dev?client_encoding=UTF8
```

The `postgres` and `postgresql` schemes are accepted. Hostname and database name are required; username, password, port, and query string are optional. An omitted port targets the PostgreSQL default, 5432. IPv6 literals must use brackets. Percent escapes must be complete hexadecimal pairs. Reserved characters in credentials, such as `@`, `:`, `/`, `?`, and `#`, must be percent-encoded. Raw whitespace, malformed URLs, fragments, invalid or empty explicit ports, empty database names, and unsafe path normalization are rejected.

The only currently allowed URL query parameter is `client_encoding=UTF8`. Unknown, duplicate, or unsupported query parameters are rejected. `host`, `port`, `user`, `password`, `application_name`, pool settings, statement timeout, SSL settings, and Prisma `schema` are reserved for their dedicated configuration path. This prevents two values from competing and prevents node-postgres SSL URL parsing from replacing an explicit TLS object. Change this allowlist only after checking the installed driver behavior.

Examples such as `sslmode=require` in a URL are deliberately rejected: set `DB_SSL_MODE` instead. Add a private CA path through `DB_SSL_CA_PATH`; never embed certificate paths or secret values in public documentation.

## Environment-specific policy

- Development: `DATABASE_URL` may be absent while no application database consumer exists. If present, it is fully validated.
- Ordinary tests: both URLs may be absent, so unit and HTTP E2E suites remain database-independent.
- Production: `DATABASE_URL` is required. `DB_SSL_MODE` defaults to `verify-full`, and explicit weaker modes are rejected.
- Development Prisma commands: require a valid `DATABASE_URL` target identity and `MIGRATION_DATABASE_URL`, both targeting `bakery_dev` through separate explicit logins. The CLI uses the migration URL only.
- Database integration tests: call `requireDatabaseTestUrl` explicitly. It accepts only `NODE_ENV=test`, requires the named `bakery_test` target, returns only `TEST_DATABASE_URL`, and never falls back to runtime or migration URLs.
- Prisma shadow operations: require `SHADOW_DATABASE_URL` for the named `bakery_shadow` target and compare it against the development and test targets. A missing or unknown target fails closed.
- Prisma database commands in production: blocked by the local safety policy. Database-independent commands remain available.

Target identity normalizes `localhost`, `localhost.`, loopback IPv4, and `::1`, plus default port 5432. Credentials and schema/query differences do not create a distinct database identity. Strict URL validation still rejects environment-owned connection parameters such as `schema` and SSL options.

The static comparison cannot discover DNS aliases, NAT, proxies, tunnels, PgBouncer routing, or two hostnames that lead to the same cluster. Phase 5.7's database integration test setup must also verify the connected server identity and database before any fixture or destructive test operation. No such operation is implemented now.

## Numeric values

All integer settings accept only a base-10 integer string or safe integer value, reject empty/whitespace strings, decimals, signs, `NaN`, infinity, unsafe integers, and values outside the documented bounds. Defaults are used only for `undefined`, never for an explicitly invalid input. `DB_POOL_MIN` must be less than or equal to `DB_POOL_MAX`.

See [connection pool and timeout settings](connection-pool.md) and [verification results](phase-5.2-verification.md).
