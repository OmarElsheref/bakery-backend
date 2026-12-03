import {
  createRequestId,
  getRequestIdFromRequest,
  setRequestIdOnRequest,
} from './request-id.util.js';

describe('request ID utilities', () => {
  it('creates unique standard UUID values', () => {
    const first = createRequestId();
    const second = createRequestId();

    expect(first).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu,
    );
    expect(second).not.toBe(first);
  });

  it('overwrites client-supplied IDs with the server-generated value', () => {
    const request = { requestId: 'client-id', id: 'client-id' };
    const serverId = createRequestId();

    setRequestIdOnRequest(request, serverId);

    expect(getRequestIdFromRequest(request)).toBe(serverId);
    expect(request.id).toBe(serverId);
    expect(Object.keys(request)).toEqual([]);
    expect(Object.getOwnPropertyDescriptor(request, 'requestId')).toMatchObject(
      {
        configurable: false,
        enumerable: false,
        writable: false,
        value: serverId,
      },
    );
  });

  it.each([
    undefined,
    null,
    '123e4567-e89b-42d3-a456-426614174000',
    { requestId: 'client-supplied-id' },
    { requestId: 'not-a-uuid-at-all' },
  ])('rejects an invalid server request ID: %s', (request) => {
    expect(getRequestIdFromRequest(request)).toBeUndefined();
  });
});
