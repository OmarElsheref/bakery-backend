import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import type {
  RequestCompletion,
  RequestCompletionLogger,
} from '../../common/interfaces/request-completion.interface.js';
import {
  sanitizeLogMetadata,
  sanitizeLogValue,
} from '../../common/utils/log-redaction.util.js';

type ApplicationLogLevel =
  'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace';

export interface ApplicationLogMetadata extends Readonly<
  Record<string, unknown>
> {
  readonly event: string;
}

@Injectable()
export class ApplicationLoggerService implements RequestCompletionLogger {
  constructor(private readonly logger: PinoLogger) { }

  fatal(
    metadata: ApplicationLogMetadata,
    message: string,
    context = 'Application',
  ): void {
    this.write('fatal', metadata, message, context);
  }

  error(
    metadata: ApplicationLogMetadata,
    message: string,
    context = 'Application',
  ): void {
    this.write('error', metadata, message, context);
  }

  warn(
    metadata: ApplicationLogMetadata,
    message: string,
    context = 'Application',
  ): void {
    this.write('warn', metadata, message, context);
  }

  info(
    metadata: ApplicationLogMetadata,
    message: string,
    context = 'Application',
  ): void {
    this.write('info', metadata, message, context);
  }

  debug(
    metadata: ApplicationLogMetadata,
    message: string,
    context = 'Application',
  ): void {
    this.write('debug', metadata, message, context);
  }

  trace(
    metadata: ApplicationLogMetadata,
    message: string,
    context = 'Application',
  ): void {
    this.write('trace', metadata, message, context);
  }

  logRequestCompletion(completion: RequestCompletion): void {
    const level = getCompletionLevel(completion);
    const event =
      completion.outcome === 'aborted'
        ? 'http.request.aborted'
        : completion.stream
          ? 'http.stream.completed'
          : 'http.request.completed';

    this.write(
      level,
      {
        event,
        method: completion.method,
        path: completion.path,
        statusCode: completion.statusCode,
        durationMs: completion.durationMs,
        outcome: completion.outcome,
        slow: completion.slow,
        stream: completion.stream,
      },
      completion.outcome === 'aborted'
        ? 'HTTP request connection closed before completion'
        : 'HTTP request completed',
      'HttpRequest',
    );
  }

  private write(
    level: ApplicationLogLevel,
    metadata: ApplicationLogMetadata,
    message: string,
    context: string,
  ): void {
    if (!isValidEvent(metadata.event)) {
      throw new TypeError('Application log event must be a stable event name.');
    }

    if (typeof message !== 'string' || message.trim().length === 0) {
      throw new TypeError(
        'Application log message must be a non-empty string.',
      );
    }

    const fields = sanitizeLogMetadata(metadata);
    const record: Record<string, unknown> = {
      ...fields,
      context: sanitizeContext(context),
      event: metadata.event,
    };

    switch (level) {
      case 'fatal':
        this.logger.fatal(record, message);
        return;
      case 'error':
        this.logger.error(record, message);
        return;
      case 'warn':
        this.logger.warn(record, message);
        return;
      case 'info':
        this.logger.info(record, message);
        return;
      case 'debug':
        this.logger.debug(record, message);
        return;
      case 'trace':
        this.logger.trace(record, message);
    }
  }
}

function getCompletionLevel(
  completion: RequestCompletion,
): ApplicationLogLevel {
  if (completion.outcome === 'aborted') {
    return 'warn';
  }
  if (completion.statusCode >= 500) {
    return 'error';
  }
  if (completion.statusCode >= 400 || completion.slow) {
    return 'warn';
  }
  return 'info';
}

function isValidEvent(value: string): boolean {
  return (
    value.length <= 120 && /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/u.test(value)
  );
}

function sanitizeContext(value: string): string {
  const sanitized = sanitizeLogValue(value);
  const safe = typeof sanitized === 'string' ? sanitized.slice(0, 128) : '';
  return safe.length === 0 ? 'Application' : safe;
}
