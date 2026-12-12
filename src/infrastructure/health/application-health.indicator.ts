import { Inject, Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';
import { type ConfigType } from '@nestjs/config';
import { healthConfig } from '../../config/health.config.js';
import { ApplicationLifecycleService } from '../lifecycle/lifecycle.service.js';

@Injectable()
export class ApplicationHealthIndicator {
  constructor(
    private readonly healthIndicator: HealthIndicatorService,
    private readonly lifecycle: ApplicationLifecycleService,
    @Inject(healthConfig.KEY)
    private readonly config: ConfigType<typeof healthConfig>,
  ) {}

  checkApplication(): ReturnType<
    ReturnType<HealthIndicatorService['check']>['attempt']
  > {
    return this.healthIndicator
      .check('application')
      .attempt(() => {
        if (!this.lifecycle.isReady) {
          throw new Error('Application lifecycle is not ready.');
        }
        return true;
      })
      .withTimeout(this.config.timeoutMs)
      .withSuccessData({ ready: true });
  }
}

