# Production Batch Steps

`ProductionBatchStep` snapshots one RecipeStep for one batch: Batch FK; source RecipeStep FK; step number/title/instruction digest; status `PENDING|READY|ACTIVE|PAUSED|COMPLETED|FAILED|SKIPPED_APPROVED`; planned/actual intervals; assigned workstation/equipment snapshots; notes/evidence reference; checkpoint template version; responsible actor; row_version. Unique `(batch_id,recipe_step_id,attempt_number)` so a retry can be represented without replacing a failed attempt.

Dependencies are derived from the batch's exact immutable RecipeVersion RecipeStepDependency edges and mapped to the corresponding ProductionBatchStep rows. Completion requires all predecessor attempts complete or an explicitly approved skip; no second editable dependency graph is stored. This immutable execution snapshot prevents later recipe edits changing historical instructions. Start/end use UTC instants and branch timezone context for planned local shift. Completion cannot pass a mandatory open quality checkpoint.

Retry creates a new attempt/event or rework batch; it never erases a failed step's evidence. Evidence stores restricted reference metadata, not arbitrary unsafe uploads. Index `(batch_id,status,step_number)` and scheduled interval. Trace FR-PROD-002; OQ-PROD-003/004; WF-011.
