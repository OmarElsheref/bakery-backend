# Fulfillment slots schema

`FulfillmentSlot` is a dated branch promise window. Store branch ID, fulfillment mode, local service date, local start/end, branch IANA timezone reference/snapshot, UTC start/end instants, capacity link/state, cutoff and source working-hours version where available. Materialize or calculate windows from Phase 4.3 `BranchWorkingHour` and `BranchSpecialHour`; never invent availability outside operational hours or production promise capacity.

Local wall time and UTC instants are both necessary around daylight-saving changes and branch timezone changes. DST gaps/overlaps, overnight windows, holiday precedence and timezone edits need an owner rule. A generated slot keeps the time-zone context used when offered; confirmed promises do not move when settings change.

Slots have lifecycle `open`, `closed`, `full`, `cancelled`, or `expired` as candidate states; capacity and active reservations are the source of availability, not a stale cached flag alone. Enforce branch/mode/date/time indexes and unique generation keys. Lead time, cutoff, slot duration and materialization horizon remain OQ-FUL-001/003.
