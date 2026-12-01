import type { ValidationError } from 'class-validator';
import {
  VALIDATION_FALLBACK_MESSAGE,
  VALIDATION_MESSAGES,
  type ValidationConstraintCode,
} from '../constants/validation-messages.constant.js';
import type { FieldValidationError } from '../interfaces/error-response.interface.js';
import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';
import {
  cloneLocalizedMessage,
  isLocalizedMessage,
  readLocalizedValidationMetadata,
  type ValidationMessageParameters,
} from './localized-message.util.js';

const SAFE_CONSTRAINT_CODE = /^[A-Za-z][A-Za-z0-9_-]{0,79}$/u;

export function formatValidationErrors(
  errors: readonly ValidationError[],
): FieldValidationError[] {
  const formatted: FieldValidationError[] = [];

  for (const error of errors) {
    flattenValidationError(error, '', formatted);
  }

  return formatted.sort(compareValidationErrors);
}

export function copyFieldValidationErrors(
  errors: readonly FieldValidationError[],
): FieldValidationError[] {
  const copied: FieldValidationError[] = [];

  for (const error of errors) {
    if (!isRecord(error)) {
      continue;
    }

    const field = sanitizeValidationField(error.field);
    const code = sanitizeConstraintCode(error.code);
    const message = isLocalizedMessage(error.message)
      ? cloneLocalizedMessage(error.message)
      : cloneLocalizedMessage(VALIDATION_FALLBACK_MESSAGE);

    copied.push({ field, code, message });
  }

  return copied.sort(compareValidationErrors);
}

export function sanitizeValidationField(value: unknown): string {
  if (typeof value !== 'string') {
    return 'request';
  }

  const normalized = removeControlCharacters(value).trim();
  return normalized.length > 0 ? normalized.slice(0, 200) : 'request';
}

function flattenValidationError(
  error: ValidationError,
  parentPath: string,
  output: FieldValidationError[],
): void {
  const path = appendPath(parentPath, error.property);
  const children = error.children ?? [];
  const constraintEntries = Object.entries(error.constraints ?? {}).sort(
    ([left], [right]) => left.localeCompare(right),
  );

  if (constraintEntries.length === 0 && children.length === 0) {
    output.push({
      field: path,
      code: 'unknownValue',
      message: cloneLocalizedMessage(VALIDATION_FALLBACK_MESSAGE),
    });
  }

  for (const [rawCode] of constraintEntries) {
    const code = sanitizeConstraintCode(rawCode);
    const context = getConstraintContext(error.contexts, rawCode);
    output.push({
      field: path,
      code,
      message: resolveValidationMessage(code, path, context),
    });
  }

  for (const child of children) {
    flattenValidationError(child, path, output);
  }
}

function appendPath(parentPath: string, property: string): string {
  const segment = sanitizePathSegment(property);
  if (parentPath.length === 0) {
    return segment;
  }

  return /^\d+$/u.test(segment)
    ? `${parentPath}[${segment}]`
    : `${parentPath}.${segment}`;
}

function sanitizePathSegment(value: unknown): string {
  if (typeof value !== 'string') {
    return 'request';
  }

  const segment = removeControlCharacters(value).trim().slice(0, 80);
  return segment.length > 0 ? segment : 'request';
}

function sanitizeConstraintCode(value: unknown): string {
  return typeof value === 'string' && SAFE_CONSTRAINT_CODE.test(value)
    ? value
    : 'unknownValue';
}

function removeControlCharacters(value: string): string {
  return Array.from(value)
    .filter((character) => {
      const codePoint = character.codePointAt(0);
      return (
        codePoint === undefined || (codePoint > 0x1f && codePoint !== 0x7f)
      );
    })
    .join('');
}

function resolveValidationMessage(
  code: string,
  field: string,
  context: unknown,
): LocalizedMessage {
  const metadata = readLocalizedValidationMetadata(context);
  if (metadata.localizedMessage !== undefined) {
    return cloneLocalizedMessage(metadata.localizedMessage);
  }

  if (!isSupportedConstraint(code)) {
    return cloneLocalizedMessage(VALIDATION_FALLBACK_MESSAGE);
  }

  const templates = resolveDynamicTemplates(code, metadata.parameters);
  const fieldLabels = metadata.fieldLabel ?? { en: field, ar: field };

  return {
    en: substitute(
      templates.en,
      fieldLabels.en,
      code,
      metadata.parameters,
      'en',
    ),
    ar: substitute(
      templates.ar,
      fieldLabels.ar,
      code,
      metadata.parameters,
      'ar',
    ),
  };
}

function resolveDynamicTemplates(
  code: ValidationConstraintCode,
  parameters: ValidationMessageParameters | undefined,
): LocalizedMessage {
  const fallback = VALIDATION_MESSAGES[code];

  switch (code) {
    case 'min':
      return parameters?.minValue === undefined
        ? fallback
        : {
          en: '{field} must be greater than or equal to {parameter}',
          ar: 'يجب أن تكون قيمة {field} أكبر من أو تساوي {parameter}',
        };
    case 'max':
      return parameters?.maxValue === undefined
        ? fallback
        : {
          en: '{field} must be less than or equal to {parameter}',
          ar: 'يجب ألا تتجاوز قيمة {field} {parameter}',
        };
    case 'minLength':
      return parameters?.minLength === undefined
        ? fallback
        : {
          en: '{field} must contain at least {parameter} characters',
          ar: 'يجب ألا يقل طول {field} عن {parameter} أحرف',
        };
    case 'maxLength':
      return parameters?.maxLength === undefined
        ? fallback
        : {
          en: '{field} must contain no more than {parameter} characters',
          ar: 'يجب ألا يزيد طول {field} على {parameter} أحرف',
        };
    case 'length':
      return parameters?.exactLength === undefined
        ? fallback
        : {
          en: '{field} must contain exactly {parameter} characters',
          ar: 'يجب أن يتكون {field} من {parameter} أحرف بالضبط',
        };
    case 'arrayMinSize':
      return parameters?.minSize === undefined
        ? fallback
        : {
          en: '{field} must contain at least {parameter} items',
          ar: 'يجب أن تحتوي {field} على {parameter} عناصر على الأقل',
        };
    case 'arrayMaxSize':
      return parameters?.maxSize === undefined
        ? fallback
        : {
          en: '{field} must contain no more than {parameter} items',
          ar: 'يجب ألا يزيد عدد عناصر {field} على {parameter}',
        };
    case 'isEnum':
      return parameters?.allowedValues === undefined
        ? fallback
        : {
          en: '{field} must be one of the allowed values: {parameter}',
          ar: 'يجب أن تكون قيمة {field} إحدى القيم المسموح بها: {parameter}',
        };
    default:
      return fallback;
  }
}

function substitute(
  template: string,
  field: string,
  code: ValidationConstraintCode,
  parameters: ValidationMessageParameters | undefined,
  language: 'en' | 'ar',
): string {
  let result = template.replaceAll('{field}', field);
  const parameter = getSafeDynamicParameter(parameters, code, language);
  if (parameter !== undefined) {
    result = result.replaceAll('{parameter}', parameter);
  }
  return result;
}

function getSafeDynamicParameter(
  parameters: ValidationMessageParameters | undefined,
  code: ValidationConstraintCode,
  language: 'en' | 'ar',
): string | undefined {
  if (parameters === undefined) {
    return undefined;
  }

  let numericParameter: number | undefined;
  switch (code) {
    case 'min':
      numericParameter = parameters.minValue;
      break;
    case 'max':
      numericParameter = parameters.maxValue;
      break;
    case 'minLength':
      numericParameter = parameters.minLength;
      break;
    case 'maxLength':
      numericParameter = parameters.maxLength;
      break;
    case 'length':
      numericParameter = parameters.exactLength;
      break;
    case 'arrayMinSize':
      numericParameter = parameters.minSize;
      break;
    case 'arrayMaxSize':
      numericParameter = parameters.maxSize;
      break;
    default:
      break;
  }

  if (numericParameter !== undefined) {
    return String(numericParameter);
  }

  return code === 'isEnum'
    ? parameters.allowedValues?.join(language === 'ar' ? '، ' : ', ')
    : undefined;
}

function getConstraintContext(
  contexts: unknown,
  constraintCode: string,
): unknown {
  if (!isRecord(contexts)) {
    return undefined;
  }

  return contexts[constraintCode];
}

function isSupportedConstraint(code: string): code is ValidationConstraintCode {
  return Object.hasOwn(VALIDATION_MESSAGES, code);
}

function compareValidationErrors(
  left: FieldValidationError,
  right: FieldValidationError,
): number {
  return (
    left.field.localeCompare(right.field) || left.code.localeCompare(right.code)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
