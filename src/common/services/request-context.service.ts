import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import type { RequestContext } from '../interfaces/request-context.interface.js';

@Injectable()
export class RequestContextService {
  private readonly storage = new AsyncLocalStorage<RequestContext>();

  run<T>(context: RequestContext, callback: () => T): T {
    const isolatedContext = Object.freeze({ ...context });
    return this.storage.run(isolatedContext, callback);
  }

  getContext(): RequestContext | undefined {
    const context = this.storage.getStore();
    return context === undefined ? undefined : Object.freeze({ ...context });
  }

  getRequestId(): string | undefined {
    return this.storage.getStore()?.requestId;
  }
}
