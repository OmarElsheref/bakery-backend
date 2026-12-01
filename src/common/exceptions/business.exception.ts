import { HttpException } from '@nestjs/common';
import {
  assertLocalizedMessage,
  cloneLocalizedMessage,
} from '../utils/localized-message.util.js';
import { copyFieldValidationErrors } from '../utils/validation-error.util.js';
import type { FieldValidationError } from '../interfaces/error-response.interface.js';
import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';

export interface BusinessExceptionOptions {
  errorCode: string;
  message: LocalizedMessage;
  statusCode: number;
  errors?: readonly FieldValidationError[];
}

export class BusinessException extends HttpException {
  readonly errorCode: string;
  readonly localizedMessage: LocalizedMessage;
  readonly errors: FieldValidationError[];

  constructor(options: BusinessExceptionOptions) {
    validateBusinessExceptionOptions(options);
    const message = cloneLocalizedMessage(options.message);
    const errors = copyFieldValidationErrors(options.errors ?? []);

    super({ errorCode: options.errorCode, message }, options.statusCode);
    this.errorCode = options.errorCode;
    this.localizedMessage = message;
    this.errors = errors;
  }
}

function validateBusinessExceptionOptions(
  options: BusinessExceptionOptions,
): void {
  if (
    typeof options.errorCode !== 'string' ||
    !/^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/u.test(options.errorCode) ||
    options.errorCode.length > 96
  ) {
    throw new TypeError(
      'Business exception errorCode must be uppercase snake case.',
    );
  }

  assertLocalizedMessage(options.message);

  if (
    !Number.isInteger(options.statusCode) ||
    options.statusCode < 400 ||
    options.statusCode > 599
  ) {
    throw new RangeError(
      'Business exception statusCode must be an HTTP error status from 400 to 599.',
    );
  }

  if (options.errors !== undefined && !Array.isArray(options.errors)) {
    throw new TypeError('Business exception errors must be an array.');
  }
}
