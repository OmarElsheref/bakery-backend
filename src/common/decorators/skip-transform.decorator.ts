import { SetMetadata } from '@nestjs/common';
import type { CustomDecorator } from '@nestjs/common';

export const SKIP_TRANSFORM_METADATA =
  'bakery:common:skip-success-transform' as const;

export function SkipTransform(skip = true): CustomDecorator {
  return SetMetadata(SKIP_TRANSFORM_METADATA, skip);
}
