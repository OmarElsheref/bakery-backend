import { PAGINATION_DEFAULTS } from '../constants/pagination.constant.js';
import type {
  PaginationInput,
  PaginationMeta,
  PaginationParams,
} from '../interfaces/pagination.interface.js';
import { PaginationQueryDto } from '../dto/pagination-query.dto.js';

export function getPaginationParams(
  query: Pick<PaginationQueryDto, 'page' | 'limit'>,
): PaginationParams {
  validatePage(query.page);
  validateLimit(query.limit);

  const skip = (query.page - 1) * query.limit;
  if (!Number.isSafeInteger(skip)) {
    throw new RangeError('Pagination offset exceeds the safe integer range.');
  }

  return { skip, take: query.limit };
}

export function createPaginationMeta(
  page: number,
  limit: number,
  totalItems: number,
): PaginationMeta {
  validatePage(page);
  validateLimit(limit);
  validateTotalItems(totalItems);

  const totalPages = Math.ceil(totalItems / limit);
  const hasNextPage = page < totalPages;
  const hasPreviousPage = totalPages > 0 && page > 1;

  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage,
    hasPreviousPage,
    nextPage: hasNextPage ? page + 1 : null,
    previousPage: hasPreviousPage ? Math.min(page - 1, totalPages) : null,
  };
}

export function createPaginatedResult<T>(
  items: readonly T[],
  pagination: PaginationInput,
): PaginatedResult<T> {
  if (!Array.isArray(items)) {
    throw new TypeError('Paginated result items must be an array.');
  }

  const metadata = createPaginationMeta(
    pagination.page,
    pagination.limit,
    pagination.totalItems,
  );
  const { skip } = getPaginationParams(metadata);

  if (items.length > metadata.limit) {
    throw new RangeError(
      'Paginated result contains more items than its limit.',
    );
  }

  if (metadata.page > metadata.totalPages && items.length > 0) {
    throw new RangeError(
      'An out-of-range pagination page cannot contain result items.',
    );
  }

  const remainingItems = Math.max(0, metadata.totalItems - skip);
  if (items.length > remainingItems) {
    throw new RangeError(
      'Paginated result contains more items than the remaining total.',
    );
  }

  return new PaginatedResult(items, metadata);
}

export class PaginatedResult<T> {
  readonly #marker = true;

  constructor(
    readonly items: readonly T[],
    readonly pagination: PaginationMeta,
  ) {}

  static is(value: unknown): value is PaginatedResult<unknown> {
    return value instanceof PaginatedResult && value.#marker;
  }
}

export function isPaginatedResult(
  value: unknown,
): value is PaginatedResult<unknown> {
  return PaginatedResult.is(value);
}

function validatePage(page: number): void {
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > PAGINATION_DEFAULTS.MAX_PAGE
  ) {
    throw new RangeError(
      `Pagination page must be a safe integer from 1 to ${PAGINATION_DEFAULTS.MAX_PAGE}.`,
    );
  }
}

function validateLimit(limit: number): void {
  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > PAGINATION_DEFAULTS.MAX_LIMIT
  ) {
    throw new RangeError(
      `Pagination limit must be a safe integer from 1 to ${PAGINATION_DEFAULTS.MAX_LIMIT}.`,
    );
  }
}

function validateTotalItems(totalItems: number): void {
  if (!Number.isSafeInteger(totalItems) || totalItems < 0) {
    throw new RangeError(
      'Pagination totalItems must be a non-negative safe integer.',
    );
  }
}
