import { ApiProperty } from '@nestjs/swagger';
import { PAGINATION_DEFAULTS } from '../../constants/pagination.constant.js';

export class PaginationMetaDto {
  @ApiProperty({ minimum: 1, maximum: PAGINATION_DEFAULTS.MAX_PAGE, example: 1 })
  page!: number;

  @ApiProperty({ minimum: 1, maximum: PAGINATION_DEFAULTS.MAX_LIMIT, example: 10 })
  limit!: number;

  @ApiProperty({ minimum: 0, example: 42 })
  totalItems!: number;

  @ApiProperty({ minimum: 0, example: 5 })
  totalPages!: number;

  @ApiProperty({ example: true })
  hasNextPage!: boolean;

  @ApiProperty({ example: false })
  hasPreviousPage!: boolean;

  @ApiProperty({ type: Number, nullable: true, example: 2 })
  nextPage!: number | null;

  @ApiProperty({ type: Number, nullable: true, example: null })
  previousPage!: number | null;
}
