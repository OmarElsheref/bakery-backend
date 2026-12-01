import { HttpStatus } from '@nestjs/common';
import { BusinessException } from './business.exception.js';

describe('BusinessException', () => {
  it('preserves the safe status, feature error code, and bilingual message', () => {
    const exception = new BusinessException({
      errorCode: 'INSUFFICIENT_STOCK',
      statusCode: HttpStatus.CONFLICT,
      message: {
        en: 'The requested quantity exceeds the available stock',
        ar: 'الكمية المطلوبة تتجاوز المخزون المتاح',
      },
    });

    expect(exception.getStatus()).toBe(HttpStatus.CONFLICT);
    expect(exception.errorCode).toBe('INSUFFICIENT_STOCK');
    expect(exception.localizedMessage).toEqual({
      en: 'The requested quantity exceeds the available stock',
      ar: 'الكمية المطلوبة تتجاوز المخزون المتاح',
    });
    expect(exception.errors).toEqual([]);
  });

  it('copies supplied localized field errors', () => {
    const exception = new BusinessException({
      errorCode: 'ORDER_RULE_FAILED',
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      message: { en: 'Order cannot be processed', ar: 'تعذرت معالجة الطلب' },
      errors: [
        {
          field: 'quantity',
          code: 'min',
          message: { en: 'Quantity is too low', ar: 'الكمية أقل من المطلوب' },
        },
      ],
    });

    expect(exception.errors).toEqual([
      {
        field: 'quantity',
        code: 'min',
        message: { en: 'Quantity is too low', ar: 'الكمية أقل من المطلوب' },
      },
    ]);
  });

  it.each([399, 600, 200, 302, 400.5, Number.NaN])(
    'rejects non-error or invalid HTTP statuses: %s',
    (statusCode) => {
      expect(() =>
        Reflect.construct(BusinessException, [
          {
            errorCode: 'INVALID_STATUS',
            statusCode,
            message: { en: 'Invalid', ar: 'غير صالح' },
          },
        ]),
      ).toThrow(RangeError);
    },
  );

  it('rejects malformed bilingual messages and invalid error codes', () => {
    expect(() =>
      Reflect.construct(BusinessException, [
        {
          errorCode: 'bad-code',
          statusCode: HttpStatus.BAD_REQUEST,
          message: { en: 'English only', ar: ' ' },
        },
      ]),
    ).toThrow(TypeError);

    expect(() =>
      Reflect.construct(BusinessException, [
        {
          errorCode: 'bad-code',
          statusCode: HttpStatus.BAD_REQUEST,
          message: { en: 'Valid', ar: 'صالح' },
        },
      ]),
    ).toThrow(TypeError);
  });
});
