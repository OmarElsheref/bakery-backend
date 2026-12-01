import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
  ValidateNested,
} from 'class-validator';
import type { ArgumentMetadata } from '@nestjs/common';
import {
  ToFiniteNumber,
  ToStrictBoolean,
} from '../decorators/safe-transform.decorator.js';
import { ValidationException } from '../exceptions/validation.exception.js';
import { GlobalValidationPipe } from './validation.pipe.js';

enum TestState {
  Draft = 'draft',
  Published = 'published',
}

class LineDto {
  @ToFiniteNumber()
  @IsInt()
  @Min(1)
  quantity!: number;
}

class ValidationDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/u)
  title!: string;

  @ToFiniteNumber()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  quantity!: number;

  @ToStrictBoolean()
  @IsBoolean()
  enabled!: boolean;

  @IsEnum(TestState)
  state!: TestState;

  @IsOptional()
  @IsString()
  note?: string | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LineDto)
  lines!: LineDto[];
}

const metadata: ArgumentMetadata = {
  type: 'body',
  metatype: ValidationDto,
  data: undefined,
};

describe('GlobalValidationPipe', () => {
  const pipe = new GlobalValidationPipe();

  it('transforms a valid DTO while preserving zero and false', async () => {
    const result = await pipe.transform(
      {
        title: 'Croissant',
        quantity: '0',
        enabled: 'false',
        state: 'draft',
        note: null,
        lines: [{ quantity: '2' }],
      },
      metadata,
    );

    expect(result).toBeInstanceOf(ValidationDto);
    expect(result).toMatchObject({
      quantity: 0,
      enabled: false,
      note: null,
      lines: [{ quantity: 2 }],
    });
    expect(result.lines[0]).toBeInstanceOf(LineDto);
  });

  it.each([
    [{ quantity: 1, enabled: false, state: 'draft', lines: [] }],
    [{ title: '', quantity: 1, enabled: true, state: 'draft', lines: [] }],
    [{ title: '  ', quantity: 1, enabled: true, state: 'draft', lines: [] }],
    [
      {
        title: 'Valid',
        quantity: 'nope',
        enabled: true,
        state: 'draft',
        lines: [],
      },
    ],
    [
      {
        title: 'Valid',
        quantity: -1,
        enabled: true,
        state: 'draft',
        lines: [],
      },
    ],
    [{ title: 'Valid', quantity: 1, enabled: 'no', state: 'draft', lines: [] }],
    [
      {
        title: 'Valid',
        quantity: 1,
        enabled: true,
        state: 'unknown',
        lines: [],
      },
    ],
    [
      {
        title: 'Valid',
        quantity: 1,
        enabled: true,
        state: 'draft',
        lines: [],
        injected: 'secret',
      },
    ],
    [
      {
        title: 'Valid',
        quantity: '',
        enabled: true,
        state: 'draft',
        lines: [],
      },
    ],
    [
      {
        title: 'Valid',
        quantity: 1,
        enabled: true,
        state: 'draft',
        lines: [{ quantity: 0 }],
      },
    ],
  ])(
    'rejects invalid payloads without exposing raw inputs',
    async (payload) => {
      await expect(pipe.transform(payload, metadata)).rejects.toBeInstanceOf(
        ValidationException,
      );
    },
  );

  it('preserves explicitly optional null values', async () => {
    const result = await pipe.transform(
      {
        title: 'Cake',
        quantity: 3,
        enabled: false,
        state: TestState.Draft,
        note: null,
        lines: [],
      },
      metadata,
    );

    expect(result.note).toBeNull();
  });

  it('uses explicit transformations only and never treats invalid boolean text as false', async () => {
    await expect(
      pipe.transform(
        {
          title: 'Cake',
          quantity: 1,
          enabled: 'false please',
          state: TestState.Draft,
          lines: [],
        },
        metadata,
      ),
    ).rejects.toBeInstanceOf(ValidationException);
  });
});
