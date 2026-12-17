# Gift card reservations

GiftCardReservation holds an amount/currency against one GiftCard for CheckoutSession/PriceQuote: card/checkout refs, exact amount, state, operation key, reserved/expiry/confirmed/released times and row version. Candidate states RESERVED, CONFIRMED, RELEASED, EXPIRED. Active holds are included in available balance.

Lock card then active reservation/ledger rows in stable order; compute ledger balance minus confirmed redemptions and active holds; atomically insert reservation if sufficient. Unique operation key prevents duplicate hold. Confirm once with the accepted Order and matching amount/currency; release after failure/expiry exactly once. A successful split tender uses explicit remaining Finance payment.

Reconcile ambiguous checkout/payment outcomes with Finance before reusing held value; expired reservations cannot confirm. OQ-FIN-001/003/004/007, OQ-MKT-001, OQ-SALES-002 and OQ-OPS-001/002 remain open.
