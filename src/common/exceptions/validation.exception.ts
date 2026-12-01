import { BadRequestException } from '@nestjs/common';
import { ERROR_CODES } from '../constants/error-codes.constant.js';
import { ERROR_MESSAGES } from '../constants/error-messages.constant.js';
import type { FieldValidationError } from '../interfaces/error-response.interface.js';
import { copyFieldValidationErrors } from '../utils/validation-error.util.js';

export class ValidationException extends BadRequestException {
  readonly errorCode = ERROR_CODES.VALIDATION_ERROR;
  readonly localizedMessage = ERROR_MESSAGES[ERROR_CODES.VALIDATION_ERROR];
  readonly errors: FieldValidationError[];

  constructor(errors: readonly FieldValidationError[]) {
    super({
      errorCode: ERROR_CODES.VALIDATION_ERROR,
      message: ERROR_MESSAGES[ERROR_CODES.VALIDATION_ERROR],
    });
    this.errors = copyFieldValidationErrors(errors);
  }
}
