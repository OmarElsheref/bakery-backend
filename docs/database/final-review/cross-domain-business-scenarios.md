# Cross-domain business consistency scenarios

These are design scenarios, not executed tests. Each expected invariant depends on the relevant owner decisions and implementation gates; the requirement identifiers below point to existing requirements families and open questions without changing their status.

| # | Scenario and precondition | Domains / authoritative records | Atomic boundary and expected result | Failure recovery and invariant |
|---:|---|---|---|---|
| 1 | Customer registers; identifier available | Identity User/Identifier | Create unverified principal and verification challenge | Retry idempotently; never log token or duplicate normalized identity; OQ-ID-* |
| 2 | Employee invited to branch | Identity, Organization; invitation, EmployeeProfile, EmployeeBranchAssignment, UserRoleAssignment | Invitation acceptance and branch placement; role grant follows approved scope | Expire/revoke on termination; request branch ID is not authorization; OQ-ORG-* |
| 3 | Product configuration published | Catalog Product/configuration revision | Validate required option sets and publish immutable revision | Failed validation leaves prior revision active; OQ-CAT-* |
| 4 | Supplier PO partially received | Procurement, Inventory, Finance; PO revision, receipt, movement | Post accepted quantity once; supplier payment remains separate | Retry by receipt key; quarantine rejected lots; OQ-PROC-*, OQ-INV-* |
| 5 | Production uses released recipe | Production, Inventory; RecipeVersion, Batch, consumption | Pin version and consume quantities atomically | Compensating reversal; no recipe rewrite or duplicate consumption; OQ-PROD-* |
| 6 | Finished goods are created | Production, Inventory; output/movement | Completion posts output once to Inventory | Retry-safe operation ID; no duplicate output |
| 7 | Ready-made item checkout | Sales, Catalog, Inventory, Finance | Reprice, create order snapshot, reserve stock | Roll back local writes on conflict; ignore client total; OQ-SALES-*/INV-* |
| 8 | Made-to-order checkout | Sales, Catalog, Production, Inventory | Validate current configuration and capacity before promise | Recheck at commit; no promise without owner availability; OQ-SALES-*/PROD-* |
| 9 | Two checkouts compete for final stock | Sales, Inventory | Conditional reservation/lock permits only policy-valid allocation | Losing command safely conflicts; never oversell; OQ-INV-* |
| 10 | Online payment confirmed | Finance, Sales, provider callback | Verify signature/amount/currency, dedupe event, allocate once | Outbox/reconciliation recovers; order and payment status stay separate; OQ-FIN-* |
| 11 | Cash order collected | Sales, Finance, Fulfillment | Record collection/custody and status once | Reconcile drawer/session variance; delivery status is not payment; OQ-FIN-*, FUL-* |
| 12 | Payment fails and reservation expires | Finance, Inventory, Sales | Record failure and release reservation idempotently | Late success enters exception path; no silent recreation of unavailable stock |
| 13 | Provider confirms after expiry | Finance, Sales, Inventory | Deduplicate event and apply approved late-payment policy | Refund, re-reserve, or review as approved; no silent unfulfillable confirmation; OQ-FIN-*, INV-* |
| 14 | Customer cancels eligible order | Sales, Finance, Inventory, Fulfillment | Validate lifecycle; coordinate refund request and reservation release | External refund async/idempotent; keep statuses separate |
| 15 | Partial refund approved | Finance, Sales | Refund allocation cannot exceed eligible captured value | Unique operation key; reconcile provider settlement; OQ-FIN-* |
| 16 | Branch transfers stock | Inventory, Organization | Dispatch moves to in-transit; receipt moves to destination | Duplicate receipt cannot add stock twice; in-transit unavailable; OQ-INV-* |
| 17 | Expired stock is wasted | Inventory, Production | Disposal cites lot, quantity, actor and reason | Compensating correction only; quarantined/expired unavailable; OQ-INV-* |
| 18 | Coupon applied and redeemed | Marketing, Sales | Validate eligibility; Sales snapshots discount; Marketing records one redemption | Unique usage and atomic limit; no second amount ledger; OQ-MKT-* |
| 19 | Loyalty earned and redeemed | Marketing, Sales | Append-only entries; redemption reserves/spends under lock | Idempotent operation and compensating reversal; OQ-MKT-* |
| 20 | Custom quotation revised and accepted | Custom, Sales, Customer | Customer accepts exact immutable version before conversion | Race permits one version; expired quote rejected; OQ-CUSTOM-* |
| 21 | Accepted custom order needs deposit and production | Custom, Sales, Finance, Production, Inventory | Finance allocation links to Sales order; production starts on approved conditions | Reconcile deposit/refund; no duplicate deposit balance; OQ-CUSTOM-*, FIN-*, PROD-* |
| 22 | Delivery or pickup completed | Fulfillment, Sales, Organization | Verify branch/slot/handoff; status remains distinct | Retry-safe handoff; redact address from broad logs; OQ-FUL-* |
| 23 | Verified customer review published | Engagement, Sales, Identity | Check completed-order eligibility; record moderation actor/state | Duplicate eligibility constrained; unapproved review private; OQ-ENG-001 |
| 24 | Support requests refund | Support, Finance, Sales, Identity | Support records request; Finance alone posts refund | Permission boundary and audit; no support ledger write; OQ-ENG-002, FIN-* |
| 25 | Content publication scheduled | Content, Catalog/Marketing, File | Publish validated immutable revision at scheduled time | Resolve concurrent publication by policy; retain prior revision |
| 26 | Notification transient failure | Notifications, Identity, Outbox/job tracking | Commit notification intent with business event as required | Bounded retries and dedupe; consent/redaction apply; OQ-ENG-002 |
| 27 | Private file uploaded and accessed | File, consumer domain, Identity, Audit | Finalize verified version and typed association | Reject unsafe file; enforce owner access; no public storage pointer; OQ-DATA-001 |
| 28 | Sensitive admin action | Identity/RBAC, domain owner, Audit | Owner change and audit evidence commit atomically | Default deny and separation of duties; preserve actor/scope; OQ-ADM-001/AUD-* |
| 29 | Outbox worker recovers after crash | Reliability and consumer | Claim lease and deliver committed event at least once | Consumer deduplication and lease expiry; no exactly-once external claim |
| 30 | Customer privacy request | Customer, Privacy, Finance, Audit, File | Verify requester; apply approved erase/anonymize/retain policy by class | Legal/accounting hold preserves required evidence; no invented period; OQ-DATA-001, FIN-*, AUD-* |

