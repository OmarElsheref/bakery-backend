# Recipe Scaling

`Scaling Factor = Required Output / Nominal Recipe Output`.

For an explicitly linear line, `Scaled Input = Versioned Input * Scaling Factor`. Use exact decimal and snapshot nominal quantity/unit, conversion version, factor, scaled base quantity and rounding rule on the plan/batch. Never use binary float. `RecipeScalingRule` is effective-dated per RecipeVersion and may define allowed output ranges, batch increments, fixed batches, a linear interval or reviewed non-linear exception. Constraints prevent a scale outside min/max or incompatible step.

Discrete eggs/packaging, oven load, leavening, decoration time, fixed setup/cleaning, minimum batch and cooling may not scale linearly. If no approved rule exists, block automated scaling and request manual review. Rounding increment/mode is explicit and remains open under OQ-INV-006; rounded display never authorizes extra issue.

Production time derives from approved setup plus batch count/resource duration only when configured; capacity check evaluates each bottleneck. Cost is calculated from actual material/labor/equipment basis, not only multiplied by output factor. Release validates non-overlapping rules and boundary cases; a batch records selected rule and factor. Trace FR-PROD-001/003; OQ-PROD-003/004 and OQ-INV-006.
