# Checkout Validation

At submission, validate authenticated owner and expected cart version; active branch; every Product/Variant and Catalog configuration; option membership, cardinality, compatibility and customer text; current quote/price/currency; coupon eligibility; fulfillment method/address/slot; Inventory availability or Production capacity; and payment method eligibility through owning contracts. Recompute all totals server-side. Snapshot immutable commercial/product/customer/address inputs, claim resources idempotently, persist order and outbox event, then commit. External payment/notification calls occur after commit through recoverable contracts.

Do not silently discard an unavailable line, alter branch/options, change a fee, accept a stale total, or mark payment success from client input. If price changes, return a replacement quote and require acceptance before side effects. A saved address is not proof of delivery coverage. Pickup requires no delivery address. Detailed slot/capacity entities belong to later Fulfillment design.

Validation failures identify affected lines and remain auditable where needed without retaining secrets. Trace FR-SALES-004, BR-SALES-002, NFR-SEC-001/003, NFR-DATA-001, NFR-CONC-001/TX-001; OQ-SALES-002, OQ-INV-001..003, OQ-PROD-001/004, OQ-FUL-001..004, OQ-FIN-001..007.
