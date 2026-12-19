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
- Database integration tests: call `requireDatabaseTestUrl` explicitly. It accepts only `NODE_ENV=test`, requires `TEST_DATABASE_URL`, returns only that URL, and rejects a target equal to `DATABASE_URL` after normalizing host case/trailing dot, default port, protocol spelling, decoded database name, and ignoring credentials.

The static comparison cannot discover DNS aliases, NAT, proxies, tunnels, PgBouncer routing, or two hostnames that lead to the same cluster. Phase 5.7's database integration test setup must also verify the connected server identity and database before any fixture or destructive test operation. No such operation is implemented now.

## Numeric values

All integer settings accept only a base-10 integer string or safe integer value, reject empty/whitespace strings, decimals, signs, `NaN`, infinity, unsafe integers, and values outside the documented bounds. Defaults are used only for `undefined`, never for an explicitly invalid input. `DB_POOL_MIN` must be less than or equal to `DB_POOL_MAX`.

See [connection pool and timeout settings](connection-pool.md) and [verification results](phase-5.2-verification.md).
