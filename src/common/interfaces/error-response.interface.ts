import type { LocalizedMessage } from './localized-message.interface.js';
import type { BaseResponseMeta } from './response-meta.interface.js';

export interface FieldValidationError {
  field: string;
  code: string;
  message: LocalizedMessage;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  errorCode: string;
  message: LocalizedMessage;
  errors: FieldValidationError[];
  meta: BaseResponseMeta;
}
