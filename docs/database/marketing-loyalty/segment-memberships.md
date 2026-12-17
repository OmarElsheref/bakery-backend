# Segment memberships

CustomerSegmentMembership links segment and CustomerProfile with source (manual/static or evaluation), rule version, status, evaluated/effective/removed timestamps, stale marker and optional assigning actor. Unique segment+customer+active interval prevents duplicate current membership. Append join/remove/override events; do not overwrite history.

Scheduled/event-driven refresh is idempotent by segment version/customer/evaluation period. Stale membership is marked; high-risk eligibility is re-evaluated at quote/checkout. Manual override includes actor/reason and expiry or reevaluation point.

Customer access to own loyalty does not expose inferred segment labels. Communication still checks independent UserConsent/Engagement preference. OQ-MKT-004, OQ-ENG-002, OQ-DATA-001 and OQ-AUD-001/002 govern lifecycle and retention.
