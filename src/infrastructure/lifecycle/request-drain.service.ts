import { Injectable } from '@nestjs/common';
import type { Response } from 'express';

@Injectable()
export class RequestDrainService {
  private activeResponses = 0;
  private readonly idleWaiters = new Set<() => void>();
  private draining = false;

  get isDraining(): boolean {
    return this.draining;
  }

  get activeCount(): number {
    return this.activeResponses;
  }

  beginDraining(): void {
    this.draining = true;
    if (this.activeResponses === 0) {
      this.resolveIdleWaiters();
    }
  }

  track(response: Response): void {
    this.activeResponses += 1;
    let completed = false;
    const release = (): void => {
      if (completed) {
        return;
      }
      completed = true;
      this.activeResponses = Math.max(0, this.activeResponses - 1);
      if (this.activeResponses === 0) {
        this.resolveIdleWaiters();
      }
    };

    response.once('finish', release);
    response.once('close', release);
  }

  waitUntilIdle(): Promise<void> {
    if (this.activeResponses === 0) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      this.idleWaiters.add(resolve);
    });
  }

  private resolveIdleWaiters(): void {
    for (const resolve of this.idleWaiters) {
      resolve();
    }
    this.idleWaiters.clear();
  }
}
