import { Global, Module } from '@nestjs/common';
import { ApplicationLifecycleService, PROCESS_TERMINATOR } from './lifecycle.service.js';
import { RequestDrainService } from './request-drain.service.js';

@Global()
@Module({
  providers: [
    ApplicationLifecycleService,
    RequestDrainService,
    {
      provide: PROCESS_TERMINATOR,
      useValue: (exitCode: number): never => process.exit(exitCode),
    },
  ],
  exports: [ApplicationLifecycleService, RequestDrainService],
})
export class LifecycleInfrastructureModule {}

