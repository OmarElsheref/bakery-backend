import {
  MAX_LOG_PATH_LENGTH,
  MAX_PUBLIC_PATH_LENGTH,
  getLogRequestPath,
  getRequestPath,
  isRequestStreaming,
  markRequestAsStreaming,
  normalizeRequestPath,
} from './request-path.util.js';

describe('request path utilities', () => {
  it('strips query strings and fragments from public and log paths', () => {
    const request = {
      originalUrl: '/api/v1/products?access_token=secret#details',
    };

    expect(getRequestPath(request)).toBe('/api/v1/products');
    expect(getLogRequestPath(request)).toBe('/api/v1/products');
  });

  it('uses a matched route template for logs instead of a concrete identifier', () => {
    expect(
      getLogRequestPath({
        baseUrl: '/api/v1/products',
        route: { path: '/:productId' },
        originalUrl: '/api/v1/products/secret-id?token=secret',
      }),
    ).toBe('/api/v1/products/:productId');
  });

  it('bounds public and log paths and strips control characters', () => {
    const longPath = '/' + 'a'.repeat(MAX_PUBLIC_PATH_LENGTH + 100);
    const publicPath = normalizeRequestPath(longPath);
    const logPath = normalizeRequestPath(longPath, MAX_LOG_PATH_LENGTH);

    expect(publicPath.length).toBeLessThanOrEqual(MAX_PUBLIC_PATH_LENGTH);
    expect(logPath.length).toBeLessThanOrEqual(MAX_LOG_PATH_LENGTH);
    expect(getRequestPath({ url: '/safe\u0000/path' })).toBe('/safe%00/path');
    expect(
      getLogRequestPath({ originalUrl: longPath }).length,
    ).toBeLessThanOrEqual(MAX_LOG_PATH_LENGTH);
  });

  it('marks event streams and recognizes the Accept header', () => {
    const request = { headers: { accept: 'text/event-stream' } };
    expect(isRequestStreaming(request)).toBe(true);
    expect(
      isRequestStreaming({ headers: { accept: ['application/json'] } }),
    ).toBe(false);

    const ordinaryRequest = {};
    markRequestAsStreaming(ordinaryRequest);
    expect(isRequestStreaming(ordinaryRequest)).toBe(true);
    expect(Object.keys(ordinaryRequest)).toEqual([]);
  });
});
