# Recipe Versions

`RecipeVersion` -> `recipe_versions`: UUID PK; Recipe FK; `version_number integer`; lifecycle status; primary-output summary quantity/unit; expected yield only with a defined denominator; preparation, processing and cooling minutes; min/max batch quantity and unit; scaling policy; effective-from/to instants; author/reviewer/approver User FKs; release timestamp; revision notes; row_version and UTC timestamps. Unique `(recipe_id,version_number)`. Positive output, ordered batch limits, nonnegative durations, valid yield and `effective_to > effective_from` checks.

Canonical outputs live in RecipeOutput. Summary quantities on RecipeVersion are validated projections of its primary output; they must not create a divergent source of truth. If multiple outputs have no common unit/basis, omit a single yield percentage and preserve exact output rows.

Batch and approved order item pin the exact version. Version composition, steps, conversions and rules freeze at release. Correction creates a new version. Lifecycle status is a controlled projection supported by immutable RecipeVersionLifecycleEvent rows; supersession may close effective metadata once but never rewrites content or a batch reference.

Release locks the parent Recipe, validates ownership, units, BOM cycles and sibling effective intervals. Overlap is prevented by exclusion constraint or serialized check; alternative Recipe families may overlap and still require explicit selection. FKs RESTRICT. Index `(recipe_id,version_number DESC)`, status/effective interval, and output inventory lookup. Retention of released versions is historical; legal period remains TBD. Trace: FR-PROD-001 PROPOSED, FR-PROD-005 TBD; BR-PROD-003; OQ-PROD-002/OQ-INV-006 OPEN.
