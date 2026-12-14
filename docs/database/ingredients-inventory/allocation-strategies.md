# FEFO, FIFO and Physical Allocation

> **Status: Proposed picking policy.** Physical allocation order does not determine accounting valuation.

Candidate: FEFO for eligible perishable stock; FIFO by received date for eligible non-expiring stock; explicit lot for recall/recipe/quality constraints. Deterministic ordering: use-by expiry ascending with nulls last, then received_at, internal lot code, location code and balance ID.

Exclude inactive items; unauthorized branch/location; non-AVAILABLE quality; incompatible storage; fully reserved quantities; lots expired at expected use/fulfilment; inspection/recall hold. Null lot can allocate only if item tracking permits. Split one demand across lots/locations and retain allocation evidence per lot. Revalidate at consumption; reservation alone does not bypass expiry or a quality hold.

Candidate remaining shelf life/use date and branch-local date semantics require OQ-INV-004. FEFO is not FIFO cost accounting or MWA. Lot trace must follow future production genealogy.

Trace: FR-INV-004/005, BR-INV-004/006, WF-011/012/014, OQ-INV-004, OQ-PROD-001.
