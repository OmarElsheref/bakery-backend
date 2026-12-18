# Push device tokens

DeviceToken (device_tokens) links one registered push installation to Identity User: UUID PK; user_id uuid NOT NULL; token_hash bytea NOT NULL; encrypted_token bytes/reference only if later delivery needs recoverable token; provider/platform/app code; device label optional; created_at/last_seen_at/revoked_at; status; key_version. Unique active token hash and one active owner are proposed. Never log or expose a raw push token.

Registration requires authenticated user and ownership proof. On account switching, revoke the old active user association before binding the installation to the new account; token reuse cannot notify the prior account. Logout/revocation and provider invalidation set revoked_at. Invalid-token callback revokes by token/delivery reference once. Access is restricted to the notification sender service/authorized operations.

Do not place tokens in general User profile, notification payload, template variables, or audit before/after JSON. Store provider, platform, and key/version metadata only as needed. Retention and encryption/key management require security and privacy review; OQ-ENG-002, OQ-DATA-001 and OQ-OPS-002 remain open. No push provider is integrated.

**Trace:** FR-ENG-002 DESIGN_DERIVED, FR-ID-004 APPROVED; OQ-ENG-002, OQ-ID-007, OQ-DATA-001 OPEN.
