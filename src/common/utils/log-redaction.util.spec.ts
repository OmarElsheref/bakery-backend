import {
  MAX_LOG_COLLECTION_ENTRIES,
  MAX_LOG_DEPTH,
  MAX_LOG_STRING_LENGTH,
  REDACTED_VALUE,
  getSafeExceptionType,
  sanitizeLogMetadata,
  sanitizeLogValue,
} from './log-redaction.util.js';

describe('log metadata sanitization', () => {
  it('redacts sensitive keys at any depth, including nested arrays', () => {
    const metadata = {
      password: 'top-secret',
      profile: {
        access_token: 'private-token',
        cards: [{ cardNumber: '4111111111111111', cvv: '123' }],
      },
    };

    expect(sanitizeLogMetadata(metadata)).toEqual({
      password: REDACTED_VALUE,
      profile: {
        access_token: REDACTED_VALUE,
        cards: [{ cardNumber: REDACTED_VALUE, cvv: REDACTED_VALUE }],
      },
    });
  });

  it('does not mutate the supplied metadata', () => {
    const metadata = { safe: { values: [1, 2] }, apiKey: 'secret' };
    const before = structuredClone(metadata);

    sanitizeLogMetadata(metadata);

    expect(metadata).toEqual(before);
  });

  it('omits reserved fields so callers cannot override log identity fields', () => {
    expect(
      sanitizeLogMetadata({
        event: 'caller.override',
        context: 'spoofed',
        requestId: 'spoofed-id',
        level: 'fatal',
        message: 'raw message',
        body: { privateField: 'do-not-log-input' },
        headers: { authorization: 'do-not-log-header' },
        details: { query: 'do-not-log-query' },
        orderId: 12,
      }),
    ).toEqual({ orderId: 12 });
  });

  it('handles circular references, accessors, binary values, and unsupported data', () => {
    const circular: Record<string, unknown> = { safe: true };
    circular.self = circular;
    Object.defineProperty(circular, 'computed', {
      enumerable: true,
      get: () => {
        throw new Error('getter should not run');
      },
    });

    expect(sanitizeLogValue(circular)).toEqual({
      safe: true,
      self: '[Circular]',
    });
    expect(sanitizeLogValue(Buffer.from('private'))).toBe(
      '[Binary data omitted]',
    );
    expect(sanitizeLogValue(() => 'value')).toBe('[Unsupported value]');
  });

  it('bounds collection sizes, nesting depth, and string length', () => {
    const manyValues = Array.from(
      { length: MAX_LOG_COLLECTION_ENTRIES + 1 },
      (_, index) => index,
    );
    let nested: unknown = {};
    for (let depth = 0; depth < MAX_LOG_DEPTH + 1; depth += 1) {
      nested = { value: nested };
    }
    const sanitizedMany = sanitizeLogValue(manyValues);
    const sanitizedNested = sanitizeLogValue(nested);
    const sanitizedString = sanitizeLogValue(
      'x'.repeat(MAX_LOG_STRING_LENGTH + 1),
    );

    expect(Array.isArray(sanitizedMany)).toBe(true);
    expect((sanitizedMany as unknown[]).length).toBe(
      MAX_LOG_COLLECTION_ENTRIES,
    );
    expect((sanitizedMany as unknown[]).at(-1)).toBe('[Truncated]');
    expect(JSON.stringify(sanitizedNested)).toContain('[Max depth reached]');
    expect(sanitizedString).toBe(
      'x'.repeat(MAX_LOG_STRING_LENGTH - '[Truncated]'.length) + '[Truncated]',
    );
  });

  it('does not expose arbitrary Error messages or stack traces', () => {
    const error = new Error('password=secret; access_token=private');
    error.stack = 'private stack details';

    expect(sanitizeLogValue(error)).toEqual({ type: 'Error' });
    expect(getSafeExceptionType(error)).toBe('Error');
    expect(getSafeExceptionType(new TypeError('private type error'))).toBe(
      'TypeError',
    );
    expect(getSafeExceptionType({ message: 'secret' })).toBe('NonErrorThrown');

    const hostileError = new Error('private message');
    Object.defineProperty(hostileError, 'name', {
      configurable: true,
      get: () => {
        throw new Error('getter must not run');
      },
    });
    expect(getSafeExceptionType(hostileError)).toBe('Error');
  });
});
