# Delivery attempts schema

`DeliveryAttempt` represents one dispatched/arrived handoff attempt, linked to Fulfillment and active or historical DeliveryAssignment. Suggested fields: sequence, start/arrival/end timestamps, outcome code, actor/agent, retry eligibility, customer contact result code, safe evidence reference and correlation ID. Unique fulfillment + sequence; attempts are append-only. Do not put full phone numbers, chat contents or unrestricted notes in the attempt row.

An attempt outcome (`delivered`, `recipient_unavailable`, `address_issue`, `refused`, `unsafe`, `other_review`) should be a controlled vocabulary with an optional restricted explanation. Proof of delivery is a separate evidence reference. Failure can trigger rescheduling or support review, but does not itself authorize refund, restock, or repeated delivery fees.

A retry checks product safety/temperature/perishability windows and branch/customer policy before scheduling. This phase defines no carrier integration, tracking provider, call recording or live location. Attempt limits, fees, customer notification and failed-delivery disposition remain open under OQ-FUL-003/004 and Sales/Finance decisions.
