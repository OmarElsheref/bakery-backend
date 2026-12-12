import {
  normalizeSecurityMiddlewareError,
} from './security-error.middleware.js';
import { ERROR_CODES } from '../constants/error-codes.constant.js';

describe('security middleware error normalization', () => {
  it.each([
    ['entity.too.large', 413, ERROR_CODES.PAYLOAD_TOO_LARGE],
    ['parameters.too.many', 413, ERROR_CODES.PAYLOAD_TOO_LARGE],
    ['entity.parse.failed', 400, ERROR_CODES.BAD_REQUEST],
    ['request.aborted', 400, ERROR_CODES.BAD_REQUEST],
    ['encoding.unsupported', 415, ERROR_CODES.UNSUPPORTED_MEDIA_TYPE],
    ['charset.unsupported', 415, ERROR_CODES.UNSUPPORTED_MEDIA_TYPE],
  ] as const)(
    'maps parser type %s to safe status %i',
    (type, statusCode, errorCode) => {
      expect(normalizeSecurityMiddlewareError({ type })).toMatchObject({
        statusCode,
        errorCode,
        level: 'warn',
      });
    },
  );

  it('does not trust unsupported error status or message values', () => {
    const result = normalizeSecurityMiddlewareError({
      type: 'attacker-controlled',
      status: 418,
      message: 'password=must-not-leak',
    });

    expect(result).toMatchObject({
      statusCode: 500,
      errorCode: ERROR_CODES.INTERNAL_SERVER_ERROR,
      event: 'http.exception.unexpected',
      level: 'error',
    });
    expect(JSON.stringify(result)).not.toContain('must-not-leak');
  });
});
