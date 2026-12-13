# Illustrative Cake Configuration and Pricing

> **Fixture-level example only.** These values come from BR-PRC-008 and SCR-009 examples. They are not approved global policy, database seed rows, or application constants. EGP is not a confirmed production currency.

## Illustrative configuration

Product: `CUSTOM_CAKE` (commercial type `CUSTOMIZABLE`). Product has one `SIZE` variant-defining group and optional `FILLING`, `ADD_ON`, and `INSCRIPTION` inputs. Stable sellable variants represent sizes because size may affect recipe, inventory, or operational identity:

| Variant | Illustrative configured price |
| --- | ---: |
| 6-inch | EGP 780.00 |
| 8-inch | EGP 1,020.00 (= 780 + 240) |
| 10-inch | EGP 1,300.00 (= 780 + 520) |

This model stores each full variant price in `ProductPriceHistory`. If the size mapping is variant-defining, its ordinary option adjustment is zero; otherwise the base/delta design would be different and must not be combined with the full variant prices. The example chooses variant pricing to prevent double charge.

| Selection | Example adjustment | Proposed illustrative basis |
| --- | ---: | --- |
| Caramel Ganache | EGP 0 | PER_UNIT |
| Hazelnut Praline | EGP 60 | PER_UNIT |
| Sparkler Candle | EGP 45 | PER_UNIT |
| Handwritten Calligraphy Card | EGP 35 | PER_LINE |
| Satin Ribbon Gift Packaging | EGP 65 | PER_UNIT |
| Inscription | EGP 0 | No charge |

The basis assignments are assumptions solely to demonstrate calculations and directly answer the unresolved OQ-CAT-001. The 32-character inscription limit is scoped to this example only; OQ-CAT-003 remains open.

## Worked examples

1. **One 8-inch cake, hazelnut, candle, card, ribbon:** `1,020 + 60 + 45 + 35 + 65 = EGP 1,225`.
2. **Two identical 8-inch cakes, each with hazelnut and candle, plus one calligraphy card per line:** `2 × (1,020 + 60 + 45) + 35 = EGP 2,285`. Here quantity multiplies `PER_UNIT`; card is charged once by the chosen `PER_LINE` assumption.
3. **Two 10-inch cakes, each with candle and one hazelnut filling; one card on the line:** `2 × (1,300 + 45 + 60) + 35 = EGP 2,845`.
4. **Multiple selected occurrences:** if an option allows two distinct decoration selections at EGP 20 each with `PER_SELECTION`, product quantity 2 gives `20 × 2 selections × 2 units = EGP 80`. Whether repeated same-value selection is permitted is not assumed.

These values exclude promotions, tax, loyalty redemption, delivery, payment fees, and inventory/production effects. Final accepted charge and labels must be snapshotted in the later Order domain. A quote should be recalculated server-side against a current version and price; when a cart price expires or changes, OQ-SALES-002 defines the eventual user experience.

## Table mapping

`Product` holds catalog identity; `ProductConfigurationVersion` holds the published option set; `ProductVariant` holds SKU/size identity; `ProductVariantValue` connects 6/8/10-inch choices; `ProductPriceHistory` stores 780/1,020/1,300 with currency and effective windows; `ProductOptionGroup` sets filling/add-on cardinality; `ProductOptionValue` maps selections and adjustment basis; `ProductCustomField` defines inscription validation; `ProductAllergen` assesses product/variant/selected-value allergen state. No customer-selected values or seed rows are added in this design phase.

**Trace:** FR-CAT-004/005/009; BR-PRC-001/004/006/007/008; WF-004; SCR-009; OQ-CAT-001..003, OQ-SALES-001/002, OQ-FIN-001.

