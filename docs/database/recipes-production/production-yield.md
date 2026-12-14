# Production Yield

Quantities are compared only within the same RecipeOutput and normalized base UOM. For each output:

- `Output variance = actual produced - expected planned quantity`.
- `Yield vs plan percent = accepted quantity / planned target * 100` when planned > 0.
- `Actual realization percent = actual produced / theoretical target * 100` when theoretical > 0.
- `Quality acceptance rate = accepted / inspected quantity * 100` when inspected > 0.
- `Rejection rate = rejected / inspected quantity * 100` when inspected > 0.

Show missing denominators as N/A, not zero. Reconcile produced = accepted + rejected + quarantined + pending disposition; accepted <= produced. Rework output is reported separately and is not silently added to first-pass yield. Do not classify unfinished batches or unreturned input as waste.

For multiple outputs, report each RecipeOutput independently; do not add KG, piece and tray. Roll up weighted rates from summed numerators/denominators rather than averaging percentages. Any `expected_yield_percent` must name its theoretical denominator on the released version. Trace FR-PROD-002; BR-PROD-002; OQ-PROD-002.
