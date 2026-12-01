import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';

export interface ValidationMessageParameters {
  minValue?: number;
  maxValue?: number;
  minLength?: number;
  maxLength?: number;
  exactLength?: number;
  minSize?: number;
  maxSize?: number;
  allowedValues?: readonly (string | number)[];
}

export interface LocalizedValidationMetadata {
  localizedMessage?: LocalizedMessage;
  fieldLabel?: LocalizedMessage;
  parameters?: ValidationMessageParameters;
}

export interface SafeLocalizedValidationMetadata {
  localizedMessage?: LocalizedMessage;
  fieldLabel?: LocalizedMessage;
  parameters?: ValidationMessageParameters;
}

export function isLocalizedMessage(value: unknown): value is LocalizedMessage {
  if (!isRecord(value)) {
    return false;
  }

  return (
    Object.hasOwn(value, 'en') &&
    Object.hasOwn(value, 'ar') &&
    typeof value.en === 'string' &&
    value.en.trim().length > 0 &&
    typeof value.ar === 'string' &&
    value.ar.trim().length > 0
  );
}

export function assertLocalizedMessage(
  value: unknown,
): asserts value is LocalizedMessage {
  if (!isLocalizedMessage(value)) {
    throw new TypeError(
      'A localized message must include non-empty English and Arabic strings.',
    );
  }
}

export function cloneLocalizedMessage(value: unknown): LocalizedMessage {
  assertLocalizedMessage(value);
  return { en: value.en, ar: value.ar };
}

export function localizedValidationContext(
  metadata: LocalizedValidationMetadata,
): Record<string, unknown> {
  const context: Record<string, unknown> = {};

  if (metadata.localizedMessage !== undefined) {
    context.localizedMessage = cloneLocalizedMessage(metadata.localizedMessage);
  }

  if (metadata.fieldLabel !== undefined) {
    context.fieldLabel = cloneLocalizedMessage(metadata.fieldLabel);
  }

  if (metadata.parameters !== undefined) {
    context.parameters = { ...metadata.parameters };
  }

  return context;
}

export function readLocalizedValidationMetadata(
  value: unknown,
): SafeLocalizedValidationMetadata {
  if (!isRecord(value)) {
    return {};
  }

  const metadata: SafeLocalizedValidationMetadata = {};

  if (isLocalizedMessage(value.localizedMessage)) {
    metadata.localizedMessage = cloneLocalizedMessage(value.localizedMessage);
  }

  if (isLocalizedMessage(value.fieldLabel)) {
    metadata.fieldLabel = cloneLocalizedMessage(value.fieldLabel);
  }

  const parameters = readValidationMessageParameters(value.parameters);
  if (parameters !== undefined) {
    metadata.parameters = parameters;
  }

  return metadata;
}

function readValidationMessageParameters(
  value: unknown,
): ValidationMessageParameters | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const parameters: ValidationMessageParameters = {};
  const numericKeys = [
    'minValue',
    'maxValue',
    'minLength',
    'maxLength',
    'exactLength',
    'minSize',
    'maxSize',
  ] as const;

  for (const key of numericKeys) {
    const candidate: unknown = value[key];
    if (typeof candidate === 'number' && Number.isFinite(candidate)) {
      parameters[key] = candidate;
    }
  }

  const allowedValues: unknown = value.allowedValues;
  if (Array.isArray(allowedValues)) {
    const safeValues = allowedValues.slice(0, 10).filter(isSafeAllowedValue);
    if (safeValues.length > 0) {
      parameters.allowedValues = safeValues;
    }
  }

  return Object.keys(parameters).length > 0 ? parameters : undefined;
}

function isSafeAllowedValue(value: unknown): value is string | number {
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }

  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= 60 &&
    !hasControlCharacters(value)
  );
}

function hasControlCharacters(value: string): boolean {
  for (const character of value) {
    const codePoint = character.codePointAt(0);
    if (codePoint !== undefined && (codePoint <= 0x1f || codePoint === 0x7f)) {
      return true;
    }
  }

  return false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
