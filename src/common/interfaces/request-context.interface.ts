export interface RequestContext {
  readonly requestId: string;
  readonly method: string;
  readonly path: string;
  readonly startedAt: number;
}
