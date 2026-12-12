import { applyDecorators, type Type } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiQuery,
  ApiResponse,
  getSchemaPath,
  type SchemaObject,
} from '@nestjs/swagger';
import { PAGINATION_DEFAULTS } from '../../constants/pagination.constant.js';
import { SUCCESS_MESSAGES } from '../../constants/success-messages.constant.js';
import { PaginationQueryDto } from '../../dto/pagination-query.dto.js';
import { FieldValidationErrorDto } from '../../dto/openapi/field-validation-error.dto.js';
import { LocalizedMessageDto } from '../../dto/openapi/localized-message.dto.js';
import { PaginationMetaDto } from '../../dto/openapi/pagination-meta.dto.js';
import { PaginatedResponseMetaDto } from '../../dto/openapi/response-meta.dto.js';
import { type OpenApiResponseModel } from './api-success-response.decorator.js';

export interface ApiPaginatedResponseOptions {
  additionalModels?: readonly Type<unknown>[];
  description?: string;
}

export function ApiPaginationQuery(): MethodDecorator & ClassDecorator {
  const defaults = new PaginationQueryDto();
  return applyDecorators(
    ApiQuery({
      name: 'page',
      required: false,
      type: Number,
      minimum: 1,
      maximum: PAGINATION_DEFAULTS.MAX_PAGE,
      default: defaults.page,
      description: 'One-based page number.',
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      type: Number,
      minimum: 1,
      maximum: PAGINATION_DEFAULTS.MAX_LIMIT,
      default: defaults.limit,
      description: 'Number of items per page.',
    }),
  );
}

export function ApiPaginatedResponse(
  model: OpenApiResponseModel,
  options: ApiPaginatedResponseOptions = {},
): MethodDecorator & ClassDecorator {
  const modelClasses = [
    ...(typeof model === 'function' ? [model] : []),
    ...(options.additionalModels ?? []),
  ];
  const itemSchema =
    typeof model === 'function' ? { $ref: getSchemaPath(model) } : model;
  const dataSchema: SchemaObject = { type: 'array', items: itemSchema };

  return applyDecorators(
    ApiPaginationQuery(),
    ApiExtraModels(
      LocalizedMessageDto,
      PaginatedResponseMetaDto,
      PaginationMetaDto,
      FieldValidationErrorDto,
      ...modelClasses,
    ),
    ApiResponse({
      status: 200,
      description:
        options.description ?? 'A page of results; an empty page has an empty data array.',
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
          statusCode: { type: 'integer', example: 200 },
          message: {
            allOf: [{ $ref: getSchemaPath(LocalizedMessageDto) }],
            example: SUCCESS_MESSAGES.RETRIEVED,
          },
          data: dataSchema,
          meta: { $ref: getSchemaPath(PaginatedResponseMetaDto) },
        },
      },
    }),
  );
}
