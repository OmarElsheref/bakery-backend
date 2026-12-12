import { Module, type DynamicModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { securityConfig } from '../../config/security.config.js';
import { getTrustedClientTracker, SecurityThrottlerGuard } from './security-throttler.guard.js';

@Module({})
export class SecurityInfrastructureModule {
  static register(): DynamicModule {
    return createSecurityModule();
  }
}

function createSecurityModule() {
  return {
    module: SecurityInfrastructureModule,
    imports: [
      ThrottlerModule.forRootAsync({
        imports: [ConfigModule],
        inject: [securityConfig.KEY],
        useFactory: (security: ConfigType<typeof securityConfig>) => ({
          throttlers: [
            {
              name: 'short',
              ttl: security.rateLimit.short.ttlMs,
              limit: security.rateLimit.short.limit,
            },
            {
              name: 'medium',
              ttl: security.rateLimit.medium.ttlMs,
              limit: security.rateLimit.medium.limit,
            },
            {
              name: 'long',
              ttl: security.rateLimit.long.ttlMs,
              limit: security.rateLimit.long.limit,
            },
          ],
          getTracker: (request: Record<string, unknown>) =>
            getTrustedClientTracker(request),
          ipv6SubnetPrefix: 64,
          setHeaders: false,
        }),
      }),
    ],
    providers: [
      SecurityThrottlerGuard,
      {
        provide: APP_GUARD,
        useExisting: SecurityThrottlerGuard,
      },
    ],
    exports: [SecurityThrottlerGuard],
  };
}
