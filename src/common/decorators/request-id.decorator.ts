import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { getRequestIdFromRequest } from '../utils/request-id.util.js';

export const RequestId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string | undefined => {
    if (context.getType() !== 'http') {
      return undefined;
    }

    const request: unknown = context.switchToHttp().getRequest();
    return getRequestIdFromRequest(request);
  },
);
