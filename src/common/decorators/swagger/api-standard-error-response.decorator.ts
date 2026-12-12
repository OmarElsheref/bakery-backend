import { applyDecorators } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { ERROR_CODES } from '../../constants/error-codes.constant.js';
import { ERROR_MESSAGES } from '../../constants/error-messages.constant.js';
import { ErrorResponseDto } from '../../dto/openapi/error-response.dto.js';
import { FieldValidationErrorDto } from '../../dto/openapi/field-validation-error.dto.js';
import { LocalizedMessageDto } from '../../dto/openapi/localized-message.dto.js';
import { BaseResponseMetaDto } from '../../dto/openapi/response-meta.dto.js';

export type ApiStandardErrorStatus =
  | 400
  | 401
  | 403
  | 404
  | 409
  | 413
  | 415
  | 422
  | 429
  | 500
  | 503;

export interface ApiStandardErrorResponseOptions {
  description?: string;
}

const ERROR_CODES_BY_STATUS: Record<ApiStandardErrorStatus, readonly string[]> = {
  400: [ERROR_CODES.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR],
  401: [ERROR_CODES.UNAUTHORIZED],
  403: [ERROR_CODES.FORBIDDEN],
  404: [ERROR_CODES.NOT_FOUND],
  409: [ERROR_CODES.CONFLICT],
  413: [ERROR_CODES.PAYLOAD_TOO_LARGE],
  415: [ERROR_CODES.UNSUPPORTED_MEDIA_TYPE],
  422: [ERROR_CODES.UNPROCESSABLE_ENTITY],
  429: [ERROR_CODES.TOO_MANY_REQUESTS],
  500: [ERROR_CODES.INTERNAL_SERVER_ERROR],
  503: [ERROR_CODES.SERVICE_UNAVAILABLE],
};

export function ApiStandardErrorResponse(
  statusCode: ApiStandardErrorStatus,
  options: ApiStandardErrorResponseOptions = {},
): MethodDecorator & ClassDecorator {
  const errorCodes = ERROR_CODES_BY_STATUS[statusCode];
  const exampleErrorCode = errorCodes[0];
  const headers: Record<string, { description: string; schema: { type: 'string'; format?: string } }> = {
    'X-Request-ID': {
      description: 'Server-generated request correlation identifier.',
      schema: { type: 'string', format: 'uuid' },
    },
  };
  if (statusCode === 429) {
    headers['Retry-After'] = {
      description: 'Seconds until another request may be attempted.',
      schema: { type: 'string' },
    };
  }

  return applyDecorators(
    ApiExtraModels(
      ErrorResponseDto,
      FieldValidationErrorDto,
      LocalizedMessageDto,
      BaseResponseMetaDto,
    ),
    ApiResponse({
      status: statusCode,
      description:
        options.description ??
        ERROR_MESSAGES[exampleErrorCode as keyof typeof ERROR_MESSAGES].en,
      headers,
      schema: {
        type: 'object',
        required: [
          'success',
          'statusCode',
          'errorCode',
          'message',
          'errors',
          'meta',
        ],
        properties: {
          success: { type: 'boolean', enum: [false], example: false },
          statusCode: { type: 'integer', enum: [statusCode], example: statusCode },
          errorCode: {
            type: 'string',
            enum: [...errorCodes],
            example: exampleErrorCode,
          },
          message: {
            allOf: [{ $ref: getSchemaPath(LocalizedMessageDto) }],
            example:
              ERROR_MESSAGES[exampleErrorCode as keyof typeof ERROR_MESSAGES],
          },
          errors: { type: 'array', items: { $ref: getSchemaPath(FieldValidationErrorDto) }, example: [] },
          meta: { $ref: getSchemaPath(BaseResponseMetaDto) },
        },
      },
    }),
  );
}

export function ApiCommonErrors(
  statusCodes: readonly ApiStandardErrorStatus[] = [400, 500],
): MethodDecorator & ClassDecorator {
  const unique = [...new Set(statusCodes)];
  return applyDecorators(
    ...unique.map((statusCode) => ApiStandardErrorResponse(statusCode)),
  );
}
