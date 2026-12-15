# Checkout Attempts

`CheckoutAttempt` (`checkout_attempts`) is the durable record of each submission/retry result; it is not a Finance PaymentAttempt. Candidate fields: `id uuid PK`; `checkout_session_id uuid NOT NULL`; `idempotency_key_id uuid NOT NULL`; `attempt_number integer NOT NULL`; `status text NOT NULL`; request fingerprint; safe result code; optional order ID; started/completed instants; correlation ID. Persist no full request/response, card data, secret, or uncontrolled exception text.

Unique `(checkout_session_id, attempt_number)` and idempotency operation scope/key. Check `attempt_number > 0`; terminal result requires completion time. Atomic claim and request fingerprint ensure same-key/same-payload retries return safe prior result, while same key with a different payload conflicts. A crashed PROCESSING operation can be recovered only by checking committed order/resource operations idempotently; do not infer rollback from missing in-memory state.

FKs to session/key/order use RESTRICT. Index `(status, started_at)` for recovery and `(checkout_session_id, attempt_number)`. A checkout failure says nothing about payment failure/refund. Trace FR-SALES-006, BR-SALES-005, NFR-IDEMP-001/TX-001/CONC-001; OQ-FIN-003/004, OQ-SALES-003.
