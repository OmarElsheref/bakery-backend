import { PAGINATION_DEFAULTS } from '../constants/pagination.constant.js';
import {
  createPaginatedResult,
  createPaginationMeta,
  getPaginationParams,
  isPaginatedResult,
} from './pagination.util.js';

describe('pagination utilities', () => {
  it('uses one-based defaults and calculates skip/take', () => {
    expect(PAGINATION_DEFAULTS).toEqual({
      PAGE: 1,
      LIMIT: 10,
      MAX_LIMIT: 100,
      MAX_PAGE: 1_000_000,
    });
    expect(getPaginationParams({ page: 1, limit: 10 })).toEqual({
      skip: 0,
      take: 10,
    });
    expect(getPaginationParams({ page: 2, limit: 10 })).toEqual({
      skip: 10,
      take: 10,
    });
  });

  it('calculates first, middle, last, single, empty, and out-of-range pages', () => {
    expect(createPaginationMeta(1, 10, 95)).toEqual({
      page: 1,
      limit: 10,
      totalItems: 95,
      totalPages: 10,
      hasNextPage: true,
      hasPreviousPage: false,
      nextPage: 2,
      previousPage: null,
    });
    expect(createPaginationMeta(5, 10, 95)).toMatchObject({
      totalPages: 10,
      hasNextPage: true,
      hasPreviousPage: true,
      nextPage: 6,
      previousPage: 4,
    });
    expect(createPaginationMeta(10, 10, 95)).toMatchObject({
      totalPages: 10,
      hasNextPage: false,
      hasPreviousPage: true,
      nextPage: null,
      previousPage: 9,
    });
    expect(createPaginationMeta(1, 10, 5)).toMatchObject({
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
      nextPage: null,
      previousPage: null,
    });
    expect(createPaginationMeta(1, 10, 0)).toMatchObject({
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
      nextPage: null,
      previousPage: null,
    });
    expect(createPaginationMeta(15, 10, 95)).toMatchObject({
      totalPages: 10,
      hasNextPage: false,
      hasPreviousPage: true,
      nextPage: null,
      previousPage: 10,
    });
  });

  it('handles exact divisions and partial last pages', () => {
    expect(createPaginationMeta(10, 10, 100).totalPages).toBe(10);
    expect(createPaginationMeta(10, 10, 95).totalPages).toBe(10);
    expect(createPaginationMeta(1, 10, 11).totalPages).toBe(2);
  });

  it.each([
    [0, 10, 1],
    [-1, 10, 1],
    [1.2, 10, 1],
    [PAGINATION_DEFAULTS.MAX_PAGE + 1, 10, 1],
    [Number.MAX_SAFE_INTEGER + 1, 10, 1],
    [1, 0, 1],
    [1, 101, 1],
    [1, 1.5, 1],
  ])('rejects invalid page or limit (%s, %s)', (page, limit) => {
    expect(() => getPaginationParams({ page, limit })).toThrow(RangeError);
    expect(() => createPaginationMeta(page, limit, 0)).toThrow(RangeError);
  });

  it.each([-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Number.NaN])(
    'rejects invalid totalItems: %s',
    (totalItems) => {
      expect(() => createPaginationMeta(1, 10, totalItems)).toThrow(RangeError);
    },
  );

  it('preserves item order and the original array without mutation', () => {
    const items = Object.freeze([{ id: 2 }, { id: 1 }]);
    const result = createPaginatedResult(items, {
      page: 1,
      limit: 10,
      totalItems: 2,
    });

    expect(result.items).toBe(items);
    expect(result.items).toEqual([{ id: 2 }, { id: 1 }]);
    expect(Object.keys(result)).toEqual(['items', 'pagination']);
    expect(JSON.stringify(result)).not.toContain('marker');
  });

  it('explicitly identifies only PaginatedResult instances', () => {
    const result = createPaginatedResult([], {
      page: 1,
      limit: 10,
      totalItems: 0,
    });
    expect(isPaginatedResult(result)).toBe(true);
    expect(
      isPaginatedResult({ items: [], pagination: result.pagination }),
    ).toBe(false);
    expect(isPaginatedResult({ success: true, data: [], meta: {} })).toBe(
      false,
    );
  });

  it('rejects impossible page result counts', () => {
    expect(() =>
      createPaginatedResult(
        Array.from({ length: 11 }, (_, index) => index),
        {
          page: 1,
          limit: 10,
          totalItems: 11,
        },
      ),
    ).toThrow(RangeError);

    expect(() =>
      createPaginatedResult([96], {
        page: 15,
        limit: 10,
        totalItems: 95,
      }),
    ).toThrow(RangeError);

    expect(() =>
      createPaginatedResult([2, 3], {
        page: 1,
        limit: 10,
        totalItems: 1,
      }),
    ).toThrow(RangeError);
  });

  it('allows an empty result for an out-of-range page', () => {
    const result = createPaginatedResult([], {
      page: 15,
      limit: 10,
      totalItems: 95,
    });
    expect(result.items).toEqual([]);
    expect(result.pagination.previousPage).toBe(10);
  });
});
