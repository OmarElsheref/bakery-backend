# Worked Production Examples

> All quantities, dates, rates, currencies, thresholds and limits below are fictional illustrations, not approved policy or seed data.

Each example records context/calculation, affected entities, transaction boundary, expected outcome, protected invariant and trace. Production endpoints are not implemented.

## 1. Creating a chocolate cake recipe

- **Context / illustrative records:** Draft Recipe CHOC-CAKE with a primary chocolate-cake InventoryItem output and versioned flour, cocoa, egg and sugar input lines; no seed rows are created.
- **Transaction / outcome / invariant:** One draft transaction creates Recipe, RecipeVersion, BOM lines, outputs and steps, validating InventoryItem/UOM ownership. Outcome: draft remains unselectable; no stock changes. Invariant: one owner and exact units; trace FR-PROD-001.
- **Affected entities:** Recipe, RecipeVersion, RecipeIngredient, RecipeOutput, RecipeStep.
- **Trace:** FR-PROD-001; BR-PROD-001; WF-010.

## 2. Releasing recipe version 1

- **Context / illustrative records:** Version 1 uses a fictional 1 cake target and illustrative quantities. Author submits; a separate reviewer approves.
- **Transaction / outcome / invariant:** Lock Recipe, validate conversions/output/steps/BOM graph, then append approval and release events with digest. Outcome: future orders may explicitly pin v1. Invariant: no partial release or unauthorized mutation; WF-010.
- **Affected entities:** RecipeVersionLifecycleEvent, RecipeVersion, RecipeIngredient/Output/Step, User.
- **Trace:** FR-PROD-001; BR-PROD-003; WF-010; NFR-DATA-002.

## 3. Releasing version 2 with historical batch

- **Context / illustrative records:** V1 batch B-001 already produced 1 cake. V2 changes cocoa by an illustrative 10 g.
- **Transaction / outcome / invariant:** Create v2 and successor event; do not edit v1 or B-001. Outcome: new orders select v2 by effective policy, historic report still reads v1. Invariant: stable version FK; FR-PROD-005 remains TBD.
- **Affected entities:** RecipeVersionLifecycleEvent, old/new RecipeVersion, ProductionBatch.
- **Trace:** FR-PROD-005 (TBD); BR-PROD-003; OQ-PROD-002.

## 4. Scaling one cake to twenty

- **Context / illustrative records:** Nominal output 1 cake, required output 20; linear factor = 20. A line of 0.25 kg flour scales to 5 kg before approved rounding.
- **Transaction / outcome / invariant:** Snapshot v1, factor, converted base units and planned quantities in order/batch transaction. Outcome: 20-unit plan. Invariant: no float and no inferred nonlinear scaling; OQ-INV-006.
- **Affected entities:** RecipeScalingRule, RecipeIngredient, ProductionOrderItem, ProductionMaterialRequirement.
- **Trace:** FR-PROD-001; OQ-INV-006.

## 5. Nonlinear scaling restriction

- **Context / illustrative records:** Twenty cakes exceed a fictional max batch of 12 due to oven loading; do not extrapolate a linear duration.
- **Transaction / outcome / invariant:** Planner splits into valid 12 + 8 batches or sends for manual approval, then locks capacity. Outcome: request is not automatically accepted as one batch. Invariant: released min/max and resource limits hold; OQ-PROD-004.
- **Affected entities:** RecipeScalingRule, ProductionBatch, ProductionCapacityRule.
- **Trace:** FR-PROD-001; OQ-PROD-004.

## 6. Selecting a size-specific recipe

- **Context / illustrative records:** Catalog variants 6-inch and 10-inch link to distinct InventoryItems; each has a matching released RecipeVersion output.
- **Transaction / outcome / invariant:** Resolve selected ProductVariant/config version and compatible RecipeOutput before approving the order item. Outcome: exact size/recipe pair pinned. Invariant: no size inferred from free text or price; FR-CAT-004.
- **Affected entities:** ProductVariant, InventoryItem, RecipeOutput, ProductConfigurationVersion.
- **Trace:** FR-CAT-004 (DESIGN_DERIVED); FR-PROD-001; OQ-PROD-001.

## 7. Changing filling by an approved option

- **Context / illustrative records:** Customer selects raspberry filling; exact Catalog ProductOptionValue maps to a released RecipeOptionRule that adds one InventoryItem line.
- **Transaction / outcome / invariant:** Snapshot accepted config/rule/recipe and validate dietary compatibility transactionally. Outcome: only mapped recipe quantities change; price remains Sales-owned. Invariant: unknown option has no implicit production effect; FR-CAT-008 remains TBD.
- **Affected entities:** RecipeOptionRule, ProductOptionValue, ProductionConfigurationSnapshot/Selection, RecipeIngredient.
- **Trace:** FR-CAT-004 (DESIGN_DERIVED); FR-CAT-008 (TBD); OQ-CAT-002.

## 8. Adding packaging and decoration

- **Context / illustrative records:** Gift box option adds one packaging InventoryItem; decoration option maps to a decoration step/capability.
- **Transaction / outcome / invariant:** Resolve two typed rules, material requirements and capacity before scheduling. Outcome: packaging/decor work appears in plan, not in price table. Invariant: each effect is explicit and auditable; FR-CAT-004.
- **Affected entities:** RecipeOptionRule, ProductionConfigurationSelection, RecipeStep, RecipeIngredient, ProductionMaterialRequirement.
- **Trace:** FR-CAT-004; FR-PROD-001; OQ-CAT-002.

## 9. Producing semi-finished ganache

- **Context / illustrative records:** A released ganache recipe outputs a stockable ProductVariant InventoryItem; an illustrative batch targets 2 kg.
- **Transaction / outcome / invariant:** Create SEMI_FINISHED order/batch; post input and output through Inventory movements, with output quality pending if policy requires. Outcome: one lot of 2 kg or reconciled actual quantity. Invariant: current 4.6 subtype constraint; internal non-catalog SKU remains a blocker.
- **Affected entities:** Recipe, RecipeVersion, InventoryItem, ProductionOrder, ProductionBatch, ProductionBatchOutput, InventoryLot.
- **Trace:** FR-PROD-001/002; FR-INV-002; PPD-001.

## 10. Consuming existing semi-finished stock

- **Context / illustrative records:** Parent cake needs 0.4 kg ganache; eligible stock has 0.6 kg.
- **Transaction / outcome / invariant:** Reserve and issue 0.4 kg of the ganache lot; actual parent input links that lot. Outcome: parent raw inputs do not include the child recipe ingredients. Invariant: no double BOM execution; FR-PROD-002.
- **Affected entities:** ProductionBatchInput, RecipeIngredient, InventoryLot, StockReservationAllocation, StockMovementEntry.
- **Trace:** FR-PROD-002; BR-PROD-002; WF-011; NFR-IDEMP-001.

## 11. Detecting a circular BOM

- **Context / illustrative records:** Version A output item is an input to B, and a proposed B version selects A as its child recipe.
- **Transaction / outcome / invariant:** Serialize graph release and run recursive visited-path validation. Outcome: reject B release with cycle path. Invariant: cycle prevented before MRP recursion; no depth-only workaround; NFR-DATA-001.
- **Affected entities:** RecipeVersion, RecipeIngredient, RecipeOutput, RecipeVersionLifecycleEvent.
- **Trace:** FR-PROD-001; NFR-DATA-001; OQ-PROD-002.

## 12. Creating make-to-stock production

- **Context / illustrative records:** Branch requests 30 units to replenish an approved stock threshold; no Sales order is attached.
- **Transaction / outcome / invariant:** Create authorized stock-replenishment ProductionOrder and items, schedule resources and link Inventory reservation. Outcome: output enters stock only after physical post/quality disposition. Invariant: no duplicate customer source; OQ-PROD-001.
- **Affected entities:** ProductionOrder, ProductionOrderItem, ProductionMaterialPlan, ProductionBatch, StockReservation.
- **Trace:** FR-PROD-004; BR-PROD-005; OQ-PROD-001.

## 13. Creating made-to-order demand

- **Context / illustrative records:** Confirmed future Sales line requests 1 decorated cake for a branch/date with accepted option snapshot.
- **Transaction / outcome / invariant:** Typed Sales line reference; validate recipe, branch, capacity and reservation under approved timing. Outcome: production promise source is traceable. Invariant: no customer-order table duplication; source schema is a blocker.
- **Affected entities:** ProductionOrder/Item, ProductionConfigurationSnapshot, SalesOrderLine (future), ProductionBatch.
- **Trace:** FR-PROD-004; FR-SALES-004/005; BR-SALES-002/004; WF-012.

## 14. Splitting 100 cakes into four batches

- **Context / illustrative records:** Order item target 100; four batches planned at 25 each within recipe limits.
- **Transaction / outcome / invariant:** Create four ProductionBatch rows with one pinned version and separate schedules. Outcome: completion derives from output sum 100. Invariant: unique batches, cumulative output <= approved quantity unless override.
- **Affected entities:** ProductionOrderItem, ProductionBatch, ProductionBatchOutput.
- **Trace:** FR-PROD-002; BR-PROD-002; WF-011.

## 15. Reserving ingredients across lots

- **Context / illustrative records:** Sugar requirement 8 kg; eligible lot A 3 kg and lot B 7 kg; FEFO order chooses A then B.
- **Transaction / outcome / invariant:** Inventory locks both balance grains, creates one reservation item and two allocations in a single transaction. Outcome: 3+5 reserved, on-hand unchanged. Invariant: reservation does not decrement physical stock; BR-INV-005/006.
- **Affected entities:** StockReservation/Item/Allocation, StockBalance, InventoryLot, InventoryOperation, StockMovementEntry.
- **Trace:** FR-INV-005; BR-INV-005/006; NFR-CONC-001/TX-001.

## 16. Handling an ingredient shortage

- **Context / illustrative records:** Need 10 kg cocoa, only 7 kg eligible after other reservations; 3 kg are quarantined.
- **Transaction / outcome / invariant:** Planning snapshot reports 3 kg net shortage and excludes quarantine. Manager may replan, split if policy allows, or defer procurement. Outcome: no negative stock or hidden partial order. Invariant: stale supply not counted twice; OQ-INV-001/002.
- **Affected entities:** ProductionMaterialPlan/Requirement, InventoryItem, StockBalance, StockReservation, quality state.
- **Trace:** FR-INV-005; FR-PROD-002; OQ-INV-001/002/004.

## 17. Scheduling across two ovens

- **Context / illustrative records:** Two 25-cake batches require 40 illustrative oven minutes each; Oven A and B are capable and available.
- **Transaction / outcome / invariant:** Publish two step slots and typed equipment allocations; check operating hours and capacity under locks. Outcome: parallel plan if capabilities/branch calendar allow. Invariant: no overlap beyond configured capacity; OQ-PROD-003/004.
- **Affected entities:** ProductionSchedule/Slot, ProductionBatchStep, ProductionResourceAllocation, ProductionEquipment.
- **Trace:** OQ-PROD-003/004; NFR-CONC-001.

## 18. Preventing conflicting reservations

- **Context / illustrative records:** Two planners request the same exclusive oven interval 10:00-10:40.
- **Transaction / outcome / invariant:** Concurrent transactions lock the equipment/rule; exclusion constraint is final guard. Outcome: one allocation wins, other retries/replans. Invariant: no double booking; NFR-CONC-001.
- **Affected entities:** ProductionScheduleSlot, ProductionResourceAllocation, ProductionCapacityRule, ProductionEquipment.
- **Trace:** OQ-PROD-003/004; NFR-CONC-001/TX-001.

## 19. Calculating production capacity

- **Context / illustrative records:** Fictional workstation has 480 available minutes and 40 setup + 20 cleaning per batch; each batch needs 60 active minutes. Nominal limit = floor((480-40-20)/60)=7 batches before other constraints.
- **Transaction / outcome / invariant:** Calculate within one capacity rule/version and subtract overlaps/closures. Outcome: cap is an input to planner, not guarantee. Invariant: unit/window consistent; OQ-PROD-004.
- **Affected entities:** ProductionCapacityRule, Workstation/Equipment/Capability, ProductionResourceAllocation.
- **Trace:** FR-FUL-002; OQ-PROD-004.

## 20. Planned versus actual consumption

- **Context / illustrative records:** Planned flour 5.0 kg; Inventory issues 5.2 kg and returns 0.1 kg. Net actual = 5.1 kg; variance = +0.1 kg, or 2% of plan.
- **Transaction / outcome / invariant:** Issue/return StockMovementEntry and batch input snapshots link atomically; record reason. Outcome: actual variance reported without editing recipe. Invariant: common base UOM and idempotent movement; FR-PROD-002.
- **Affected entities:** ProductionBatchInput/Movement, InventoryOperation, StockMovementEntry, InventoryCostHistory.
- **Trace:** FR-PROD-002; BR-PROD-002; NFR-IDEMP-001.

## 21. Recording an approved substitution

- **Context / illustrative records:** Recipe needs 0.2 kg butter; approved rule permits a substitute ratio 1.1; actual substitute = 0.22 kg.
- **Transaction / outcome / invariant:** Verify rule/version/effective window, dietary and allergen review, then record actual item/rule/cost. Outcome: original line remains traceable. Invariant: no arbitrary or unverified safe substitution; OQ-PROD-002.
- **Affected entities:** RecipeSubstitutionRule, ProductionBatchInput, InventoryItem, InventoryCostHistory, ProductAllergen assessment.
- **Trace:** FR-PROD-002; BR-PROD-006 (TBD); OQ-PROD-002.

## 22. Recording partial batch completion

- **Context / illustrative records:** Planned 25 cakes; first post completes 10, remaining 15 stays open.
- **Transaction / outcome / invariant:** Post 10 output with unique operation; keep batch/item partially complete and schedule remaining work. Outcome: no fabricated 25 completion. Invariant: cumulative actual <= plan; a retry does not duplicate 10.
- **Affected entities:** ProductionBatch, ProductionBatchOutput, ProductionStatusHistory.
- **Trace:** FR-PROD-002; BR-PROD-002; WF-011.

## 23. Calculating production yield

- **Context / illustrative records:** Planned output 50 pieces; actual produced 46, accepted 44, rejected 2. Accepted yield vs plan = 44/50=88%; actual realization = 46/50=92%.
- **Transaction / outcome / invariant:** Aggregate same RecipeOutput and base unit; preserve pending quantity if any. Outcome: distinct ratios with denominators. Invariant: zero plan gives N/A; BR-PROD-002.
- **Affected entities:** RecipeOutput, ProductionBatchOutput, ProductionQualityCheck/Result.
- **Trace:** FR-PROD-002; BR-PROD-002; OQ-PROD-002.

## 24. Performing quality inspection

- **Context / illustrative records:** A batch output of 20 units is checked against an approved versioned visual template; no invented numeric food-safety limit.
- **Transaction / outcome / invariant:** Inspector records one immutable check/results and required review. Outcome: quantity stays pending until disposition. Invariant: template/result version pinned; no check overwrites history.
- **Affected entities:** QualityCheckTemplateVersion, QualityCheckItem, ProductionQualityCheck, ProductionQualityResult.
- **Trace:** FR-PROD-002; NFR-DATA-002; quality policy TBD.

## 25. Releasing partially accepted output

- **Context / illustrative records:** Of 10 inspected units, 8 pass and 2 are held; all refer to the same output lot.
- **Transaction / outcome / invariant:** Quality approver issues an Inventory reclassification for exactly 8 units; 2 remain quarantined. Outcome: only released quantity is AVAILABLE. Invariant: inspection and stock disposition are separate.
- **Affected entities:** ProductionBatchOutput, ProductionQualityCheck/Result, InventoryOperation, StockBalance quality bucket.
- **Trace:** FR-PROD-002; BR-PROD-006 (TBD); FR-INV-003.

## 26. Handling rejected output

- **Context / illustrative records:** Three finished units fail inspection.
- **Transaction / outcome / invariant:** Keep quantity REJECTED/QUARANTINED; approved disposal later posts one InventoryWasteRecord and movement. Outcome: failed units never appear sellable. Invariant: no deletion or duplicate deduction.
- **Affected entities:** ProductionBatchOutput, ProductionQualityCheck, InventoryWasteRecord, StockMovementEntry.
- **Trace:** FR-PROD-002; FR-INV-003/004; BR-INV-010.

## 27. Recording production waste once

- **Context / illustrative records:** 0.15 kg process loss was already part of the 5.1 kg net issued input; separate unissued 0.3 kg spoiled flour is in stock.
- **Transaction / outcome / invariant:** Record process loss as a subset of actual batch input; separately authorize one Inventory waste post for 0.3 kg. Outcome: total physical reduction is issue plus distinct disposal only. Invariant: process loss is not deducted twice; OQ-PROD-002.
- **Affected entities:** ProductionBatchInput/Movement, InventoryWasteRecord, InventoryOperation, StockMovementEntry.
- **Trace:** FR-PROD-002; FR-INV-003; BR-PROD-002; OQ-PROD-002.

## 28. Creating an approved rework batch

- **Context / illustrative records:** Rejected output lot R-1 can be reworked under a separately approved instruction and inspection.
- **Transaction / outcome / invariant:** Link ProductionReworkRecord to original output; create a new batch/input/output and quality check. Outcome: original rejection remains, new lot has full genealogy. Invariant: no original quantity/cost rewrite.
- **Affected entities:** ProductionReworkRecord, original ProductionBatchOutput, rework ProductionBatch, new inputs/outputs.
- **Trace:** FR-PROD-002/003; BR-PROD-006 (TBD); OQ-PROD-002.

## 29. Estimating material and labor cost

- **Context / illustrative records:** Illustrative estimate: material 120 currency units + packaging 10 + labor 30 = 160 for 10 planned units; estimate unit cost 16.
- **Transaction / outcome / invariant:** Snapshot Inventory cost basis and approved labor rate in estimate lines at calculation time. Outcome: order approval retains this estimate revision. Invariant: one currency; price/revenue is not manufacturing cost.
- **Affected entities:** ProductionCostEstimate/Line, RecipeVersion, InventoryCostHistory, ProductionLaborEntry.
- **Trace:** FR-PROD-003; BR-PROD-004; OQ-INV-005; OQ-FIN-001.

## 30. Calculating actual production costs

- **Context / illustrative records:** Actual material movement snapshots total 126; approved labor 32; equipment 8; actual total 166.
- **Transaction / outcome / invariant:** Create source-linked cost entries and reconcile with inventory valuation. Outcome: cost summary derives 166 exactly once. Invariant: no material double recognition.
- **Affected entities:** ProductionCostEntry, ProductionBatchInput, ProductionLaborEntry, ProductionResourceAllocation, ProductionCostSummary.
- **Trace:** FR-PROD-003; BR-PROD-004; OQ-INV-005.

## 31. Calculating cost variance

- **Context / illustrative records:** Approved estimate 160; actual 166; variance +6 and 3.75% of estimate.
- **Transaction / outcome / invariant:** Compare same batch scope, currency, output plan and approved estimate revision. Outcome: unfavorable label only if owner policy defines it. Invariant: zero estimate percent is N/A.
- **Affected entities:** ProductionCostEstimate, ProductionCostEntry, ProductionCostSummary.
- **Trace:** FR-PROD-003; BR-PROD-004; OQ-INV-005.

## 32. Finalizing output valuation

- **Context / illustrative records:** Accepted output is quality-released but production cost finalization is pending.
- **Transaction / outcome / invariant:** Use only an owner-approved preliminary valuation or block final value; Inventory receives a typed cost posting/adjustment. Outcome: stock quantity remains governed by Inventory independently of cost. Invariant: no movement rewrite; OQ-INV-005.
- **Affected entities:** ProductionCostSummary, ProductionCostAllocation, ProductionBatchOutput, InventoryCostHistory.
- **Trace:** FR-PROD-003; FR-INV-008 (TBD); OQ-INV-005.

## 33. Correcting late production costs

- **Context / illustrative records:** A 5-unit labor invoice arrives after batch summary finalization.
- **Transaction / outcome / invariant:** Append a cost entry/adjustment and a new summary revision; allocate per approved basis and request Inventory value adjustment if required. Outcome: prior report revision remains reconstructible.
- **Affected entities:** ProductionCostEntry adjustment, summary revision, InventoryCostHistory, StockMovementEntry.
- **Trace:** FR-PROD-003; OQ-FIN-001/002.

## 34. Tracing finished goods backward

- **Context / illustrative records:** Finished lot FG-1 was output by batch B-9, which consumed ingredient lots I-2 and I-3.
- **Transaction / outcome / invariant:** Join lot -> output -> batch -> inputs -> inventory lots -> receipt lots/supplier. Outcome: quantities and operations are visible per edge. Invariant: genealogy uses typed links, no guessed total.
- **Affected entities:** InventoryLot, GoodsReceiptLot, ProductionBatchInput/Output, transfer movement.
- **Trace:** FR-INV-004; FR-PROD-002; NFR-DATA-002.

## 35. Finding products affected by an ingredient lot

- **Context / illustrative records:** Supplier lot L-77 is recalled; it was used in two batches producing lots X and Y, one transferred to another branch.
- **Transaction / outcome / invariant:** Forward query InventoryLot -> inputs -> batch outputs -> transfer movements and future Sales lines. Outcome: affected lots/branches are enumerated for owner investigation. Invariant: does not claim recall workflow exists.
- **Affected entities:** InventoryLot, ProductionBatchInput/Output, ProductionReworkRecord, future SalesOrderLine.
- **Trace:** FR-INV-004; FR-PROD-002; WF-011; recall workflow not defined.

## 36. Cancelling after partial consumption

- **Context / illustrative records:** Batch issued 3 kg of a planned 5 kg requirement, used/posted 2.5 kg and returned 0.5 kg.
- **Transaction / outcome / invariant:** Cancel future step/resource reservations and release only remaining reserved 2 kg; posted issue/return/input facts remain. Outcome: no refund or stock restoration inferred. Invariant: cancellation is not rollback of committed physical history.
- **Affected entities:** ProductionOrder, ProductionBatch, ProductionSchedule, StockReservation, status history.
- **Trace:** FR-PROD-004/005; BR-PROD-005; OQ-PROD-001/002; OQ-FIN-006.

## 37. Handling duplicate completion requests

- **Context / illustrative records:** A client retries completion with the same idempotency key after timeout.
- **Transaction / outcome / invariant:** Unique batch/source operation and movement entry key returns existing result or reconciles; no second output post. Outcome: one completion. Invariant: NFR-IDEMP-001.
- **Affected entities:** ProductionBatch, ProductionBatchInputMovement, InventoryOperation, StockMovementEntry.
- **Trace:** FR-PROD-002; FR-INV-003; NFR-IDEMP-001.

## 38. Recovering a failed batch posting transaction

- **Context / illustrative records:** Database fails after attempted input/output write but before commit.
- **Transaction / outcome / invariant:** Same-DB transaction rolls back all; retry with same key. If future module separation, use outbox plus reconciliation and compensating Inventory operations. Outcome: no half-posted batch or stock. Invariant: NFR-TX-001.
- **Affected entities:** ProductionBatch, ProductionBatchInput/Output, StockReservation, ProductionResourceAllocation, operation key.
- **Trace:** FR-PROD-002; FR-INV-003; NFR-TX-001/IDEMP-001.

Cross-example policies remain open in [open-decisions.md](open-decisions.md).
