# Segmentation rules

SegmentRule is a versioned declarative tree, not executable user code. Candidate inputs: completed-order count, eligible historic spend over a defined period, last completed order date, registration date, preferred branch, category purchase history, loyalty tier and legitimately collected engagement. Birthday is excluded absent approved need/consent. Never use protected personal characteristics.

Record source owner, operator/value type, period boundaries, rule version, complexity/depth and evaluation schedule. Order statuses, cancellations/refunds and currency basis must be explicit; do not use provider settlement as spend. Materialize CustomerSegmentMembership with rule version and evaluation time.

Dynamic rules read owner contracts and bounded indexed projections; no arbitrary SQL, scripts or external tracking. Revalidate critical eligibility at checkout. OQ-MKT-004/005, OQ-SALES-003, OQ-FIN-001 and OQ-DATA-001 remain open.
