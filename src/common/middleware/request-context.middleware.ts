import {
  Inject,
  Injectable,
  Optional,
  type NestMiddleware,
} from '@nestjs/common';
import { type ConfigType } from '@nestjs/config';
import type { NextFunction, Request, Response } from 'express';
import { performance } from 'node:perf_hooks';
import { PinoLogger } from 'nestjs-pino';
import { loggingConfig } from '../../config/logging.config.js';
import type { RequestCompletionLogger } from '../interfaces/request-completion.interface.js';
import type { RequestContext } from '../interfaces/request-context.interface.js';
import {
  MONOTONIC_CLOCK,
  REQUEST_COMPLETION_LOGGER,
  type MonotonicClock,
} from '../tokens/request-context.tokens.js';
import { RequestContextService } from '../services/request-context.service.js';
import {
  getLogRequestPath,
  getRequestPath,
  isRequestStreaming,
} from '../utils/request-path.util.js';
import {
  createRequestId,
  setRequestIdOnRequest,
} from '../utils/request-id.util.js';

const systemClock: MonotonicClock = {
  now: () => performance.now(),
};

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(
    private readonly requestContext: RequestContextService,
    @Optional()
    @Inject(REQUEST_COMPLETION_LOGGER)
    private readonly completionLogger?: RequestCompletionLogger,
    @Optional()
    @Inject(loggingConfig.KEY)
    private readonly logging?: ConfigType<typeof loggingConfig>,
    @Inject(MONOTONIC_CLOCK)
    private readonly clock: MonotonicClock = systemClock,
    @Optional()
    @Inject(PinoLogger)
    private readonly requestLogger?: PinoLogger,
  ) { }

  use(request: Request, response: Response, next: NextFunction): void {
    const requestId = createRequestId();
    setRequestIdOnRequest(request, requestId);
    response.setHeader('X-Request-ID', requestId);

    const context: RequestContext = Object.freeze({
      requestId,
      method: request.method.toUpperCase(),
      path: getRequestPath(request),
      startedAt: this.clock.now(),
    });

    if (
      this.logging?.httpRequests === true &&
      this.completionLogger !== undefined
    ) {
      this.attachCompletionLogging(request, response, context);
    }

    this.requestContext.run(context, () => {
      if (this.requestLogger === undefined) {
        next();
        return;
      }

      this.requestLogger.runInContext(() => next(), {
        bindings: { requestId },
      });
    });
  }

  private attachCompletionLogging(
    request: Request,
    response: Response,
    context: RequestContext,
  ): void {
    let completed = false;

    const complete = (outcome: 'completed' | 'aborted'): void => {
      if (completed) {
        return;
      }
      completed = true;
      response.off('finish', onFinish);
      response.off('close', onClose);

      const measuredDuration = this.clock.now() - context.startedAt;
      const durationMs = Number.isFinite(measuredDuration)
        ? Number(Math.max(0, measuredDuration).toFixed(3))
        : 0;
      const stream = isRequestStreaming(request) || isEventStream(response);
      const slow =
        !stream && durationMs >= this.logging!.slowRequestThresholdMs;

      this.completionLogger?.logRequestCompletion({
        requestId: context.requestId,
        method: context.method,
        path: getLogRequestPath(request),
        statusCode: response.statusCode,
        durationMs,
        outcome,
        slow,
        stream,
      });
    };

    const onFinish = (): void => complete('completed');
    const onClose = (): void =>
      complete(response.writableFinished ? 'completed' : 'aborted');

    response.once('finish', onFinish);
    response.once('close', onClose);
  }
}

function isEventStream(response: Response): boolean {
  const contentType = response.getHeader('content-type');
  return (
    typeof contentType === 'string' &&
    contentType.toLowerCase().includes('text/event-stream')
  );
}
