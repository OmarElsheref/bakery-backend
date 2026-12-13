# Customer Preferences: Entity Evaluation

> **Decision status: Proposed consolidation; no `CustomerPreference` table is included in the 11-entity model.**

## Ownership review

The proposed product requirement FR-CUS-004 permits customer preferences only when purpose, consent, retention, and deletion behavior have been defined. A generic key/value table would weaken type validation and make access, privacy, indexing, and migrations unpredictable. Several apparent “preferences” already have a clearer owner:

| Candidate data | Owner / treatment |
| --- | --- |
| Preferred language (`en`/`ar`) | Identity `User.preferred_language` from Phase 4.2; do not duplicate on CustomerProfile. |
| Preferred branch | One nullable `CustomerProfile.preferred_branch_id`; it is a suggestion/default preference only, not selected cart/order context. |
| Terms/privacy acceptance | Versioned Identity `UserConsent`; acceptance is not an optional preference. |
| Marketing/contact-channel consent | Legal/Engagement policy and consent model; do not store a second boolean here. |
| Notification delivery channels | Future Engagement/Notifications owns channel preferences and delivery evidence. |
| Dietary or allergy information | Not collected in this schema; may reveal health information and needs a concrete purpose, explicit access policy, consent/legal review, retention, and deletion rules first. |
| Theme, display, or experience choices | No current requirement justifies persistence; add typed fields only when an accepted journey uses them. |

## Why no entity now

The only currently bounded customer choice is a single preferred branch, which has a direct FK and query purpose on CustomerProfile. A separate table would add a one-to-one join without independent lifecycle or data. Other candidate fields are owned elsewhere or are not yet justified. Therefore the entity is **evaluated and intentionally omitted**, rather than creating an unrestricted JSON or key/value store.

If later requirements justify multiple typed preferences, design a dedicated table with named columns, owner, purpose code, consent linkage where needed, timestamps, access scope, and retention rule. Do not represent legal consent with preference flags. OQ-ORG-001 controls branch choice; OQ-ENG-002 and OQ-DATA-001 control communications and data lifecycle.

**Trace:** FR-CUS-004, BR-CUS-001; OQ-ORG-001, OQ-ENG-002, OQ-ID-005, OQ-DATA-001.
