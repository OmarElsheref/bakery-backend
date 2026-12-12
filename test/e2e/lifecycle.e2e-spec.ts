import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const CHILD_ENTRY = fileURLToPath(
  new URL('./fixtures/lifecycle-child.mjs', import.meta.url),
);

describe('application lifecycle and graceful shutdown', () => {
  it.each(['SIGTERM', 'SIGINT'] as const)(
    'drains an in-flight response before exiting on %s',
    async (signal) => {
      const port = await findAvailablePort();
      const child = spawn(process.execPath, [CHILD_ENTRY], {
        cwd: process.cwd(),
        env: {
          ...process.env,
          NODE_ENV: 'test',
          APP_NAME: 'Lifecycle E2E',
          APP_HOST: '127.0.0.1',
          APP_PORT: String(port),
          API_PREFIX: 'api',
          API_VERSION: '1',
          LOG_LEVEL: 'info',
          LOG_PRETTY: 'false',
          LOG_HTTP_REQUESTS: 'false',
          LOG_SLOW_REQUEST_THRESHOLD_MS: '1000',
          SECURITY_HELMET_ENABLED: 'true',
          CORS_ENABLED: 'true',
          CORS_ALLOWED_ORIGINS: 'http://localhost:4200',
          CORS_CREDENTIALS: 'true',
          CORS_MAX_AGE_SECONDS: '600',
          RATE_LIMIT_ENABLED: 'false',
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
          SWAGGER_ENABLED: 'false',
          SWAGGER_TITLE: 'Lifecycle E2E API',
          SWAGGER_DESCRIPTION: 'Lifecycle E2E documentation',
          SWAGGER_VERSION: '1.0.0',
          SWAGGER_PATH: 'docs',
          HEALTH_CHECK_TIMEOUT_MS: '3000',
          SHUTDOWN_TIMEOUT_MS: '3000',
        },
        stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      });
      const output = collectOutput(child);

      try {
        await waitUntilReady(port, output);
        const slowResponsePromise = fetch(
          `http://127.0.0.1:${port}/api/v1/lifecycle-test/slow`,
        );
        const slowResponse = await withTimeout(slowResponsePromise, 3_000);
        expect(slowResponse.status).toBe(200);
        expect(slowResponse.headers.get('x-test-request-started')).toBe('true');

        const childExit = waitForExit(child, 5_000);
        expect(child.send({ signal })).toBe(true);
        const readinessDuringShutdown = await withTimeout(
          fetch(`http://127.0.0.1:${port}/api/health/ready`, {
            headers: { Origin: 'http://localhost:4200' },
          }),
          1_000,
        );
        expect(readinessDuringShutdown.status).toBe(503);
        expect(readinessDuringShutdown.headers.get('x-request-id')).toBeTruthy();
        expect(readinessDuringShutdown.headers.get('x-content-type-options')).toBe('nosniff');
        expect(readinessDuringShutdown.headers.get('access-control-allow-origin')).toBe(
          'http://localhost:4200',
        );
        expect(readinessDuringShutdown.headers.get('access-control-allow-credentials')).toBe(
          'true',
        );
        expect(readinessDuringShutdown.headers.get('cache-control')).toContain('no-store');
        await expect(readinessDuringShutdown.json()).resolves.toEqual({ status: 'error' });

        const rejectedRequest = await withTimeout(
          fetch(`http://127.0.0.1:${port}/api/v1/lifecycle-test/slow`, {
            headers: { Origin: 'http://localhost:4200' },
          }),
          1_000,
        );
        expect(rejectedRequest.status).toBe(503);
        expect(rejectedRequest.headers.get('x-request-id')).toBeTruthy();
        expect(rejectedRequest.headers.get('x-frame-options')).toBe('DENY');
        expect(rejectedRequest.headers.get('access-control-allow-origin')).toBe(
          'http://localhost:4200',
        );
        await expect(rejectedRequest.json()).resolves.toMatchObject({
          success: false,
          statusCode: 503,
          errorCode: 'SERVICE_UNAVAILABLE',
        });
        const unrelatedHealthSuffix = await withTimeout(
          fetch(`http://127.0.0.1:${port}/api/unrelated/health/live`),
          1_000,
        );
        expect(unrelatedHealthSuffix.status).toBe(503);
        const responseBody = await withTimeout(slowResponse.text(), 2_000).catch(
          (error: unknown) => {
            throw new Error(`Slow request failed during shutdown: ${String(error)}\n${output.value}`);
          },
        );
        expect(responseBody).toBe('drained');
        await childExit;

        expect(output.value).toContain('application.shutdown.started');
        expect(output.value).toContain('application.shutdown.drain_completed');
        expect(output.value).not.toContain('application.shutdown.timeout');
      } finally {
        if (child.exitCode === null && child.signalCode === null) {
          child.kill('SIGKILL');
          await waitForExit(child, 2_000).catch(() => undefined);
        }
      }
    },
    10_000,
  );
});

async function findAvailablePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address();
  if (address === null || typeof address === 'string') {
    server.close();
    throw new Error('Unable to reserve a local test port.');
  }
  const { port } = address;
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
  const deadline = Date.now() + 7_000;
  let lastError: unknown;
  while (Date.now() < deadline) {
    if (output.value.includes('Lifecycle test child failed to start')) {
      throw new Error(output.value);
    }
    try {
      const response = await fetch(`http://127.0.0.1:${port}/api/health/ready`);
      if (response.status === 200) {
        await response.arrayBuffer();
        expect(output.value).toContain(`LIFECYCLE_READY:${port}`);
        return;
      }
      lastError = new Error(`Readiness returned HTTP ${response.status}.`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`Lifecycle child did not become ready: ${String(lastError)} ${output.value}`);
}

async function waitForExit(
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
