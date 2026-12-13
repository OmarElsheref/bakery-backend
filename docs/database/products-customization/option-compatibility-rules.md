# Typed Option Compatibility Rules

> **Status: Proposed bounded rule data.** This is a data model and validation plan, not an implemented rule engine.

## ProductOptionRule

`ProductOptionRule` (`product_option_rules`) describes one deterministic condition within a single `ProductConfigurationVersion`. Proposed fields: `id uuid PK`; `configuration_version_id uuid NOT NULL`; source group/value selector (at least one); target group/value selector (at least one); `rule_type text NOT NULL`; optional `quantity_limit integer`; optional bilingual `message_en/message_ar`; `is_active boolean NOT NULL DEFAULT true`; display/evaluation order; UTC create/update timestamps. Candidate rule types are `REQUIRES`, `EXCLUDES`, `ENABLES`, `DISABLES`, and `LIMITS_QUANTITY`. Checks constrain known types, positive quantity limits only for `LIMITS_QUANTITY`, and reject identical source/target selectors where they make a self-rule. All selector FKs are composite and version-scoped so a rule cannot cross product/configuration boundaries.

Examples: `HAZELNUT_PRALINE REQUIRES SIZE_8_IN`, `SPARKLER EXCLUDES CHILDREN_THEME`, or `GIFT_WRAP LIMITS_QUANTITY 1`. Prefer group/value selectors normalized into nullable FK columns over a free-form expression string. Never evaluate user-provided code, SQL, JavaScript, regular expressions, or arbitrary JSON.

## Deterministic semantics

The future evaluator should take an immutable configuration version and a normalized set of selections. It validates, in order: (1) every selection belongs to the version and is available; (2) quantity bounds and per-group cardinality; (3) all `REQUIRES` and `EXCLUDES`; (4) whether selection turns `ENABLES`/`DISABLES` targets on or off; (5) min/max after disabled values are removed; and (6) computed price under the configured basis. Define evaluation order as set-based rather than rule insertion order wherever possible. If order is required for explanation, use stable `display_order` then ID and make it non-authoritative for truth.

An `EXCLUDES` conflict always makes the submitted configuration invalid. An `ENABLES` rule cannot override an explicit `DISABLES` or unavailable value; contradictory rules cause publication failure. Multiple active rules with impossible requirements, unreachable defaults, contradictory limits, or dependency cycles are rejected by publication validation. Pairwise cycles may be valid only when logically satisfiable; implementer must distinguish graph cycles from contradiction rather than reject all cycles blindly. Bound the rule vocabulary and graph traversal; no recursive arbitrary predicates.

## Constraints and lifecycle

FKs from rule to version and selected entities are `ON DELETE RESTRICT`; published rules remain immutable through configuration versioning. A database check can enforce valid field combinations for each `rule_type`, but semantic satisfiability and cross-row contradictions require transaction-level application validation and adversarial tests later. Index `(configuration_version_id, is_active, rule_type)` for loading the bounded rules. Avoid adding indexes on every selector absent measured access paths.

Customer-facing messages are optional, bilingual, and must not expose internal rule identifiers. A configuration must remain deterministic even when a translated message is missing; the API localization layer supplies an existing `LocalizedMessage` contract where appropriate. No customer selections are retained here.

**Trace:** FR-CAT-004/008; BR-PRC-002/003/004; WF-004; SCR-009; OQ-CAT-002.

