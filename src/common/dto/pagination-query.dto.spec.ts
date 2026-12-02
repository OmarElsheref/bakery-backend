import { IsString } from 'class-validator';
import type { ArgumentMetadata } from '@nestjs/common';
import { GlobalValidationPipe } from '../pipes/validation.pipe.js';
import { ValidationException } from '../exceptions/validation.exception.js';
import { PaginationQueryDto } from './pagination-query.dto.js';

class ExtendedPaginationQueryDto extends PaginationQueryDto {
  @IsString()
  category!: string;
}

const metadata: ArgumentMetadata = {
  type: 'query',
  metatype: PaginationQueryDto,
  data: undefined,
};

describe('PaginationQueryDto', () => {
  const pipe = new GlobalValidationPipe();

  it('applies defaults only when query parameters are absent', async () => {
    const result = await pipe.transform({}, metadata);
    expect(result).toBeInstanceOf(PaginationQueryDto);
    expect(result).toMatchObject({ page: 1, limit: 10 });
  });

  it('transforms valid canonical decimal integers', async () => {
    const result = await pipe.transform({ page: '2', limit: '10' }, metadata);
    expect(result).toMatchObject({ page: 2, limit: 10 });
  });

  it('accepts configured upper bounds', async () => {
    const result = await pipe.transform(
      { page: '1000000', limit: '100' },
      metadata,
    );
    expect(result).toMatchObject({ page: 1_000_000, limit: 100 });
  });

  it.each([
    { page: '0' },
    { page: '-1' },
    { page: '1.5' },
    { page: '' },
    { page: '   ' },
    { page: 'abc' },
    { page: 'NaN' },
    { page: 'Infinity' },
    { page: '1e2' },
    { page: '0x10' },
    { page: '9007199254740993' },
    { page: '1000001' },
    { limit: '0' },
    { limit: '-1' },
    { limit: '1.5' },
    { limit: '' },
    { limit: '  ' },
    { limit: 'word' },
    { limit: 'NaN' },
    { limit: 'Infinity' },
    { limit: '1e1' },
    { limit: '0x10' },
    { limit: '9007199254740993' },
    { limit: '101' },
    { page: ['1', '2'] },
    { limit: ['10', '20'] },
  ])('rejects malformed or out-of-range query input: %j', async (query) => {
    await expect(pipe.transform(query, metadata)).rejects.toBeInstanceOf(
      ValidationException,
    );
  });

  it('rejects unexpected query properties', async () => {
    await expect(
      pipe.transform({ page: '1', limit: '10', sort: 'name' }, metadata),
    ).rejects.toBeInstanceOf(ValidationException);
  });

  it('supports decorated properties on subclasses', async () => {
    const result = await pipe.transform(
      { page: '2', limit: '5', category: 'cakes' },
      { ...metadata, metatype: ExtendedPaginationQueryDto },
    );
    expect(result).toBeInstanceOf(ExtendedPaginationQueryDto);
    expect(result).toMatchObject({ page: 2, limit: 5, category: 'cakes' });
  });

  it('rejects an unsafe numeric query value supplied without URL parsing', async () => {
    await expect(
      pipe.transform(
        { page: Number.MAX_SAFE_INTEGER + 1, limit: 10 },
        metadata,
      ),
    ).rejects.toBeInstanceOf(ValidationException);
  });
});
