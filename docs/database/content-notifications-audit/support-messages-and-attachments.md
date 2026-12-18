# Support messages and attachments

SupportMessage (support_messages) stores one immutable conversation entry: UUID PK; ticket_id uuid NOT NULL; sender_user_id uuid NOT NULL; visibility CUSTOMER_VISIBLE or INTERNAL_NOTE; message text; created_at timestamptz; optional supersedes_message_id for an audited correction. Do not update previously visible message body. Internal notes are inaccessible to customer services, notification templates, exports, public audit, and broad analytics.

SupportAttachment is a typed join from SupportMessage to centralized File: UUID; support_message_id; file_id; added_by_user_id; created_at; removed_at/reason. Unique message/file. Both FKs RESTRICT. Attachment access checks ticket ownership/employee scope, file classification, scan result, and current authorization each time; no public storage URL. Support attachment size/type limits remain open.

Only customer-visible message events may be notified to the customer. Notifications reference ticket/message IDs and render a safe summary; they do not copy internal note content. Editing/deleting an internal note, if ever permitted, must append a correction and audit event. Retention follows ticket and legal hold.

**Trace:** FR-ENG-003 PROPOSED, BR-CUS-001 PROPOSED, NFR-LOG-002 PROPOSED; OQ-DATA-001, OQ-AUD-001/002 OPEN.
