import type { ValidationError } from 'class-validator';
import { VALIDATION_FALLBACK_MESSAGE } from '../constants/validation-messages.constant.js';
import {
  formatValidationErrors,
  sanitizeValidationField,
} from './validation-error.util.js';

function validationError(
  property: string,
  constraints?: Record<string, string>,
  children: ValidationError[] = [],
  extra: Pick<ValidationError, 'target' | 'value' | 'contexts'> = {},
): ValidationError {
  return { property, constraints, children, ...extra };
}

describe('formatValidationErrors', () => {
  it('formats a single field with a bilingual standard message', () => {
    expect(
      formatValidationErrors([
        validationError('name', { isNotEmpty: 'private raw message' }),
      ]),
    ).toEqual([
      {
        field: 'name',
        code: 'isNotEmpty',
        message: { en: 'name is required', ar: 'حقل name مطلوب' },
      },
    ]);
  });

  it('preserves multiple constraints and orders them deterministically', () => {
    const error = validationError('quantity', {
      max: 'must be <= 5',
      min: 'must be >= 1',
    });

    expect(formatValidationErrors([error]).map(({ code }) => code)).toEqual([
      'max',
      'min',
    ]);
    expect(formatValidationErrors([error])).toEqual(
      formatValidationErrors([error]),
    );
  });

  it('formats nested object and array paths without exposing values', () => {
    const error = validationError('items', undefined, [
      validationError('0', undefined, [
        validationError('quantity', { min: 'raw rejected value 777' }, [], {
          value: 777,
          target: { password: 'secret' },
        }),
      ]),
    ]);

    const formatted = formatValidationErrors([error]);
    expect(formatted[0]?.field).toBe('items[0].quantity');
    expect(JSON.stringify(formatted)).not.toContain('777');
    expect(JSON.stringify(formatted)).not.toContain('password');
    expect(JSON.stringify(formatted)).not.toContain('secret');
  });

  it('supports deep nested fields and localized custom metadata', () => {
    const error = validationError('customer', undefined, [
      validationError('address', undefined, [
        validationError(
          'postalCode',
          { matches: 'arbitrary raw message' },
          [],
          {
            contexts: {
              matches: {
                localizedMessage: {
                  en: 'Postal code is invalid',
                  ar: 'الرمز البريدي غير صالح',
                },
              },
            },
          },
        ),
      ]),
    ]);

    expect(formatValidationErrors([error])).toEqual([
      {
        field: 'customer.address.postalCode',
        code: 'matches',
        message: { en: 'Postal code is invalid', ar: 'الرمز البريدي غير صالح' },
      },
    ]);
  });

  it('uses safe generic messages for unsupported constraints and invalid custom metadata', () => {
    const errors = formatValidationErrors([
      validationError('secret', { customConstraint: 'token=do-not-show' }, [], {
        value: 'password',
        contexts: { customConstraint: { localizedMessage: 'plain string' } },
      }),
    ]);

    expect(errors).toEqual([
      {
        field: 'secret',
        code: 'customConstraint',
        message: VALIDATION_FALLBACK_MESSAGE,
      },
    ]);
    expect(JSON.stringify(errors)).not.toContain('token');
    expect(JSON.stringify(errors)).not.toContain('password');
  });

  it('uses explicit safe dynamic parameters and localized field labels', () => {
    const errors = formatValidationErrors([
      validationError('quantity', { min: 'ignored' }, [], {
        contexts: {
          min: {
            fieldLabel: { en: 'Quantity', ar: 'الكمية' },
            parameters: { minValue: 1 },
          },
        },
      }),
    ]);

    expect(errors[0]?.message).toEqual({
      en: 'Quantity must be greater than or equal to 1',
      ar: 'يجب أن تكون قيمة الكمية أكبر من أو تساوي 1',
    });
  });

  it('includes enum values only when they are supplied as safe metadata', () => {
    const errors = formatValidationErrors([
      validationError('state', { isEnum: 'raw enum list' }, [], {
        contexts: {
          isEnum: { parameters: { allowedValues: ['draft', 'published'] } },
        },
      }),
    ]);

    expect(errors[0]?.message).toEqual({
      en: 'state must be one of the allowed values: draft, published',
      ar: 'يجب أن تكون قيمة state إحدى القيم المسموح بها: draft، published',
    });
  });

  it('handles root errors, empty constraints, empty children, and an empty list', () => {
    expect(formatValidationErrors([])).toEqual([]);
    expect(formatValidationErrors([validationError('')])).toEqual([
      {
        field: 'request',
        code: 'unknownValue',
        message: VALIDATION_FALLBACK_MESSAGE,
      },
    ]);
    expect(formatValidationErrors([validationError('request')])).toEqual([
      {
        field: 'request',
        code: 'unknownValue',
        message: VALIDATION_FALLBACK_MESSAGE,
      },
    ]);
  });

  it('does not mutate original validation errors', () => {
    const error = validationError('name', { isString: 'raw value' }, [], {
      value: 'secret',
      target: { field: 'secret' },
    });
    const original = JSON.stringify(error);

    formatValidationErrors([error]);

    expect(JSON.stringify(error)).toBe(original);
  });

  it('removes control characters from field paths', () => {
    expect(sanitizeValidationField('  item\nname  ')).toBe('itemname');
  });
});
