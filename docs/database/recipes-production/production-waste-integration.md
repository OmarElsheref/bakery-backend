# Production Waste Integration

Inventory Waste is the authoritative stock-disposal record. Production creates no second waste balance or duplicate physical ledger. Phase 4.6 InventoryWasteRecord may reference a typed production batch/source; Production reports the process context and can link to that record.

Distinguish: (1) preparation/process loss already included in issued and actual consumed input, with a production loss quantity/reason snapshot and no extra stock decrement; (2) unused material returned, which posts a positive Inventory movement to the original lot/location; (3) unissued spoiled/rejected stock, which posts one InventoryWasteRecord and Inventory operation; (4) rejected production output, which remains in a non-available quality state until disposition/disposal. A single quantity may not be deducted as both consumption and waste.

Normal versus abnormal loss, approval thresholds, financial recognition and scrap recoverability are open accounting/operations policies. Each physical disposal requires Inventory authorization and unique posting key; Production references the operation and preserves batch/input/output trace. Partial failure recovers through reconciliation, not a second disposal. Trace FR-PROD-002/003, FR-INV-003/004, BR-INV-010, BR-PROD-002, OQ-PROD-002, OQ-INV-004/005.
