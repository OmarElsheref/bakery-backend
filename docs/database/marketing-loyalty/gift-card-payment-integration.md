# Gift card and payment integration

Gift-card purchase, activation, redemption and refund are future capabilities. Phase 4.9 Finance remains owner of Payment, PaymentTransaction, PaymentAllocation and Refund. Gift Card owns card identity, stored-value ledger and reservation. This phase proposes typed owner contracts only; it does not modify Finance runtime or schema.

**Purchase:** Sales confirms a dedicated gift-card order line; Finance records verified customer payment. Gift Card activates only after a typed Finance success reference. **Redemption:** Gift Card reserves and consumes value with an immutable GiftCardTransaction; Finance receives a typed stored-value tender fact/reference for Payment allocation. The two records represent different owner facts—card balance reduction and order tender—not duplicate source amounts. Each operation has one idempotency identity and exact amount/currency.

Partial gift-card tender plus cash/online remainder is split tender and is not approved by default. A refund credits original gift card only when approved; return to another method requires explicit policy and Finance action. Gift-card balance cannot buy another gift card unless expressly permitted. Never count issue and later redemption as two merchandise sales. No circular purchases or customer API exposes secret codes.

Open gates: legal treatment, denomination/currency, expiry, split-tender, activation timing, partial redemption, order cancellation/refund, points earning on gift-card purchase/funding, reconciliation and accounting. OQ-FIN-001/002/003/004/007, OQ-MKT-002 and OQ-SALES-003 remain open.
