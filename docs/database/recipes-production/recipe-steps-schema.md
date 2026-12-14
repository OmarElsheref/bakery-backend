# Recipe Steps and Dependencies

`RecipeStep` (`recipe_steps`) fields: UUID, RecipeVersion FK, step number, bilingual title, instructions, kind (`PREPARATION`, `ACTIVE_PROCESSING`, `WAITING`, `COOLING`, `INSPECTION`, `PACKAGING`), expected duration, optional WorkstationType, required ProductionCapability references; employee skill codes remain an unresolved forward dependency because Organization has no skill catalogue, optional quality-template version, parallel eligibility and timestamps. Unique `(version,step_number)`.

`RecipeStepDependency` stores predecessor and successor RecipeStep FKs, candidate `FINISH_TO_START` dependency, unique pair, and no-self check. At release, validate both belong to the same version and recursively reject cycles. Sequential and parallel steps are allowed; no global workflow is hardcoded.

`RecipeStepMaterial` associates a BOM line to a step with planned base quantity and use sequence. A material line can be split across steps. Release verifies step quantities reconcile to the RecipeIngredient requirement under the selected staged-use rule. These joins avoid copying units/items into step instructions.

Released step content is immutable. ProductionBatchStep records actual execution separately; retry/failure evidence is preserved. Recursive constraints need serialized application validation/trigger, not a row CHECK. Index version/step number and predecessor/successor. Trace FR-PROD-001/002; WF-010/011; OQ-PROD-002..004.
