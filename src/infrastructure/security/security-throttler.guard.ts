import { Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  ThrottlerGuard,
  getOptionsToken,
  getStorageToken,
  type ThrottlerLimitDetail,
  type ThrottlerModuleOptions,
  type ThrottlerStorage,
} from '@nestjs/throttler';
import type { ExecutionContext } from '@nestjs/common';
import { type ConfigType } from '@nestjs/config';
import { isIP } from 'node:net';
import { normalizeIp } from '@nestjs/throttler';
import { ApplicationLoggerService } from '../logging/application-logger.service.js';
import { securityConfig } from '../../config/security.config.js';

@Injectable()
export class SecurityThrottlerGuard extends ThrottlerGuard {
  constructor(
    @Inject(getOptionsToken()) options: ThrottlerModuleOptions,
    @Inject(getStorageToken()) storage: ThrottlerStorage,
    reflector: Reflector,
    @Inject(securityConfig.KEY)
    private readonly security: ConfigType<typeof securityConfig>,
    private readonly applicationLogger: ApplicationLoggerService,
  ) {
    super(options, storage, reflector);
  }

  override canActivate(context: ExecutionContext): Promise<boolean> {
    if (!this.security.rateLimit.enabled) {
      return Promise.resolve(true);
    }
    return super.canActivate(context);
  }

  protected override async throwThrottlingException(
    context: ExecutionContext,
    detail: ThrottlerLimitDetail,
  ): Promise<void> {
    const remainingMs = detail.timeToBlockExpire;
    if (Number.isFinite(remainingMs) && remainingMs > 0) {
      const retryAfterSeconds = Math.max(1, Math.ceil(remainingMs / 1_000));
      const response = context.switchToHttp().getResponse<{
        setHeader?: (name: string, value: string) => unknown;
        header?: (name: string, value: string) => unknown;
      }>();
      if (typeof response.setHeader === 'function') {
        response.setHeader('Retry-After', String(retryAfterSeconds));
      } else if (typeof response.header === 'function') {
        response.header('Retry-After', String(retryAfterSeconds));
      }
    }

    this.applicationLogger.warn(
      { event: 'security.rate_limit.exceeded' },
      'Request rate limit exceeded',
      SecurityThrottlerGuard.name,
    );

    await super.throwThrottlingException(context, detail);
  }
}

export function getTrustedClientTracker(
  request: Record<string, unknown>,
): string {
  const ip = request.ip;
  if (typeof ip !== 'string' || isIP(ip) === 0) {
    return 'unresolved-client';
  }
  return normalizeIp(ip, 64);
}

