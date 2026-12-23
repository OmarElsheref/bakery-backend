import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const MAIN_ENTRY = fileURLToPath(
  new URL('./fixtures/main-child.mjs', import.meta.url),
);

describe('application bootstrap profiles', () => {
  it(
    'starts the database-independent development profile with its Swagger default',
    async () => {
      const environment = 'development';
      const swagger = true;
      const port = await findAvailablePort();
      const child = spawn(process.execPath, [MAIN_ENTRY], {
        cwd: process.cwd(),
        env: createApplicationEnvironment(environment, port),
        stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      });
      const output = collectOutput(child);

      try {
        await waitUntilReady(port, output);
        expect(output.value).toContain('application.ready');

        const live = await getResponse(port, '/api/health/live');
        expect(live.status).toBe(200);
        expect(await live.json()).toEqual({ status: 'ok' });

        if (swagger) {
          const ui = await getResponse(port, '/api/docs');
          expect(ui.status).toBe(200);
          expect(ui.headers.get('content-security-policy')).toContain(
            "script-src 'self' 'unsafe-inline'",
          );
          const document = await getResponse(port, '/api/docs-json');
          expect(document.status).toBe(200);
          const spec = await document.json();
          expect(spec.paths).toHaveProperty('/api/health/live');
        } else {
          for (const path of [
            '/api/docs',
            '/api/docs-json',
            '/api/docs-yaml',
            '/api/docs/swagger-ui-bundle.js',
          ]) {
            const response = await getResponse(port, path);
            expect(response.status).toBe(404);
            await response.arrayBuffer();
          }
        }

        const childExit = waitForClose(child, 5_000);
        expect(child.send({ signal: 'SIGTERM' })).toBe(true);
        await childExit;
        expect(output.value).toContain('application.shutdown.started');
        expect(output.value).toContain('application.shutdown.completed');
        expect(output.value).not.toContain('application.shutdown.timeout');
      } finally {
        if (child.exitCode === null && child.signalCode === null) {
          child.kill('SIGKILL');
          await waitForClose(child, 2_000).catch(() => undefined);
        }
      }
    },
    15_000,
  );

  it('fails startup on invalid configuration without starting the HTTP listener', async () => {
    const port = await findAvailablePort();
    const environment = {
      ...createApplicationEnvironment('test', port),
      HEALTH_CHECK_TIMEOUT_MS: '0',
    };
    const child = spawn(process.execPath, [MAIN_ENTRY], {
      cwd: process.cwd(),
      env: environment,
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    });
    const output = collectOutput(child);

    await waitForClose(child, 5_000);
    expect(child.exitCode).toBe(1);
    expect(output.value).toContain('Application bootstrap failed');
    expect(output.value).not.toContain('application.ready');
    await expect(fetch(`http://127.0.0.1:${port}/api/health/live`)).rejects.toThrow();
  });

  it('fails production startup without DATABASE_URL and without opening a listener', async () => {
    const port = await findAvailablePort();
    const environment = createApplicationEnvironment('production', port);
    delete environment.DATABASE_URL;
    const child = spawn(process.execPath, [MAIN_ENTRY], {
      cwd: process.cwd(),
      env: environment,
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    });
    const output = collectOutput(child);

    await waitForClose(child, 5_000);
    expect(child.exitCode).toBe(1);
    expect(output.value).toContain('Application bootstrap failed');
    expect(output.value).not.toContain('application.ready');
    await expect(fetch(`http://127.0.0.1:${port}/api/health/live`)).rejects.toThrow();
  });

  it('requires a reachable database before production can start listening', async () => {
    const port = await findAvailablePort();
    const unreachableDatabasePort = await findAvailablePort();
    const environment = createApplicationEnvironment('production', port);
    environment.DATABASE_URL = `postgresql://bootstrap:placeholder@127.0.0.1:${unreachableDatabasePort}/bakery_bootstrap`;
    Object.assign(environment, {
      DB_CONNECTION_TIMEOUT_MS: '150',
      DB_CONNECT_MAX_ATTEMPTS: '3',
      DB_CONNECT_RETRY_INITIAL_DELAY_MS: '20',
      DB_CONNECT_RETRY_MAX_DELAY_MS: '40',
      DB_CONNECT_STARTUP_TIMEOUT_MS: '1000',
    });
    const child = spawn(process.execPath, [MAIN_ENTRY], {
      cwd: process.cwd(),
      env: environment,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const output = collectOutput(child);

    try {
      await waitForClose(child, 8_000).catch(() => {
        throw new Error(`Production child did not close: ${output.value}`);
      });
      expect(child.exitCode).toBe(1);
      expect(output.value).toContain('database.connection.failed');
      expect(output.value).toContain('network_unavailable');
      expect(output.value).not.toContain('application.startup.failed');
      expect(output.value).not.toContain('placeholder');
      expect(output.value).not.toContain('application.ready');
      await expect(fetch(`http://127.0.0.1:${port}/api/health/live`)).rejects.toThrow();
    } finally {
      if (child.exitCode === null && child.signalCode === null) {
        child.kill('SIGKILL');
        await waitForClose(child, 2_000).catch(() => undefined);
      }
    }
  }, 12_000);
});

function createApplicationEnvironment(
  environment: string,
  port: number,
): NodeJS.ProcessEnv {
  const values: NodeJS.ProcessEnv = { ...process.env };
  delete values.SWAGGER_ENABLED;
  delete values.DATABASE_URL;
  delete values.TEST_DATABASE_URL;
  delete values.DB_SSL_CA_PATH;
  Object.assign(values, {
    NODE_ENV: environment,
    APP_NAME: `Bootstrap ${environment}`,
    APP_HOST: '127.0.0.1',
    APP_PORT: String(port),
    LOG_LEVEL: 'info',
    LOG_PRETTY: 'false',
    LOG_HTTP_REQUESTS: 'false',
    LOG_SLOW_REQUEST_THRESHOLD_MS: '1000',
    API_PREFIX: 'api',
    API_VERSION: '1',
    SECURITY_HELMET_ENABLED: 'true',
    CORS_ENABLED: 'false',
    CORS_ALLOWED_ORIGINS: '',
    CORS_CREDENTIALS: 'false',
    CORS_MAX_AGE_SECONDS: '600',
    RATE_LIMIT_ENABLED: environment === 'production' ? 'true' : 'false',
    RATE_LIMIT_SHORT_TTL_MS: '1000',
    RATE_LIMIT_SHORT_MAX: '10',
    RATE_LIMIT_MEDIUM_TTL_MS: '60000',
    RATE_LIMIT_MEDIUM_MAX: '60',
    RATE_LIMIT_LONG_TTL_MS: '3600000',
    RATE_LIMIT_LONG_MAX: '1000',
    REQUEST_JSON_LIMIT_BYTES: '1048576',
    REQUEST_URLENCODED_LIMIT_BYTES: '102400',
    REQUEST_URLENCODED_PARAMETER_LIMIT: '100',
    TRUST_PROXY: 'false',
    SWAGGER_TITLE: 'Bootstrap Test API',
    SWAGGER_DESCRIPTION: 'Bootstrap test API documentation',
    SWAGGER_VERSION: '1.0.0',
    SWAGGER_PATH: 'docs',
    HEALTH_CHECK_TIMEOUT_MS: '3000',
    SHUTDOWN_TIMEOUT_MS: '3000',
    DB_POOL_MAX: '10',
    DB_POOL_MIN: '0',
    DB_CONNECTION_TIMEOUT_MS: '5000',
    DB_IDLE_TIMEOUT_MS: '30000',
    DB_STATEMENT_TIMEOUT_MS: '30000',
    DB_SSL_MODE: environment === 'production' ? 'verify-full' : 'disable',
    DB_APPLICATION_NAME: 'bootstrap-e2e-test',
  });
  if (environment === 'production') {
    values.DATABASE_URL = 'postgresql://bootstrap:placeholder@127.0.0.1/bakery_bootstrap';
  }
  if (environment === 'development') {
    values.SWAGGER_ENABLED = 'true';
  }
  return values;
}

async function findAvailablePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (address === null || typeof address === 'string') {
    server.close();
    throw new Error('Unable to reserve a local test port.');
  }
  const port = address.port;
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  return port;
}

function collectOutput(child: ChildProcess): { value: string } {
  const output = { value: '' };
  child.stdout?.setEncoding('utf8').on('data', (chunk: string) => {
    output.value += chunk;
  });
  child.stderr?.setEncoding('utf8').on('data', (chunk: string) => {
    output.value += chunk;
  });
  return output;
}

async function waitUntilReady(
  port: number,
  output: { value: string },
): Promise<void> {
  const deadline = Date.now() + 10_000;
  let lastError: unknown;
  while (Date.now() < deadline) {
    if (output.value.includes('Application bootstrap failed')) {
      throw new Error(output.value);
    }
    try {
      const response = await getResponse(port, '/api/health/ready');
      if (response.status === 200) {
        await response.arrayBuffer();
        return;
      }
      lastError = new Error(`Readiness returned HTTP ${response.status}.`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`Application did not become ready: ${String(lastError)} ${output.value}`);
}

async function getResponse(port: number, path: string): Promise<Response> {
  return fetch(`http://127.0.0.1:${port}${path}`, {
    headers: { connection: 'close' },
  });
}

async function waitForClose(
  child: ChildProcess,
  timeoutMs: number,
): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) {
    return;
  }
  await withTimeout(
    new Promise<void>((resolve) => child.once('close', () => resolve())),
    timeoutMs,
  );
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Timed out after ${timeoutMs}ms.`)),
          timeoutMs,
        );
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}
