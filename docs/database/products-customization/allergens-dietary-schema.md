# Allergen Assessments and Dietary Claims

> **Status: Proposed cautious assessment model.** No row absence is interpreted as allergen-free, and no dietary-safety guarantee is inferred from editorial tags.

## Entities: `Allergen` and scoped `ProductAllergen`

`Allergen` (`allergens`) is a controlled bilingual catalogue: UUID PK, unique stable `allergen_code`, English name, optional Arabic name/description, ACTIVE/ARCHIVED status, timestamps. It is catalog metadata, not a medical diagnosis. Codes and allowed list require food-safety/owner review; no allergen seed list is added here.

`ProductAllergen` (`product_allergens`) is one normalized assessment association usable at product, variant, or configured option-value scope:

| Column | Type / nullability | Purpose |
| --- | --- | --- |
| `id` | uuid PK | Assessment row. |
| `product_id` | uuid NOT NULL FK | Ownership context and composite integrity. |
| `configuration_version_id` | uuid NOT NULL FK | Exact published/draft configuration evaluated. |
| `scope_type` | text NOT NULL | PRODUCT, VARIANT, or OPTION_VALUE. |
| `product_variant_id` | uuid NULL composite FK | Set only for VARIANT scope. |
| `product_option_value_id` | uuid NULL composite FK | Set only for OPTION_VALUE scope. |
| `allergen_id` | uuid NOT NULL FK | Controlled allergen assessed. |
| `assessment_status` | text NOT NULL | CONTAINS, POSSIBLE_CROSS_CONTACT, UNKNOWN, VERIFIED_ABSENT. |
| `evidence_source` | text NOT NULL | Controlled source such as RECIPE_REVIEW, SUPPLIER, PROCESS_REVIEW, OWNER_ATTESTATION; final list TBD. |
| `reviewed_by_user_id` | uuid NULL FK to `users.id` | Responsible reviewer. |
| `reviewed_at` | timestamptz NULL | UTC review instant. |
| `notes` | varchar(500) NULL | Restricted, non-sensitive explanation; no free-form medical/customer data. |
| `created_at` | timestamptz NOT NULL | UTC record instant. |

## Scope integrity and lifecycle

Exactly one target scope is required: PRODUCT has neither child FK; VARIANT has product_variant_id only; OPTION_VALUE has product_option_value_id only. Composite FKs verify that the variant/option value and configuration version belong to the same product. ProductAllergen references the exact ProductConfigurationVersion; edits produce new assessments in a new draft version, never mutate a published assessment in place. Allergen/user FKs use `ON DELETE RESTRICT`.

Conditional unique indexes prevent duplicate `(version, allergen)` product rows, `(version, variant, allergen)` variant rows, and `(version, option value, allergen)` option-value rows. Index version/scope/target for published allergen output. `assessment_status` and `evidence_source` are constrained; VERIFIED_ABSENT requires reviewer and evidence timestamp/source. An empty assessment set means **unassessed/unknown**, not “contains none.” A consumer must never label the product allergen-free because no rows exist.

At quote display, the future pricing/order flow conservatively aggregates product, selected variant, and all selected option-value assessments: CONTAINS or POSSIBLE_CROSS_CONTACT remains visible; UNKNOWN remains unknown; one VERIFIED_ABSENT child cannot override a positive/unknown parent or ingredient/process source. Phase 4.7 now documents recipe substitution and quality boundaries, but it does not define ingredient allergen composition or certify food safety; those sources still require qualified owner policy. Catalog does not promise safe preparation from user dietary notes.

Dietary categories such as eggless are claims requiring a defined evidence owner and lifecycle. They are not inferred from tags or the absence of allergen rows. If dietary claims are approved, add a typed, evidence-bearing classification rather than a free-form label. Access to unpublished assessment notes is staff-scoped and audited; customer output is limited to reviewed public status. Retention and legal exposure follow OQ-DATA-001/OQ-AUD-001/002.

**Trace:** FR-CAT-001/003/006; BR-ORG-002; NFR-SEC-003/004; OQ-ADM-001, OQ-PROD-001, OQ-DATA-001, OQ-AUD-001/002.
