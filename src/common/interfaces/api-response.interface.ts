import type { LocalizedMessage } from './localized-message.interface.js';
import type { ResponseMeta } from './response-meta.interface.js';

export interface ApiSuccessResponse<T> {
  readonly success: true;
  readonly statusCode: number;
  readonly message: LocalizedMessage;
  readonly data: T;
  readonly meta: ResponseMeta;
}
