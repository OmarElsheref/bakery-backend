import { applyDecorators, type Type } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiResponse,
  getSchemaPath,
  type ReferenceObject,
  type SchemaObject,
} from '@nestjs/swagger';
import { SUCCESS_MESSAGES } from '../../constants/success-messages.constant.js';
import { LocalizedMessageDto } from '../../dto/openapi/localized-message.dto.js';
import { BaseResponseMetaDto, ResponseMetaDto } from '../../dto/openapi/response-meta.dto.js';
import { PaginationMetaDto } from '../../dto/openapi/pagination-meta.dto.js';
import { FieldValidationErrorDto } from '../../dto/openapi/field-validation-error.dto.js';

export type OpenApiResponseModel = Type<unknown> | SchemaObject;

export interface ApiSuccessResponseOptions {
  statusCode?: 200 | 201;
  isArray?: boolean;
  nullable?: boolean;
  additionalModels?: readonly Type<unknown>[];
  description?: string;
}

export function ApiSuccessResponse(
  model: OpenApiResponseModel,
  options: ApiSuccessResponseOptions = {},
): MethodDecorator & ClassDecorator {
  const statusCode = options.statusCode ?? 200;
  const dataSchema = createModelSchema(model, options.isArray, options.nullable);
  const modelClasses = collectModels(model, options.additionalModels);

  return applyDecorators(
    ApiExtraModels(
      LocalizedMessageDto,
      BaseResponseMetaDto,
      ResponseMetaDto,
      PaginationMetaDto,
      FieldValidationErrorDto,
      ...modelClasses,
    ),
    ApiResponse({
      status: statusCode,
      description: options.description ?? 'The request completed successfully.',
      headers: {
        'X-Request-ID': {
          description: 'Server-generated request correlation identifier.',
          schema: { type: 'string', format: 'uuid' },
        },
      },
      schema: {
        type: 'object',
        required: ['success', 'statusCode', 'message', 'data', 'meta'],
        properties: {
          success: { type: 'boolean', enum: [true], example: true },
          statusCode: { type: 'integer', example: statusCode },
          message: {
            allOf: [{ $ref: getSchemaPath(LocalizedMessageDto) }],
            example: SUCCESS_MESSAGES.DEFAULT,
          },
          data: dataSchema,
          meta: { $ref: getSchemaPath(ResponseMetaDto) },
        },
      },
    }),
  );
}

function createModelSchema(
  model: OpenApiResponseModel,
  isArray = false,
  nullable = false,
): SchemaObject {
  const itemSchema: SchemaObject | ReferenceObject =
    typeof model === 'function' ? { $ref: getSchemaPath(model) } : model;
  let dataSchema: SchemaObject;
  if (isArray) {
    dataSchema = { type: 'array', items: itemSchema };
  } else if (typeof model === 'function') {
    dataSchema = { allOf: [{ $ref: getSchemaPath(model) }] };
  } else {
    dataSchema = { ...model };
  }

  if (nullable) {
    dataSchema.nullable = true;
  }
  return dataSchema;
}

function collectModels(
  model: OpenApiResponseModel,
  additionalModels: readonly Type<unknown>[] = [],
): Type<unknown>[] {
  return [
    ...(typeof model === 'function' ? [model] : []),
    ...additionalModels,
  ];
}
