import { type Provider } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { GlobalExceptionFilter } from './filters/global-exception.filter.js';
import { GlobalResponseInterceptor } from './interceptors/response.interceptor.js';
import { RequestContextMiddleware } from './middleware/request-context.middleware.js';
import { GlobalValidationPipe } from './pipes/validation.pipe.js';

export const GLOBAL_HTTP_PROVIDERS: Provider[] = [
  RequestContextMiddleware,
  {
    provide: APP_PIPE,
    useClass: GlobalValidationPipe,
  },
  {
    provide: APP_FILTER,
    useClass: GlobalExceptionFilter,
  },
  {
    provide: APP_INTERCEPTOR,
    useClass: GlobalResponseInterceptor,
  },
];
