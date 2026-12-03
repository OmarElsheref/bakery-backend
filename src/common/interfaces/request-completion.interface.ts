export interface RequestCompletion {
  readonly requestId: string;
  readonly method: string;
  readonly path: string;
  readonly statusCode: number;
  readonly durationMs: number;
  readonly outcome: 'completed' | 'aborted';
  readonly slow: boolean;
  readonly stream: boolean;
}

export interface RequestCompletionLogger {
  logRequestCompletion(completion: RequestCompletion): void;
}
