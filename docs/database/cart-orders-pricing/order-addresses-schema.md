# Order Address Snapshots

`OrderAddress` (`order_addresses`) preserves the address/recipient used at confirmation, independent of later CustomerAddress changes. Fields: `id uuid PK`; `order_id uuid NOT NULL`; address type (`DELIVERY`, `BILLING` candidate); optional source `customer_address_id`; recipient name/phone; country, governorate, city, area, street, building, floor, apartment, landmark, delivery instructions; coordinates only where necessary/permitted; snapshot timestamp and optional source version. Coordinates are sensitive; avoid retaining precise location unless service requires it.

An Order may have zero or more address snapshots; enforce one per approved type if needed. Pickup order has no required delivery address. Delivery address is required only after Fulfillment policy says so. Keep original CustomerAddress FK nullable/RESTRICT; snapshot scalar values remain authoritative and immutable. If data retention allows deletion of source address, detach only after retaining snapshot under approved policy; never cascade delete order.

Restrict reads to customer owner and scoped order staff; mask phone/address in reports and logs. Retention, correction, consent, export/deletion and billing-address distinction remain open under OQ-FUL-001/004, OQ-DATA-001 and OQ-AUD-001/002. Trace FR-SALES-005, FR-FUL-001, BR-SALES-004, NFR-SEC-004, NFR-DATA-002.
