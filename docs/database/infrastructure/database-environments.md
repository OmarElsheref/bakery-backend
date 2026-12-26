# Development and test database isolation

| Property | Development | Test |
|---|---|---|
| Compose service | postgres-dev | postgres-test |
| Profile | Default | test |
| Database | bakery_dev | bakery_test |
| User/password variables | POSTGRES_USER / POSTGRES_PASSWORD | TEST_POSTGRES_USER / TEST_POSTGRES_PASSWORD |
| Host port variable | POSTGRES_PORT, default 5434 | TEST_POSTGRES_PORT, default 5433 |
| Connection URL | DATABASE_URL | TEST_DATABASE_URL |
| Named volume | postgres-dev-data | postgres-test-data |
| Startup | npm.cmd run db:up | npm.cmd run db:test:up |
| Restart policy | unless-stopped | no |
| Network exposure | Loopback only | Loopback only |

The test service does not start as part of ordinary Compose startup. Its database, role, port, connection URL and volume are distinct from development. Keep test setup and any later integration test pointed only at TEST_DATABASE_URL. No test code is allowed to fall back to DATABASE_URL.

Both services use the same pinned PostgreSQL image and Compose network but independent clusters. Do not copy development data into tests unless a future, explicitly authorized fixture process defines a safe sanitized dataset. No production credentials or service are configured.

The development host port was moved to 5434 because Windows PostgreSQL services occupy 5432 and 5433. Test port 5433 remains configured but must be rechecked and reassigned before the test profile is provisioned.

