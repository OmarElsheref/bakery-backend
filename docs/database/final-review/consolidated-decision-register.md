# Consolidated decision register

**Status: mixed.** The repository's broad cross-domain recommendations remain proposed/TBD. The owner approved the specific Phase 5.6.1 foundation recommendations FS-001–FS-018 within recorded conditions. Existing source ADRs and OQs remain authoritative; no OQ is closed by that bounded approval. Phase 5.6.4.1 verified the live PostgreSQL targets but left foundation field decisions and migration safety blocked. See the [owner record](foundation-schema-owner-approval.md), [remaining foundation decisions](foundation-schema-remaining-decisions.md), and [Phase 5.6.4.1 verification](../infrastructure/phase-5.6.4.1-verification.md).

| Decision area | IDs / related requirements | Existing design direction | Classification and evidence | Affected registry / roadmap | Blocks / owner / recommended next action |
|---|---|---|---|---|---|
| Business topology | ADR-001; OQ-ORG-001..004 | One business, multiple branches; no tenant identifiers | Approved only where ADR/source says approved; retain exact source classification | Branch, scoped records; 9 and dependent phases | No tenancy change; owner confirms branch/pricing semantics. |
| Database conventions | ADR-002; OQ-OPS-001/002 | PostgreSQL and Prisma intended; foundation UUID/timestamp/FK/constraint directions approved conditionally in FS-007/008/016/017 | Mixed: foundation subset approved; other standards/OQs remain proposed | Foundation models; Phase 5 and onward | Blocks foundation until actual compatibility and exact SQL are verified. |
| Identity and sessions | ADR-003; OQ-ID-001..009 | UserIdentifier source, verified login gates, credential direction and seven Identity foundation models approved in bounded scope; sessions/MFA/recovery remain deferred | Mixed; see FS-001–013 and remaining decisions | Identity; 6 | Residual field/status/predicate decisions gate schema; session/recovery policy gates later features. |
| Organization/RBAC | ADR-004/003; OQ-ORG-002..004, OQ-ADM-001 | Branch foundation field set and dynamic scoped RBAC direction approved; branch membership distinct from grant | Mixed; wider organization model remains proposed/TBD | Branch and foundation grants; 7/9/27 | Exact lifecycle/approval/delegation rules remain open. |
| Catalog and pricing | ADR-005; OQ-CAT-001..003 | Versioned product configuration, price history, branch offering | Proposed/TBD | Catalog/customization; 10/11/19 | Define branch price, option, allergen and publication policy. |
| Procurement and stock | ADR-006/007; OQ-PROC-001/002, OQ-INV-001..006 | PO/receiving evidence separate from stock ledger; reservations and movements explicit | Proposed/TBD | Procurement/inventory; 12/13/16 | Approval, negative stock, reservation, units, expiry and valuation decisions. |
| Recipe and production | ADR-008; OQ-PROD-001..004 | Released recipe versions and batch actuals; capacity separate from order | Proposed/TBD | Recipe/production; 14/15 | Yield, substitutions, scheduling, costing and capacity policy. |
| Sales and checkout | ADR-009; OQ-SALES-001..003 | Server-owned pricing; immutable confirmed order snapshot; idempotent checkout | Proposed/TBD | Sales; 19/21 | Currency/tax, cart, reservation and order transition policy. |
| Finance and fulfillment | ADR-010..013; OQ-FIN-001..007, OQ-FUL-001..004 | Provider-independent transaction records, idempotent processing, cash custody, capacity reservations | Proposed/TBD | Finance/Fulfillment; 22/23 | Provider, allocation/refund/deposit, tax, cash and delivery decisions. |
| Marketing and stored value | ADR-014..017; OQ-MKT-001..005 | Versioned promotion snapshots, coupon concurrency, loyalty ledger; gift-card boundary conditional | Proposed/TBD | Marketing; 20/25 | Stackability, points, referrals, expiry, consent and stored-value legal review. |
| Content and custom work | ADR-018/019; OQ-CUSTOM-001..004, OQ-ENG-001 | Versioned content and quote acceptance; custom request does not own order/payment | Proposed/TBD | Content/custom; 17/24 | Quote/deposit/cancellation, moderation, feasibility and revision policy. |
| Files, notifications and audit | ADR-020..024; OQ-ENG-002, OQ-DATA-001, OQ-AUD-001/002 | Shared file metadata with typed owner joins; consent distinct from channel preferences; audit/outbox/settings separated | Proposed/TBD | Shared / 26/27 | File safety, consent/channels, audit access, event retention and privacy rules. |

## Phase 5.6.4.1 infrastructure findings

These are implementation gates, not new approved business decisions:

- Prisma CLI 7.10.1 supports `--url` target overrides for selected database commands and a global `--config` option; the existing project resolver does not reject either path. A live connected-target identity preflight is also absent.
- PostgreSQL target provisioning/isolation is verified. Shadow soft-reset/replay remains unverified because no migration exists and no replay ran.
- The `bakery_migrator` default ACL grants `bakery_app` DML on all future public tables; future migration-history and other infrastructure tables need explicit exclusion or application-table allowlist grants.
- The existing local bootstrap administrator credential still matches the `.env.example` placeholder. Rotation needs explicit owner authorization and has not occurred.

These findings do not accept ADR-025, close a business OQ, or authorize a migration. See [Phase 5.6.4.1 verification](../infrastructure/phase-5.6.4.1-verification.md) and [Prisma compatibility](prisma-compatibility.md).

## Open-question inventory (unchanged)

The source register has 59 open question identifiers: OQ-ADM-001; OQ-AUD-001..002; OQ-CAT-001..003; OQ-CUSTOM-001..004; OQ-DATA-001; OQ-ENG-001..002; OQ-FIN-001..007; OQ-FUL-001..004; OQ-ID-001..009; OQ-INV-001..006; OQ-MKT-001..005; OQ-OPS-001..002; OQ-ORG-001..004; OQ-PROC-001..002; OQ-PROD-001..004; OQ-SALES-001..003. All remain open/TBD as in the source; see [open questions](../../business/open-questions.md).

Review source ADRs [001-024](../../decisions/001-single-business-architecture.md) for exact status and rationale. [ADR-025](../../decisions/025-consolidated-database-design-baseline.md) remains proposed overall with a recorded partial foundation approval; it supersedes no accepted business decision. The scoped FS approval does not close the 59 source open questions.

