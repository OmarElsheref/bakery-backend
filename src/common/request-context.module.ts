import { Global, Module, type INestApplication } from '@nestjs/common';
import { performance } from 'node:perf_hooks';
import { RequestContextService } from './services/request-context.service.js';
import { MONOTONIC_CLOCK } from './tokens/request-context.tokens.js';
import type { MonotonicClock } from './tokens/request-context.tokens.js';
import { RequestContextMiddleware } from './middleware/request-context.middleware.js';

const monotonicClock: MonotonicClock = {
  now: () => performance.now(),
};

@Global()
@Module({
  providers: [
    RequestContextService,
    {
      provide: MONOTONIC_CLOCK,
      useValue: monotonicClock,
    },
  ],
  exports: [RequestContextService, MONOTONIC_CLOCK],
})
export class RequestContextModule { }

export function installRequestContextMiddleware(
  application: INestApplication,
): void {
  const middleware = application.get(RequestContextMiddleware);
  application.use(middleware.use.bind(middleware));
}
