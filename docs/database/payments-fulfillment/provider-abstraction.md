# Provider-Independent Payment Interface

Finance defines a narrow adapter contract; provider-specific names, status codes, payloads and URLs remain inside its adapter. Illustrative TypeScript only:

```typescript
type Money = { amount: string; currency: string };
interface PaymentProviderPort {
  createSession(input: { operationId: string; merchantReference: string; amount: Money; returnReference: string }): Promise<{ providerReference: string; hostedUrl?: string; expiresAt?: string }>;
  getStatus(input: { providerReference: string }): Promise<{ state: string; amount?: Money; providerTransactionReference?: string }>;
  authorize?(input: { operationId: string; providerReference: string; amount: Money }): Promise<ProviderOperationResult>;
  capture?(input: { operationId: string; providerReference: string; amount: Money }): Promise<ProviderOperationResult>;
  void?(input: { operationId: string; providerReference: string }): Promise<ProviderOperationResult>;
  refund?(input: { operationId: string; providerTransactionReference: string; amount: Money }): Promise<ProviderOperationResult>;
  verifyWebhook(input: { rawBody: Uint8Array; headers: Record<string, string> }): Promise<VerifiedProviderEvent>;
  getSettlement?(input: { settlementReference: string }): Promise<ProviderSettlementReport>;
}
```

Every optional operation is advertised by the selected ProviderAccount capability, not assumed. `operationId` is stable internal idempotency; provider idempotency key is a distinct provider-scoped value. Never blindly retry an ambiguous outcome: query provider status where supported, otherwise quarantine/reconcile. Amount, currency, merchant reference and order association are revalidated before a verified result changes a financial fact. No implementation interface file is created.

Capture/authorization and refund timing remain open (OQ-FIN-003/004/007). Use hosted checkout/tokenization where available; no card data is returned to application storage. Trace FR-FIN-003/005, BR-FIN-002/003/004.
