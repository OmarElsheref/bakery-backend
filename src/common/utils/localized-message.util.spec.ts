import { ERROR_CODES } from '../constants/error-codes.constant.js';
import { ERROR_MESSAGES } from '../constants/error-messages.constant.js';
import { VALIDATION_MESSAGES } from '../constants/validation-messages.constant.js';
import {
  cloneLocalizedMessage,
  isLocalizedMessage,
  localizedValidationContext,
  readLocalizedValidationMetadata,
} from './localized-message.util.js';

describe('localized-message utilities', () => {
  it('accepts and copies a complete English and Arabic message', () => {
    const message = { en: 'Name is required', ar: 'الاسم مطلوب' };

    expect(isLocalizedMessage(message)).toBe(true);
    expect(cloneLocalizedMessage(message)).toEqual(message);
    expect(JSON.parse(JSON.stringify(message))).toEqual(message);
  });

  it.each([
    undefined,
    null,
    'plain message',
    { en: 'English only' },
    { ar: 'رسالة عربية فقط' },
    { en: '', ar: 'رسالة' },
    { en: '   ', ar: 'رسالة' },
    { en: 'Message', ar: '\n\t' },
    { en: 4, ar: 'رسالة' },
  ])('rejects invalid localized message metadata: %j', (message) => {
    expect(isLocalizedMessage(message)).toBe(false);
  });

  it('rejects invalid message data when cloning', () => {
    expect(() => cloneLocalizedMessage('plain message')).toThrow(TypeError);
  });

  it('builds class-validator context and accepts only safe metadata later', () => {
    const context = localizedValidationContext({
      localizedMessage: { en: 'Name is required', ar: 'الاسم مطلوب' },
      fieldLabel: { en: 'Product name', ar: 'اسم المنتج' },
      parameters: { minValue: 1, allowedValues: ['cake', 'bread'] },
    });

    expect(readLocalizedValidationMetadata(context)).toEqual({
      localizedMessage: { en: 'Name is required', ar: 'الاسم مطلوب' },
      fieldLabel: { en: 'Product name', ar: 'اسم المنتج' },
      parameters: { minValue: 1, allowedValues: ['cake', 'bread'] },
    });
    expect(
      readLocalizedValidationMetadata({
        localizedMessage: { en: 'Only English', ar: '' },
        parameters: { minValue: Number.POSITIVE_INFINITY },
      }),
    ).toEqual({});
  });

  it('provides complete bilingual dictionaries without exposing message keys', () => {
    expect(Object.keys(ERROR_MESSAGES).sort()).toEqual(
      Object.values(ERROR_CODES).sort(),
    );

    for (const message of Object.values(ERROR_MESSAGES)) {
      expect(isLocalizedMessage(message)).toBe(true);
      expect(message.en).not.toMatch(/^[A-Z_]+$/u);
      expect(message.ar).not.toMatch(/^[A-Z_]+$/u);
    }

    for (const message of Object.values(VALIDATION_MESSAGES)) {
      expect(isLocalizedMessage(message)).toBe(true);
    }
  });
});
