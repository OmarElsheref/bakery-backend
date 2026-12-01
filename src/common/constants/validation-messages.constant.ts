import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';

export type ValidationConstraintCode =
  | 'isDefined'
  | 'isNotEmpty'
  | 'isString'
  | 'isNumber'
  | 'isInt'
  | 'isBoolean'
  | 'isEmail'
  | 'isEnum'
  | 'isArray'
  | 'isObject'
  | 'isUuid'
  | 'isUUID'
  | 'isDate'
  | 'isDateString'
  | 'isPositive'
  | 'isNegative'
  | 'min'
  | 'max'
  | 'minLength'
  | 'maxLength'
  | 'length'
  | 'matches'
  | 'arrayNotEmpty'
  | 'arrayMinSize'
  | 'arrayMaxSize'
  | 'nestedValidation'
  | 'whitelistValidation'
  | 'unknownValue';

export const VALIDATION_MESSAGES = {
  isDefined: {
    en: '{field} is required',
    ar: 'حقل {field} مطلوب',
  },
  isNotEmpty: {
    en: '{field} is required',
    ar: 'حقل {field} مطلوب',
  },
  isString: {
    en: '{field} must be a string',
    ar: 'يجب أن يكون {field} نصًا',
  },
  isNumber: {
    en: '{field} must be a number',
    ar: 'يجب أن تكون قيمة {field} رقمًا',
  },
  isInt: {
    en: '{field} must be an integer',
    ar: 'يجب أن تكون قيمة {field} عددًا صحيحًا',
  },
  isBoolean: {
    en: '{field} must be a boolean value',
    ar: 'يجب أن تكون قيمة {field} قيمة منطقية',
  },
  isEmail: {
    en: '{field} must be a valid email address',
    ar: 'يجب إدخال عنوان بريد إلكتروني صالح في {field}',
  },
  isEnum: {
    en: '{field} must be one of the allowed values',
    ar: 'يجب أن تكون قيمة {field} إحدى القيم المسموح بها',
  },
  isArray: {
    en: '{field} must be an array',
    ar: 'يجب أن تكون قيمة {field} مصفوفة',
  },
  isObject: {
    en: '{field} must be an object',
    ar: 'يجب أن تكون قيمة {field} كائنًا',
  },
  isUuid: {
    en: '{field} must be a valid UUID',
    ar: 'يجب أن تكون قيمة {field} معرّف UUID صالحًا',
  },
  isUUID: {
    en: '{field} must be a valid UUID',
    ar: 'يجب أن تكون قيمة {field} معرّف UUID صالحًا',
  },
  isDate: {
    en: '{field} must be a valid date',
    ar: 'يجب أن تكون قيمة {field} تاريخًا صالحًا',
  },
  isDateString: {
    en: '{field} must be a valid date string',
    ar: 'يجب أن تكون قيمة {field} نصًا يمثل تاريخًا صالحًا',
  },
  isPositive: {
    en: '{field} must be a positive number',
    ar: 'يجب أن تكون قيمة {field} عددًا موجبًا',
  },
  isNegative: {
    en: '{field} must be a negative number',
    ar: 'يجب أن تكون قيمة {field} عددًا سالبًا',
  },
  min: {
    en: '{field} must meet the minimum value requirement',
    ar: 'يجب أن تحقق قيمة {field} الحد الأدنى المطلوب',
  },
  max: {
    en: '{field} must meet the maximum value requirement',
    ar: 'يجب ألا تتجاوز قيمة {field} الحد الأعلى المسموح',
  },
  minLength: {
    en: '{field} must meet the minimum length requirement',
    ar: 'يجب أن يحقق {field} الحد الأدنى للطول',
  },
  maxLength: {
    en: '{field} must meet the maximum length requirement',
    ar: 'يجب ألا يتجاوز {field} الحد الأعلى للطول',
  },
  length: {
    en: '{field} must have the required length',
    ar: 'يجب أن يكون طول {field} مطابقًا للطول المطلوب',
  },
  matches: {
    en: '{field} has an invalid format',
    ar: 'تنسيق {field} غير صالح',
  },
  arrayNotEmpty: {
    en: '{field} must contain at least one item',
    ar: 'يجب أن تحتوي {field} على عنصر واحد على الأقل',
  },
  arrayMinSize: {
    en: '{field} must contain at least the required number of items',
    ar: 'يجب أن تحتوي {field} على الحد الأدنى المطلوب من العناصر',
  },
  arrayMaxSize: {
    en: '{field} must not exceed the allowed number of items',
    ar: 'يجب ألا يتجاوز عدد عناصر {field} الحد الأقصى المسموح',
  },
  nestedValidation: {
    en: '{field} contains invalid nested data',
    ar: 'تحتوي {field} على بيانات داخلية غير صالحة',
  },
  whitelistValidation: {
    en: '{field} is not an allowed property',
    ar: 'الخاصية {field} غير مسموح بها',
  },
  unknownValue: {
    en: 'The provided value is invalid',
    ar: 'القيمة المدخلة غير صالحة',
  },
} as const satisfies Record<ValidationConstraintCode, LocalizedMessage>;

export const VALIDATION_FALLBACK_MESSAGE: LocalizedMessage = {
  en: 'The provided value is invalid',
  ar: 'القيمة المدخلة غير صالحة',
};
