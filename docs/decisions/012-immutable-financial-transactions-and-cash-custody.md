# ADR 012: Immutable financial transactions and cash custody

- **Status:** Proposed for owner review
- **Date:** 2026-12-16
- **Scope:** Payment/refund facts, provider settlement comparison and cash custody ledger
- **Supersedes:** None

## Context

Payment attempts, captures, refunds, disputes, settlement payouts and physical cash custody describe different facts. Updating a single balance or conflating provider settlement/agent handover with customer payment obscures how money moved, creates duplicate totals and makes correction unauditable. BR-FIN-001 is approved; remaining financial and cash policies are open.

## Proposed decision

1. Separate Payment obligation, PaymentAttempt, immutable verified PaymentTransaction, PaymentAllocation, Refund, Dispute, Settlement and Reconciliation.
2. Treat a verified capture/collection as customer funds. Authorization is not collection. A provider settlement is not another customer payment. Fees, refunds, chargebacks and custody transfers are distinct facts.
3. Make posted transactions, cash collections/movements and historical approvals append-only. Correct by linked compensating records; never hard-delete or rewrite posted evidence.
4. Keep cash collection distinct from later custody transfer. An agent-to-branch handover moves custody and never creates a second receipt.
5. Derive balances and reconciliation from source records; any cached projection is rebuildable and transactionally maintained.
6. Retain branch, actor, source operation, reason and timestamp; do not infer legal liability, tax, revenue recognition or retention periods.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Mutable payment/cash balance as sole authority | Loses event lineage and makes duplicate/reversal investigation unreliable. |
| One transaction row per order state | Conflates authorization, capture, refund, chargeback and settlement. |
| Count handover as a new cash collection | Double-counts customer funds. |
| Edit a posted row to correct a mismatch | Erases what was originally observed; use a linked correction. |

## Consequences and gates

Append-only data improves audit/reconciliation but requires controlled correction workflows, immutability protections, retention decisions and report definitions. Currency/accounting scale, taxes, refunds, cash timing, discrepancy approval and record retention require OQ-FIN-001/002/005/006/007, OQ-AUD-001/002 and OQ-DATA-001.

## Related

- [Transaction and cash schemas](../database/payments-fulfillment/payment-transactions-schema.md)
- [Cash management](../database/payments-fulfillment/cash-management-architecture.md)
- [Reconciliation](../database/payments-fulfillment/payment-reconciliation-schema.md)
- [ADR 007 inventory ledger](007-ingredients-inventory-architecture.md)
