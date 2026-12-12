import {
  Controller,
  Get,
  Header,
  Res,
  VERSION_NEUTRAL,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { HealthCheck } from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { HEALTH_CACHE_CONTROL, HEALTH_LIVE_PATH, HEALTH_PATH, HEALTH_READY_PATH } from '../../common/constants/health.constant.js';
import { SkipTransform } from '../../common/decorators/skip-transform.decorator.js';
import { HealthStatusDto } from './dto/health-status.dto.js';
import { HealthService } from './health.service.js';

const HEALTH_RESPONSE_HEADERS = {
  'X-Request-ID': {
    description: 'Server-generated request correlation identifier.',
    schema: { type: 'string', format: 'uuid' },
  },
  'Cache-Control': {
    description: 'Health responses are not cached.',
    schema: {
      type: 'string',
      example: 'no-cache, no-store, must-revalidate',
    },
  },
};

@ApiTags('Health')
@Controller({ path: HEALTH_PATH, version: VERSION_NEUTRAL })
@SkipThrottle()
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get(HEALTH_LIVE_PATH)
  @HealthCheck({ swaggerDocumentation: false })
  @Header('Cache-Control', HEALTH_CACHE_CONTROL)
  @SkipTransform()
  @ApiOperation({ summary: 'Check whether the application can respond' })
  @ApiOkResponse({
    description: 'The process can respond to an HTTP request.',
    type: HealthStatusDto,
    headers: HEALTH_RESPONSE_HEADERS,
  })
  live(): Promise<{ status: 'ok' }> {
    return this.health.checkLiveness();
  }

  @Get(HEALTH_READY_PATH)
  @HealthCheck({ swaggerDocumentation: false })
  @Header('Cache-Control', HEALTH_CACHE_CONTROL)
  @SkipTransform()
  @ApiOperation({ summary: 'Check whether the application is ready for traffic' })
  @ApiOkResponse({
    description: 'The application is ready.',
    type: HealthStatusDto,
    headers: HEALTH_RESPONSE_HEADERS,
  })
  @ApiServiceUnavailableResponse({
    description: 'The application is starting, shutting down, or a required check failed.',
    type: HealthStatusDto,
    headers: HEALTH_RESPONSE_HEADERS,
  })
  async ready(
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ status: 'ok' | 'error' }> {
    const result = await this.health.checkReadiness();
    response.status(result.status === 'ok' ? 200 : 503);
    return result;
  }
}

