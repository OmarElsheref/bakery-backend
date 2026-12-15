# Product-Specific Custom Fields

> **Status: Proposed field definitions only.** Customer-entered answers belong to Sales Cart/Order data described in [Phase 4.8](../cart-orders-pricing/cart-item-options-schema.md), not Catalog configuration.

## ProductCustomField

`ProductCustomField` (`product_custom_fields`) defines a typed prompt for one `ProductConfigurationVersion`. Proposed attributes: `id uuid PK`; `configuration_version_id uuid NOT NULL`; stable `field_code varchar(64)` unique within the version; `field_type text NOT NULL` candidate `SHORT_TEXT`, `LONG_TEXT`, `BOOLEAN`; `label_en` required and `label_ar` optional; optional bilingual placeholder/help; `is_required boolean NOT NULL DEFAULT false`; optional `max_length integer`; `display_order integer NOT NULL DEFAULT 0`; `is_available boolean NOT NULL DEFAULT true`; optional `price_adjustment numeric(19,4)` candidate only and optional pricing basis; UTC timestamps. Checks require nonblank code/English label, nonnegative display order, positive max length for text, no text length on BOOLEAN, no price basis without adjustment, and known field type.

Use a unique `(configuration_version_id, field_code)` and a version FK with `ON DELETE RESTRICT`. A partial or composite unique index supports deterministic order only if tie-free ordering is an owner requirement; otherwise sort `(display_order, field_code)`. No actual inscription, dietary request, Boolean answer, or chef note is stored in this entity.

## Type and validation model

- `SHORT_TEXT` is intended for concise personalization such as a cake inscription.
- `LONG_TEXT` is a bounded note requiring owner-defined limit and data-retention rules.
- `BOOLEAN` is a yes/no input where omission semantics are explicit.

Do not add arbitrary field types or a JSON answer bag in this phase. The future order/cart design must define typed value storage or a validated snapshot representation, actor access, retention, deletion/anonymization, and output escaping. Chef notes and dietary requests can reveal sensitive information; collect only when a real fulfillment purpose, access policy, and retention rule exist. Customer-entered content is untrusted and must be size-limited and safely rendered.

## Unicode length policy

The 32-character inscription in the cake brief is an example for that cake only; OQ-CAT-003 is open. Do not set a global 32-character database default. A user-perceived character may be a multi-code-point grapheme (emoji, combining marks, joined scripts). Proposed validation: normalize to Unicode NFC, count extended grapheme clusters, reject disallowed control characters, and separately cap UTF-8 bytes for storage/transport. Pin the Unicode version in the implementation runtime and test Arabic combining marks and emoji. PostgreSQL `char_length` counts characters/code points rather than extended grapheme clusters, so it is a storage safeguard, not the user-facing policy. Product-specific `max_length` is configuration, not a universal rule.

If custom-field price adjustments are approved, price them with the same exact currency and pricing-basis rules as add-ons. Do not permit a negative total; discounts belong to Promotions/Sales. No price adjustment is proposed for the reference inscription.

**Trace:** FR-CAT-004/009; BR-PRC-008; SCR-009; WF-004; OQ-CAT-003, OQ-SALES-002.

