import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host.js';
import { ExpressAdapter } from '@nestjs/platform-express';
import { ERROR_CODES } from '../constants/error-codes.constant.js';
import { ERROR_MESSAGES } from '../constants/error-messages.constant.js';
import { BusinessException } from '../exceptions/business.exception.js';
import { ValidationException } from '../exceptions/validation.exception.js';
import { GlobalExceptionFilter } from './global-exception.filter.js';

function buildFilter(
  requestUrl = '/api/v1/products?access_token=top-secret',
  headersSent = false,
) {
  const adapter = new ExpressAdapter();
  const adapterHost = new HttpAdapterHost();
  adapterHost.httpAdapter = adapter;
  const reply = vi.spyOn(adapter, 'reply').mockImplementation(() => undefined);
  const end = vi.spyOn(adapter, 'end').mockImplementation(() => undefined);
  vi.spyOn(adapter, 'isHeadersSent').mockReturnValue(headersSent);

  const executionHost = new ExecutionContextHost([
    {
      url: requestUrl,
      requestId: '123e4567-e89b-42d3-a456-426614174000',
    },
    { headersSent },
  ]);
  executionHost.setType('http');

  return {
    filter: new GlobalExceptionFilter(adapterHost),
    executionHost,
    reply,
    end,
  };
}

describe('GlobalExceptionFilter', () => {
  it('standardizes validation exceptions and preserves bilingual field errors', () => {
    const { filter, executionHost, reply } = buildFilter();
    const exception = new ValidationException([
      {
        field: 'name',
        code: 'isNotEmpty',
        message: { en: 'Name is required', ar: 'الاسم مطلوب' },
      },
    ]);

    filter.catch(exception, executionHost);

    const response = reply.mock.calls[0]?.[1];
    expect(response).toMatchObject({
      success: false,
      statusCode: 400,
      errorCode: ERROR_CODES.VALIDATION_ERROR,
      message: ERROR_MESSAGES.VALIDATION_ERROR,
      errors: [
        {
          field: 'name',
          code: 'isNotEmpty',
          message: { en: 'Name is required', ar: 'الاسم مطلوب' },
        },
      ],
      meta: {
        path: '/api/v1/products',
        requestId: '123e4567-e89b-42d3-a456-426614174000',
      },
    });
  });

  it('preserves explicitly trusted business messages and errors', () => {
    const { filter, executionHost, reply } = buildFilter('/business');
    const exception = new BusinessException({
      errorCode: 'INSUFFICIENT_STOCK',
      statusCode: HttpStatus.CONFLICT,
      message: { en: 'Not enough stock', ar: 'المخزون غير كافٍ' },
    });

    filter.catch(exception, executionHost);

    expect(reply.mock.calls[0]?.[2]).toBe(HttpStatus.CONFLICT);
    expect(reply.mock.calls[0]?.[1]).toMatchObject({
      errorCode: 'INSUFFICIENT_STOCK',
      message: { en: 'Not enough stock', ar: 'المخزون غير كافٍ' },
      errors: [],
    });
  });

  it.each([
    [
      new BadRequestException('body password=secret'),
      400,
      ERROR_CODES.BAD_REQUEST,
    ],
    [
      new UnauthorizedException({ message: ['access_token=secret'] }),
      401,
      ERROR_CODES.UNAUTHORIZED,
    ],
    [
      new ForbiddenException({ message: 'private authorization details' }),
      403,
      ERROR_CODES.FORBIDDEN,
    ],
    [
      new NotFoundException('internal database table name'),
      404,
      ERROR_CODES.NOT_FOUND,
    ],
    [
      new ConflictException({ message: ['private conflict detail'] }),
      409,
      ERROR_CODES.CONFLICT,
    ],
    [
      new HttpException('private payload', HttpStatus.PAYLOAD_TOO_LARGE),
      413,
      ERROR_CODES.PAYLOAD_TOO_LARGE,
    ],
    [
      new HttpException(
        'private media type',
        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      ),
      415,
      ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
    ],
    [
      new UnprocessableEntityException('raw input is private'),
      422,
      ERROR_CODES.UNPROCESSABLE_ENTITY,
    ],
    [
      new HttpException('private rate limit', HttpStatus.TOO_MANY_REQUESTS),
      429,
      ERROR_CODES.TOO_MANY_REQUESTS,
    ],
    [
      new HttpException(
        'private implementation detail',
        HttpStatus.NOT_IMPLEMENTED,
      ),
      501,
      ERROR_CODES.NOT_IMPLEMENTED,
    ],
    [
      new HttpException('private upstream detail', HttpStatus.BAD_GATEWAY),
      502,
      ERROR_CODES.BAD_GATEWAY,
    ],
    [
      new ServiceUnavailableException('internal host:port'),
      503,
      ERROR_CODES.SERVICE_UNAVAILABLE,
    ],
    [
      new HttpException('private gateway detail', HttpStatus.GATEWAY_TIMEOUT),
      504,
      ERROR_CODES.GATEWAY_TIMEOUT,
    ],
    [
      new HttpException({ en: 'trusted?', ar: 'موثوق؟' }, 418),
      418,
      ERROR_CODES.HTTP_ERROR,
    ],
  ])(
    'maps native HTTP exceptions safely',
    (exception, statusCode, errorCode) => {
      const { filter, executionHost, reply } = buildFilter(
        '/native?token=private',
      );

      filter.catch(exception, executionHost);

      const body = reply.mock.calls[0]?.[1];
      expect(reply.mock.calls[0]?.[2]).toBe(statusCode);
      expect(body).toMatchObject({
        success: false,
        statusCode,
        errorCode,
        message: ERROR_MESSAGES[errorCode],
        errors: [],
        meta: {
          path: '/native',
          requestId: '123e4567-e89b-42d3-a456-426614174000',
        },
      });
      expect(JSON.stringify(body)).not.toContain('private');
      expect(JSON.stringify(body)).not.toContain('trusted?');
    },
  );

  it.each([
    new Error('password=password-secret'),
    { message: 'refresh_token=secret', stack: '/internal/server/path' },
    'api_key=secret',
    null,
    undefined,
  ])(
    'returns a generic bilingual response for unknown exceptions',
    (exception) => {
      const { filter, executionHost, reply } = buildFilter('/unexpected');

      filter.catch(exception, executionHost);

      const body = reply.mock.calls[0]?.[1];
      expect(reply.mock.calls[0]?.[2]).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
      expect(body).toMatchObject({
        statusCode: 500,
        errorCode: ERROR_CODES.INTERNAL_SERVER_ERROR,
        message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
        errors: [],
        meta: {
          path: '/unexpected',
          requestId: '123e4567-e89b-42d3-a456-426614174000',
        },
      });
      expect(JSON.stringify(body)).not.toMatch(
        /password-secret|refresh_token|api_key|internal\/server/u,
      );
    },
  );

  it('emits a valid UTC timestamp and removes the query string from the path', () => {
    const { filter, executionHost, reply } = buildFilter(
      '/api/items?email=user@example.com',
    );

    filter.catch(new NotFoundException(), executionHost);

    const body = reply.mock.calls[0]?.[1];
    expect(body.meta.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/u);
    expect(body.meta.path).toBe('/api/items');
    expect(JSON.stringify(body)).not.toContain('email=user@example.com');
  });

  it('does not send a second reply after response headers are sent', () => {
    const { filter, executionHost, end, reply } = buildFilter(
      '/already-sent',
      true,
    );

    filter.catch(new Error('secret'), executionHost);

    expect(end).toHaveBeenCalledOnce();
    expect(reply).not.toHaveBeenCalled();
  });

  it('rethrows exceptions when used outside an HTTP execution context', () => {
    const { filter, executionHost } = buildFilter();
    const exception = new Error('rpc failure');
    executionHost.setType('rpc');

    expect(() => filter.catch(exception, executionHost)).toThrow(exception);
  });
});
