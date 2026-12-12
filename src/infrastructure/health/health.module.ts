import { Module, type DynamicModule } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import type { RequiredHealthProbe } from '../../common/interfaces/health-check.interface.js';
import { REQUIRED_HEALTH_PROBES } from '../../common/interfaces/health-check.interface.js';
import { HealthController } from './health.controller.js';
import { ApplicationHealthIndicator } from './application-health.indicator.js';
import { HealthService } from './health.service.js';

@Module({})
export class HealthInfrastructureModule {
  static register(
    requiredProbes: readonly RequiredHealthProbe[] = [],
  ): DynamicModule {
    return {
      module: HealthInfrastructureModule,
      imports: [TerminusModule.forRoot({ logger: false })],
      controllers: [HealthController],
      providers: [
        ApplicationHealthIndicator,
        HealthService,
        {
          provide: REQUIRED_HEALTH_PROBES,
          useValue: requiredProbes,
        },
      ],
      exports: [HealthService],
    };
  }
}

