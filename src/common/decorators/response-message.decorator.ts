import { SetMetadata } from '@nestjs/common';
import type { CustomDecorator } from '@nestjs/common';
import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';
import { cloneLocalizedMessage } from '../utils/localized-message.util.js';

export const RESPONSE_MESSAGE_METADATA =
  'bakery:common:response-message' as const;

export function ResponseMessage(message: LocalizedMessage): CustomDecorator {
  const safeMessage = cloneLocalizedMessage(message);
  return SetMetadata(RESPONSE_MESSAGE_METADATA, safeMessage);
}
