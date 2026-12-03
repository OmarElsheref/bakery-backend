import { createResponseMeta } from './response-meta.util.js';

describe('createResponseMeta', () => {
  it('includes the server request ID and removes query parameters', () => {
    const request = {
      requestId: '123e4567-e89b-42d3-a456-426614174000',
      originalUrl: '/api/v1/products?access_token=secret',
    };

    expect(createResponseMeta(request)).toMatchObject({
      path: '/api/v1/products',
      requestId: request.requestId,
    });
  });

  it('preserves pagination metadata alongside the request ID', () => {
    const pagination = {
      page: 2,
      limit: 10,
      totalItems: 15,
      totalPages: 2,
      hasNextPage: false,
      hasPreviousPage: true,
      nextPage: null,
      previousPage: 1,
    };

    expect(
      createResponseMeta(
        {
          requestId: '123e4567-e89b-42d3-a456-426614174000',
          url: '/api/v1/products?page=2',
        },
        pagination,
      ),
    ).toMatchObject({
      pagination,
      requestId: '123e4567-e89b-42d3-a456-426614174000',
    });
  });

  it('requires a server-generated request ID', () => {
    expect(() => createResponseMeta({ url: '/api/v1/products' })).toThrow(
      'A server-generated request ID is required',
    );
  });
});
