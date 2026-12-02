import { Transform } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { PAGINATION_DEFAULTS } from '../constants/pagination.constant.js';

export class PaginationQueryDto {
  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value), {
    toClassOnly: true,
  })
  @IsInt()
  @Min(1)
  @Max(PAGINATION_DEFAULTS.MAX_PAGE)
  page: number = PAGINATION_DEFAULTS.PAGE;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value), {
    toClassOnly: true,
  })
  @IsInt()
  @Min(1)
  @Max(PAGINATION_DEFAULTS.MAX_LIMIT)
  limit: number = PAGINATION_DEFAULTS.LIMIT;
}

function parseStrictInteger(value: unknown): unknown {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) ? value : String(value);
  }

  if (typeof value !== 'string' || !/^(?:0|[1-9]\d*)$/u.test(value)) {
    return value;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : value;
}
