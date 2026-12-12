import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMetaDto } from './pagination-meta.dto.js';

export class BaseResponseMetaDto {
  @ApiProperty({ format: 'date-time', example: '2026-12-12T10:30:00.000Z' })
  timestamp!: string;

  @ApiProperty({ example: '/api/v1/example' })
  path!: string;

  @ApiProperty({ format: 'uuid', example: '6b8e7c0f-3f54-4e27-a013-b40d0d82d801' })
  requestId!: string;
}

export class ResponseMetaDto {
  @ApiProperty({ format: 'date-time', example: '2026-12-12T10:30:00.000Z' })
  timestamp!: string;

  @ApiProperty({ example: '/api/v1/example' })
  path!: string;

  @ApiProperty({ format: 'uuid', example: '6b8e7c0f-3f54-4e27-a013-b40d0d82d801' })
  requestId!: string;

  @ApiPropertyOptional({ type: PaginationMetaDto })
  pagination?: PaginationMetaDto;
}

export class PaginatedResponseMetaDto {
  @ApiProperty({ format: 'date-time', example: '2026-12-12T10:30:00.000Z' })
  timestamp!: string;

  @ApiProperty({ example: '/api/v1/example' })
  path!: string;

  @ApiProperty({ format: 'uuid', example: '6b8e7c0f-3f54-4e27-a013-b40d0d82d801' })
  requestId!: string;

  @ApiProperty({ type: PaginationMetaDto })
  pagination!: PaginationMetaDto;
}
