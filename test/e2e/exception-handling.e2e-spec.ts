import {
  Body,
  Controller,
  Get,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDefined,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Min,
  ValidateNested,
} from 'class-validator';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  ToFiniteNumber,
  ToStrictBoolean,
} from '../../src/common/decorators/safe-transform.decorator.js';
import { Environment } from '../../src/common/enums/environment.enum.js';
import { BusinessException } from '../../src/common/exceptions/business.exception.js';
import { GLOBAL_HTTP_PROVIDERS } from '../../src/common/http.providers.js';
import {
  installRequestContextMiddleware,
  RequestContextModule,
} from '../../src/common/request-context.module.js';
import { SUCCESS_MESSAGES } from '../../src/common/constants/success-messages.constant.js';
import { localizedValidationContext } from '../../src/common/utils/localized-message.util.js';
import { createAppConfiguration } from '../../src/config/app.config.js';
import { configureApi } from '../../src/config/configure-api.js';
import { validateEnvironment } from '../../src/config/env.validation.js';

enum TestProductState {
  Draft = 'draft',
  Published = 'published',
}

class TestAddressDto {
  @IsString()
  @IsNotEmpty()
  city!: string;
}

class TestLineDto {
  @ToFiniteNumber()
  @IsInt()
  @Min(1)
  quantity!: number;
}

class TestPayloadDto {
  @IsString()
  @IsNotEmpty({
    context: localizedValidationContext({
      localizedMessage: {
        en: 'Product name is required',
        ar: 'اسم المنتج مطلوب',
      },
    }),
  })
  @Matches(/\S/u)
  name!: string;

  @ToFiniteNumber()
  @IsInt()
  @Min(0)
  quantity!: number;

  @ToStrictBoolean()
  @IsBoolean()
  featured!: boolean;

  @IsEnum(TestProductState)
  state!: TestProductState;

  @IsOptional()
  @IsString()
  note?: string | null;

  @IsDefined()
  @ValidateNested()
  @Type(() => TestAddressDto)
  address!: TestAddressDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TestLineDto)
  lines!: TestLineDto[];
}

class TestQueryDto {
  @ToFiniteNumber()
  @IsInt()
  @Min(0)
  page!: number;
}

class TestRouteParamsDto {
  @IsString()
  @Matches(/^[a-f\d-]{36}$/iu)
  id!: string;
}

let validBodyCalls = 0;

@Controller('validation-test')
class ValidationTestController {
  @Post('body')
  create(@Body() body: TestPayloadDto): object {
    validBodyCalls += 1;
    return {
      name: body.name,
      quantity: body.quantity,
      featured: body.featured,
      state: body.state,
      note: body.note,
      city: body.address.city,
      lineQuantity: body.lines[0]?.quantity,
    };
  }

  @Get('query')
  query(@Query() query: TestQueryDto): object {
    return { page: query.page };
  }

  @Get('params/:id')
  params(@Param() params: TestRouteParamsDto): object {
    return { id: params.id };
  }

  @Get('business-error')
  businessError(): never {
    throw new BusinessException({
      errorCode: 'INSUFFICIENT_STOCK',
      statusCode: HttpStatus.CONFLICT,
      message: {
        en: 'The requested quantity exceeds the available stock',
        ar: 'الكمية المطلوبة تتجاوز المخزون المتاح',
      },
    });
  }

  @Get('native-http-error')
  nativeHttpError(): never {
    throw new NotFoundException('Internal resource details');
  }

  @Get('unknown-error')
  unknownError(): never {
    throw new Error('password=internal-password; token=private-token');
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function expectNonEmptyText(value: unknown): void {
  if (typeof value !== 'string') {
    throw new Error('Expected a non-empty localized string.');
  }
  expect(value.trim().length).toBeGreaterThan(0);
}

function expectBilingualError(response: {
  status: number;
  body: unknown;
}): Record<string, unknown> {
  expect(response.status).toBeGreaterThanOrEqual(400);
  expect(isRecord(response.body)).toBe(true);
  if (!isRecord(response.body)) {
    throw new Error('Expected an error response object.');
  }

  const body = response.body;
  expect(body.success).toBe(false);
  expect(body.statusCode).toBe(response.status);
  expect(isRecord(body.message)).toBe(true);
  if (!isRecord(body.message)) {
    throw new Error('Expected a localized message object.');
  }
  expectNonEmptyText(body.message.en);
  expectNonEmptyText(body.message.ar);
  if (!Array.isArray(body.errors)) {
    throw new Error('Expected a field error array.');
  }

  for (const error of body.errors) {
    expect(isRecord(error)).toBe(true);
    if (isRecord(error)) {
      expect(isRecord(error.message)).toBe(true);
      if (isRecord(error.message)) {
        expectNonEmptyText(error.message.en);
        expectNonEmptyText(error.message.ar);
      }
    }
  }

  expect(isRecord(body.meta)).toBe(true);
  if (isRecord(body.meta)) {
    expect(typeof body.meta.requestId).toBe('string');
  }
  return body;
}

describe('Global validation and bilingual exception handling (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({
      controllers: [ValidationTestController],
      providers: GLOBAL_HTTP_PROVIDERS,
      imports: [RequestContextModule],
    }).compile();

    app = testingModule.createNestApplication();
    const configuration = createAppConfiguration(
      validateEnvironment({
        NODE_ENV: Environment.Test,
        APP_NAME: 'Exception Test',
        APP_HOST: '127.0.0.1',
        APP_PORT: '3000',
        API_PREFIX: 'api',
        API_VERSION: '1',
      }),
    );
    configureApi(app, configuration);
    installRequestContextMiddleware(app);
    await app.init();
  });

  beforeEach(() => {
    validBodyCalls = 0;
  });

  afterAll(async () => {
    await app?.close();
  });

  const validPayload = {
    name: 'Chocolate cake',
    quantity: '0',
    featured: 'false',
    state: TestProductState.Draft,
    address: { city: 'Cairo' },
    lines: [{ quantity: '2' }],
  };

  it('transforms a valid DTO and reaches the controller', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/validation-test/body')
      .send(validPayload)
      .expect(201);

    expect(validBodyCalls).toBe(1);
    expect(response.body).toMatchObject({
      success: true,
      statusCode: 201,
      message: SUCCESS_MESSAGES.DEFAULT,
      data: {
        name: 'Chocolate cake',
        quantity: 0,
        featured: false,
        state: 'draft',
        city: 'Cairo',
        lineQuantity: 2,
      },
      meta: { path: '/api/v1/validation-test/body' },
    });
  });

  it('rejects missing and whitespace-only required fields before controller execution', async () => {
    const missing: Record<string, unknown> = { ...validPayload };
    delete missing.name;

    const missingResponse = await request(app.getHttpServer())
      .post('/api/v1/validation-test/body')
      .send(missing)
      .expect(400);
    const missingBody = expectBilingualError(missingResponse);
    expect(missingBody.errorCode).toBe('VALIDATION_ERROR');
    expect(missingBody.errors).toContainEqual(
      expect.objectContaining({
        field: 'name',
        code: 'isNotEmpty',
        message: { en: 'Product name is required', ar: 'اسم المنتج مطلوب' },
      }),
    );

    const emptyResponse = await request(app.getHttpServer())
      .post('/api/v1/validation-test/body')
      .send({ ...validPayload, name: '   ' })
      .expect(400);
    expectBilingualError(emptyResponse);
    expect(validBodyCalls).toBe(0);
  });

  it('rejects unexpected properties and never returns their values', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/validation-test/body')
      .send({ ...validPayload, accessToken: 'secret-token' })
      .expect(400);
    const body = expectBilingualError(response);

    expect(body.errors).toContainEqual(
      expect.objectContaining({
        field: 'accessToken',
        code: 'whitelistValidation',
      }),
    );
    expect(JSON.stringify(body)).not.toContain('secret-token');
    expect(validBodyCalls).toBe(0);
  });

  it('formats nested validation errors with array indexes', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/validation-test/body')
      .send({ ...validPayload, lines: [{ quantity: '0' }] })
      .expect(400);
    const body = expectBilingualError(response);

    expect(body.errors).toContainEqual(
      expect.objectContaining({ field: 'lines[0].quantity', code: 'min' }),
    );
    expect(validBodyCalls).toBe(0);
  });

  it('validates query and route parameter DTOs with explicit conversion', async () => {
    const queryResponse = await request(app.getHttpServer())
      .get('/api/v1/validation-test/query?page=0')
      .expect(200);
    expect(queryResponse.body.data).toEqual({ page: 0 });
    expect(queryResponse.body.statusCode).toBe(200);

    const queryError = await request(app.getHttpServer())
      .get('/api/v1/validation-test/query?page=not-a-number')
      .expect(400);
    expectBilingualError(queryError);

    const paramsResponse = await request(app.getHttpServer())
      .get(
        '/api/v1/validation-test/params/123e4567-e89b-12d3-a456-426614174000',
      )
      .expect(200);
    expect(paramsResponse.body.data).toEqual({
      id: '123e4567-e89b-12d3-a456-426614174000',
    });

    const paramError = await request(app.getHttpServer())
      .get('/api/v1/validation-test/params/not-a-uuid')
      .expect(400);
    expectBilingualError(paramError);
  });

  it('accepts optional null and valid false/zero values', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/validation-test/body')
      .send({ ...validPayload, note: null })
      .expect(201);

    expect(response.body.data).toMatchObject({
      quantity: 0,
      featured: false,
      note: null,
    });
  });

  it('rejects empty numeric strings and invalid boolean strings', async () => {
    const numberResponse = await request(app.getHttpServer())
      .post('/api/v1/validation-test/body')
      .send({ ...validPayload, quantity: '' })
      .expect(400);
    expectBilingualError(numberResponse);

    const booleanResponse = await request(app.getHttpServer())
      .post('/api/v1/validation-test/body')
      .send({ ...validPayload, featured: 'not-a-boolean' })
      .expect(400);
    expectBilingualError(booleanResponse);
  });

  it('preserves trusted BusinessException messages', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/validation-test/business-error')
      .expect(409);
    const body = expectBilingualError(response);

    expect(body.errorCode).toBe('INSUFFICIENT_STOCK');
    expect(body.message).toEqual({
      en: 'The requested quantity exceeds the available stock',
      ar: 'الكمية المطلوبة تتجاوز المخزون المتاح',
    });
  });

  it('maps native HTTP exceptions to safe bilingual dictionary messages', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/validation-test/native-http-error?access_token=secret')
      .expect(404);
    const body = expectBilingualError(response);

    expect(body.errorCode).toBe('NOT_FOUND');
    expect(body.message).toEqual({
      en: 'The requested resource was not found',
      ar: 'لم يتم العثور على المورد المطلوب',
    });
    expect(body.meta).toMatchObject({
      path: '/api/v1/validation-test/native-http-error',
    });
    expect(JSON.stringify(body)).not.toContain('secret');
    expect(JSON.stringify(body)).not.toContain('Internal resource details');
  });

  it('returns a generic bilingual response for unknown exceptions', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/validation-test/unknown-error')
      .expect(500);
    const body = expectBilingualError(response);

    expect(body.errorCode).toBe('INTERNAL_SERVER_ERROR');
    expect(body.message).toEqual({
      en: 'An unexpected error occurred',
      ar: 'حدث خطأ غير متوقع',
    });
    expect(JSON.stringify(body)).not.toMatch(/password|private-token/u);
  });

  it('standardizes unknown routes and malformed JSON safely', async () => {
    const routeResponse = await request(app.getHttpServer())
      .get('/api/v1/missing-route?token=secret')
      .expect(404);
    expect(expectBilingualError(routeResponse).errorCode).toBe('NOT_FOUND');
    expect(JSON.stringify(routeResponse.body)).not.toContain('secret');

    const malformedResponse = await request(app.getHttpServer())
      .post('/api/v1/validation-test/body')
      .set('Content-Type', 'application/json')
      .send('{"name":')
      .expect(400);
    const malformedBody = expectBilingualError(malformedResponse);
    if (!isRecord(malformedBody.meta)) {
      throw new Error('Expected validation response metadata.');
    }
    expect(malformedBody.meta.requestId).toBe(
      malformedResponse.headers['x-request-id'],
    );
  });

  it.each(['en', 'ar', undefined])(
    'returns both translations regardless of Accept-Language: %s',
    async (language) => {
      const testRequest = request(app.getHttpServer()).get(
        '/api/v1/validation-test/native-http-error',
      );
      if (language !== undefined) {
        testRequest.set('Accept-Language', language);
      }
      const response = await testRequest.expect(404);
      const body = expectBilingualError(response);
      expect(body.message).toEqual({
        en: 'The requested resource was not found',
        ar: 'لم يتم العثور على المورد المطلوب',
      });
    },
  );
});
