# Procurement and Finance Integration

> **Status: Boundary proposal.** No supplier invoice, accounts payable, tax engine, settlement, credit note, refund, or accounting ledger is modeled here.

## Ownership split

Procurement owns what was requested, which supplier and terms were approved, what the supplier committed to, what arrived, what was inspected/accepted/rejected, and what discrepancy/return was raised. Finance owns supplier invoice record, payable liability, tax/accounting treatment, three-way match result, credit note/refund, payment execution and settlement ledger. Inventory owns the cost/stock valuation method and quantity movement; landed-cost policy crosses Finance/Inventory and is still open.

The committed PurchaseOrderRevision snapshots price, discounts, shipping and any tax amount explicitly present in the agreed commercial proposal. This is evidence of proposed/committed terms, not proof of an invoice or final payable. No tax rate, recoverability, tax treatment, exchange rate, due-date algorithm, or supplier balance is derived from Supplier.default_payment_terms.

## Three-way match (future Finance workflow)

Finance may compare:

1. **PO commitment:** exact committed revision, line quantity, unit, negotiated price/currency, shipping/discount/tax term snapshot.
2. **Goods receipt:** final accepted quantity and inspection/discrepancy/lot evidence; rejected and pending amounts are distinct.
3. **Supplier invoice:** Finance-owned invoice line and totals/taxes/due terms.

Do not assume payable equals accepted quantity × PO price. Contract terms, tax, freight, returns, credit notes, deposits, FX, tolerance, invoice timing and landed costs can change it. Differences become Finance match exceptions and may reference a Procurement ReceiptDiscrepancy; neither domain rewrites the source document. Supplier invoice attachments belong to Finance even if PO revision metadata includes an opaque cross-domain reference later.

## Data and transaction boundary

PurchaseOrderRevision and GoodsReceipt IDs are stable references Finance can consume. A Finance foreign key can be added after Finance's schema and ownership are reviewed; this phase does not invent it. A successful Inventory receipt is not payment. Dispatching a PurchaseReturn is not a credit note; `PurchaseReturn.SETTLED` requires an explicit Finance-owned settlement reference/status contract. Payment tokens/bank details stay in protected Finance/provider secret boundaries, never Supplier fields.

Currency scale/rounding, taxable basis, invoice requirements, payment terms, supplier credits/refunds, deposit treatment, FX and landed-cost allocation remain unresolved in OQ-FIN-001..007 and OQ-INV-005. No legal retention is inferred.

**Trace:** FR-PROC-002..004; BR-INV-012; BR-AUD-001; WF-008/009; OQ-PROC-001/002, OQ-INV-005, OQ-FIN-001..007, OQ-AUD-001/002.

