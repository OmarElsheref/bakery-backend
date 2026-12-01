import { ValidationPipe } from '@nestjs/common';
import { ValidationException } from '../exceptions/validation.exception.js';
import { formatValidationErrors } from '../utils/validation-error.util.js';

export class GlobalValidationPipe extends ValidationPipe {
  constructor() {
    super({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      forbidUnknownValues: true,
      stopAtFirstError: false,
      transformOptions: {
        enableImplicitConversion: false,
      },
      validationError: {
        target: false,
        value: false,
      },
      exceptionFactory: (errors) =>
        new ValidationException(formatValidationErrors(errors)),
    });
  }
}
