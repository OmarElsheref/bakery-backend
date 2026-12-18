# ADR 024: Versioned settings and retention boundaries

- **Status:** Proposed for owner review
- **Date:** 2026-12-18
- **Scope:** Business/branch setting identity and versions, retention metadata, and privacy request boundary
- **Supersedes:** None

## Context

Operational and editorial configuration needs history and branch scope. Generic settings can accidentally duplicate pricing, tax, inventory, production, loyalty, or security rules. Retention and customer deletion can conflict with financial, audit, security, and legal evidence. OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002 and domain OQs remain open.

## Proposed decision

1. SystemSetting is a typed, registered key scoped to one business or optional Branch; values are immutable SystemSettingVersion rows with effective time and optimistic version checks.
2. Use explicit branch-over-business precedence only for approved keys. Domain-owned configuration remains in typed domain models.
3. Never store infrastructure credentials, keys, provider secrets, or database configuration in editable business settings.
4. Rollback creates a new version; historic orders, accepted quotations, payments, released recipes, and promotions retain their snapshots.
5. RetentionPolicy describes owner, data category, trigger, action, effective version, and hold rule; no legal duration is approved by this ADR.
6. DataPrivacyRequest supports verified, reviewed, owner-scoped access/export/correction/deletion/anonymization requests. A request does not imply automatic erasure or compliance with a named law.
7. Destructive retention automation remains future work; preserve financial/audit integrity and record any partial decision.

## Alternatives

| Alternative | Reason not selected |
|---|---|
| Unversioned key/value table | Cannot reproduce previous business behavior or audit change. |
| Put all domain rules in generic settings | Weak typing and ambiguous ownership can change core invariants silently. |
| Cascade delete all customer-linked data | Can corrupt required payment/order/audit evidence. |

## Consequences and gates

Allowed key registry, branch scope, approval authority, precedence, retention periods, legal holds, deletion exceptions, export controls, backup/recovery, and privacy review need owner/legal decisions. No settings engine or destructive job is implemented.

## Related

- [System settings](../database/content-notifications-audit/system-settings.md)
- [Retention policies](../database/content-notifications-audit/data-retention-policies.md)
- [Privacy requests](../database/content-notifications-audit/data-privacy-requests.md)
