# Proposed Database Data Types

> **Status: PROPOSED — owner review required.** Precision, scale, currency policy, and minimum database/ORM versions must be approved before executable schema work.

**Phase 5.6.1 foundation exception:** For the eight approved foundation models only, the owner selected PostgreSQL 18 native UUID with database-generated UUIDv7 (compatibility conditional), and UTC `TIMESTAMPTZ(3)`. These choices do not approve unrelated money/quantity scales or settle environment compatibility. See the [foundation specification](final-review/foundation-schema-final-specification.md).

## Selection method

For each persisted value, document its meaning, valid range, precision or granularity, source of truth, nullability, unit, and rounding rule. Choose the narrowest type that safely represents approved business values plus realistic growth. Application validation helps produce clear messages; database constraints remain the final guard for durable invariants.

| Concept | Proposed PostgreSQL representation | Design note |
| --- | --- | --- |
| UUID identifier | `uuid` | Avoid storing canonical UUIDs as `text`/`varchar`. UUID version/generator is a separate deployment decision. |
| Count with integral units | `integer` or `bigint` | Choose after maximum lifetime/current value and overflow analysis; do not use floating point. |
| Fractional weight, recipe amount, rate | `numeric(p,s)` | Choose precision/scale per unit and domain resolution, not one global scale. |
| Money and totals | `numeric(p,s)` plus explicit `currency_code` | Select scale/rounding after OQ-FIN-001/002; do not use PostgreSQL floating types or locale-sensitive `money`. |
| Boolean fact | `boolean` | Use only for true binary facts, not mutually exclusive lifecycle states. |
| Short bounded code | `varchar(n)` or `text` with a check where a bound is a real requirement | Avoid arbitrary length limits without a source requirement. |
| Longer human text | `text` | Validate user-facing limits in the application and add a DB check only where the limit is a durable invariant. |
| Event instant | `timestamp with time zone` (`timestamptz`) | Represent an instant; keep app values UTC. PostgreSQL does not retain the input zone name. |
| Local schedule | `time`/local date plus IANA zone identifier as needed | Wall-clock schedules are not instants; define DST and branch-zone behavior. |
| Date-only fact | `date` | Use for a calendar date, not a midnight timestamp. |
| Structured extensible metadata | `jsonb`, sparingly | Not a substitute for foreign keys, typed columns, searchable core attributes, or a stable domain model. |

## Identifiers and UUID version

The proposed default is native PostgreSQL `uuid` primary keys. UUIDv7 is a candidate because its time-ordered layout can improve index locality over random UUIDv4 and permits generation before insertion. It is not a security capability, does not prove event ordering, and embeds an approximate timestamp that may reveal creation time. UUIDv4 has wider baseline compatibility and less timestamp leakage but inserts are less ordered. Integer identity keys can be compact and efficient within one database, but are predictable, locally allocated, and harder to create across systems before insert.

There are two distinct UUIDv7 generation choices:

1. **Application/Prisma-side generation.** It can work with PostgreSQL versions that support storing UUID values, but every writer must use a compatible generator. The current Prisma ORM v7 schema reference documents `@default(uuid(7))`; verify the exact syntax and behavior against the version selected for this project before adding a schema. Prisma generates this value in the ORM, so raw SQL or another writer must also supply a valid ID unless it has its own compatible generator.
2. **Database-side generation.** PostgreSQL built-in `uuidv7()` is available starting with PostgreSQL 18. It centralizes defaults for all writers, but makes PostgreSQL 18+ a minimum requirement and needs a matching migration/default representation in the selected Prisma version.

Select one authority per table. Do not show an unversioned Prisma default as if it were validated. Until versions and writer paths are selected, UUIDv7 remains a proposal; UUIDv4 is a compatibility fallback. The PostgreSQL `uuid` type itself accepts UUID values regardless of version.

## Numeric and money rules

`numeric(p,s)` stores decimal values exactly within the declared precision/scale; it is appropriate when the domain needs fractional precision. `real` and `double precision` are approximate binary floating-point and can produce values that do not add or round as a person expects. Use neither for persisted monetary amounts or recipe/inventory quantities.

Do not copy a generic `numeric(12,2)` into every domain table. Before setting `p` and `s`, establish:

- largest single value and aggregate total, including reports and long-lived ledgers;
- smallest meaningful amount (e.g. gram, fraction of gram, or percentage resolution);
- rounding mode and the point at which rounding occurs;
- currency scale and whether transaction/accounting currencies can differ;
- whether line amounts are rounded independently or from a higher-precision unit amount;
- the range of negative values needed for reversals/adjustments.

For money, keep the amount and an uppercase ISO 4217 alphabetic currency code together in the commercial or payment fact (for example, `EGP`, only if approved). Validate codes against the currencies the business actually supports; storing a code does not itself authorize accepting that currency. EGP is only proposed. Do not infer that all currencies have two decimal places. PostgreSQL `money` is not proposed because its output is locale-sensitive and its currency context is not an explicit per-row contract. Integer minor units are a possible alternative only after a currency-specific scale, conversion, aggregation, and rounding model is approved.

For stock and recipe values, document the unit alongside the amount. Conversions must be explicit and versioned or otherwise historically stable where recipes and receipts depend on them; OQ-INV-006 remains open. Do not convert between mass and volume without an approved ingredient-specific density/conversion rule.

## Time and dates

Store event instants (created, accepted, paid, received, dispatched) as timezone-aware timestamps and exchange them as UTC instants. PostgreSQL normalizes `timestamptz` input to an instant and renders it in the session timezone; it does not remember the original zone string. Avoid timezone-free timestamps for events because their interpretation can vary by machine/configuration.

Opening hours, production shifts, and pickup windows are local civil times. They need a branch location's IANA time-zone identifier and explicit rules for daylight-saving gaps/repeated times. The business's timezone/location decisions must be confirmed; do not hardcode Cairo or `+02:00` into database standards as a branch rule.

Use `date` for dates such as a business calendar day when no time-of-day is part of the fact. Use intervals or integer durations only with a clearly stated unit and range.

## Text, enums, and JSON

Store Unicode text in PostgreSQL text types; do not limit storage to ASCII. Normalize and compare email/phone according to the identity policy in application/domain logic; database uniqueness needs a documented canonicalization strategy, not accidental case-sensitive assumptions.

Use enums only for intentionally closed and relatively stable sets. Status transitions still belong to an explicit domain state machine; an enum does not make transitions valid. A lookup table is more appropriate if values need localized labels, active/inactive history, ordering, or operator configuration.

Use `jsonb` for bounded metadata whose structure is allowed to vary and is not needed as a relational invariant. Frequently filtered or joined fields should normally be typed columns. Define schema/version and redaction rules for retained JSON. Never store credentials, raw payment data, or unrestricted request bodies there.

## References

- [PostgreSQL 18 UUID type](https://www.postgresql.org/docs/18/datatype-uuid.html)
- [PostgreSQL 18 UUID functions and UUIDv7](https://www.postgresql.org/docs/18/functions-uuid.html)
- [Prisma ORM v7 UUID schema API](https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference#uuid)
- [Prisma ORM v7 native type mappings](https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference#native-types)
- [PostgreSQL date/time types](https://www.postgresql.org/docs/current/datatype-datetime.html)
- [PostgreSQL numeric types](https://www.postgresql.org/docs/current/datatype-numeric.html)
