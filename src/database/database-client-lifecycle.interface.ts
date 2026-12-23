export interface DatabaseClientLifecycle {
  connectAndVerify(): Promise<void>;
  disconnect(): Promise<void>;
}
