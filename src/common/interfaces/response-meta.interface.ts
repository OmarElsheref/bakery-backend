import type { PaginationMeta } from './pagination.interface.js';

export interface BaseResponseMeta {
  readonly timestamp: string;
  readonly path: string;
  readonly requestId: string;
}

export interface ResponseMeta extends BaseResponseMeta {
  readonly pagination?: PaginationMeta;
}
