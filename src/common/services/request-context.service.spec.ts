import { RequestContextService } from './request-context.service.js';
import type { RequestContext } from '../interfaces/request-context.interface.js';

function context(requestId: string): RequestContext {
  return {
    requestId,
    method: 'GET',
    path: '/api/v1/example',
    startedAt: 10,
  };
}

describe('RequestContextService', () => {
  it('returns no context outside an HTTP request scope', () => {
    const service = new RequestContextService();

    expect(service.getContext()).toBeUndefined();
    expect(service.getRequestId()).toBeUndefined();
  });

  it('exposes an immutable copy of the active context', () => {
    const service = new RequestContextService();
    const original = context('123e4567-e89b-42d3-a456-426614174000');

    service.run(original, () => {
      const current = service.getContext();
      expect(current).toEqual(original);
      expect(current).not.toBe(original);
      expect(Object.isFrozen(current)).toBe(true);
      expect(() => {
        if (current !== undefined) {
          (current as { path: string }).path = '/modified';
        }
      }).toThrow(TypeError);
      expect(service.getContext()?.path).toBe(original.path);
    });
  });

  it('preserves request identity across asynchronous work', async () => {
    const service = new RequestContextService();
    const requestId = '123e4567-e89b-42d3-a456-426614174000';

    const resolvedRequestId = await service.run(
      context(requestId),
      async () => {
        await Promise.resolve();
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        return service.getRequestId();
      },
    );

    expect(resolvedRequestId).toBe(requestId);
    expect(service.getRequestId()).toBeUndefined();
  });

  it('keeps concurrent asynchronous request scopes independent', async () => {
    const service = new RequestContextService();
    const firstId = '123e4567-e89b-42d3-a456-426614174000';
    const secondId = '123e4567-e89b-42d3-a456-426614174001';

    const [first, second] = await Promise.all([
      service.run(context(firstId), async () => {
        await new Promise<void>((resolve) => setTimeout(resolve, 5));
        return service.getRequestId();
      }),
      service.run(context(secondId), async () => {
        await Promise.resolve();
        return service.getRequestId();
      }),
    ]);

    expect(first).toBe(firstId);
    expect(second).toBe(secondId);
    expect(service.getRequestId()).toBeUndefined();
  });
});
