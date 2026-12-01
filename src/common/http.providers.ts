import { type Provider } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { GlobalExceptionFilter } from './filters/global-exception.filter.js';
import { GlobalValidationPipe } from './pipes/validation.pipe.js';

export const GLOBAL_HTTP_PROVIDERS: Provider[] = [
  {
    provide: APP_PIPE,
    useClass: GlobalValidationPipe,
  },
  {
    provide: APP_FILTER,
    useClass: GlobalExceptionFilter,
  },
];
