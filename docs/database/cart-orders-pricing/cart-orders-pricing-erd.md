# Cart, Orders, and Pricing ERDs

> Proposed cardinalities only. Cross-domain edges are typed contracts/FKs where the future same-database model permits them; edge does not grant Sales permission to write another domain's records.

## Customer and cart

```mermaid
erDiagram
  CUSTOMER_PROFILE ||--o{ CART : owns
  BRANCH ||--o{ CART : selected_for
  CART ||--o{ CART_ITEM : contains
  CART_ITEM ||--o{ CART_ITEM_OPTION : configured_by
  PRODUCT ||--o{ CART_ITEM : identifies
  PRODUCT_VARIANT ||--o{ CART_ITEM : selects
  PRODUCT_CONFIGURATION_VERSION ||--o{ CART_ITEM_OPTION : validates
  OPTION_GROUP ||--o{ CART_ITEM_OPTION : groups
  OPTION_VALUE ||--o{ CART_ITEM_OPTION : selected
```

## Adjustments and quote components

```mermaid
erDiagram
  CART ||--o{ CART_ADJUSTMENT : provisional
  CART_ITEM o|--o{ CART_ADJUSTMENT : scopes
  CART ||--o{ CART_COUPON_APPLICATION : evaluates
  CART ||--o{ PRICE_QUOTE : quoted
  PRICE_QUOTE ||--|{ PRICE_QUOTE_ITEM : contains
  PRICE_QUOTE ||--o{ PRICE_QUOTE_COMPONENT : totals
  PRICE_QUOTE_ITEM o|--o{ PRICE_QUOTE_COMPONENT : line_component
  CART_ITEM o|--o{ PRICE_QUOTE_ITEM : source
  BRANCH ||--o{ PRICE_QUOTE : context
```

## Checkout and conversion

```mermaid
erDiagram
  CUSTOMER_PROFILE ||--o{ CHECKOUT_SESSION : starts
  CART ||--o{ CHECKOUT_SESSION : submits
  PRICE_QUOTE ||--o{ CHECKOUT_SESSION : accepts
  CHECKOUT_SESSION ||--o{ CHECKOUT_ATTEMPT : retries
  IDEMPOTENCY_KEY ||--o{ CHECKOUT_ATTEMPT : claims
  CHECKOUT_SESSION o|--o| ORDER : converts_once
```

## Order, snapshots, revisions, and financial projection

```mermaid
erDiagram
  CUSTOMER_PROFILE ||--o{ ORDER : places
  BRANCH ||--o{ ORDER : fulfills_from
  ORDER ||--|{ ORDER_ITEM : contains
  ORDER_ITEM ||--o{ ORDER_ITEM_OPTION : snapshots
  ORDER ||--o{ ORDER_ADDRESS : snapshots
  ORDER ||--o{ ORDER_ADJUSTMENT : adjusts
  ORDER ||--o{ ORDER_PRICE_COMPONENT : prices
  ORDER_ITEM o|--o{ ORDER_PRICE_COMPONENT : line_component
  ORDER ||--o{ ORDER_STATUS_HISTORY : transitions
  ORDER ||--o{ ORDER_NOTE : communicates
  ORDER ||--o{ ORDER_REVISION : amends
  ORDER_REVISION ||--o{ ORDER_REVISION_ITEM : changes
  ORDER_ITEM o|--o{ ORDER_REVISION_ITEM : prior_line
  PRICE_QUOTE_ITEM o|--o{ ORDER_REVISION_ITEM : revised_line
  ORDER_REVISION o|--o| ORDER_REVISION : previous_revision
  ORDER ||--o{ ORDER_CHANGE_REQUEST : requests_change
  PRICE_QUOTE ||--o| ORDER : source_quote
```

## Cancellation and returns

```mermaid
erDiagram
  ORDER ||--o{ ORDER_CANCELLATION : requests
  ORDER_CANCELLATION ||--|{ ORDER_CANCELLATION_ITEM : scopes
  ORDER_ITEM ||--o{ ORDER_CANCELLATION_ITEM : cancels
  ORDER ||--o{ ORDER_RETURN : receives
  ORDER_RETURN ||--|{ ORDER_RETURN_ITEM : includes
  ORDER_ITEM ||--o{ ORDER_RETURN_ITEM : returned_line
  ORDER_RETURN o|--o{ ORDER_DOCUMENT : evidence
```

## Inventory and Production links

```mermaid
erDiagram
  ORDER_ITEM ||--o{ ORDER_INVENTORY_ALLOCATION : allocates
  INVENTORY_ITEM ||--o{ ORDER_INVENTORY_ALLOCATION : item
  STOCK_RESERVATION ||--o{ ORDER_INVENTORY_ALLOCATION : authoritative_reservation
  INVENTORY_LOT o|--o{ ORDER_INVENTORY_ALLOCATION : lot
  ORDER_ITEM ||--o{ ORDER_PRODUCTION_REQUIREMENT : requires
  RECIPE_VERSION o|--o{ ORDER_PRODUCTION_REQUIREMENT : pins
  PRODUCTION_ORDER o|--o{ ORDER_PRODUCTION_REQUIREMENT : executes
  PRODUCTION_BATCH o|--o{ ORDER_PRODUCTION_REQUIREMENT : outputs
```

## Idempotency and event publication

```mermaid
erDiagram
  IDEMPOTENCY_KEY ||--o{ CHECKOUT_ATTEMPT : claims
  ORDER ||--o{ DOMAIN_EVENT_OUTBOX : emits
  ORDER ||--o{ ORDER_DOCUMENT : references
  ORDER_CHANGE_REQUEST o|--o{ ORDER_DOCUMENT : supporting_file
  MEDIA_ASSET ||--o{ ORDER_DOCUMENT : stores
```

Optionality `o|` denotes nullable/optional relation; `||` one required; `o{` zero-or-many; `|{` one-or-many. A quote can have no order until conversion; order address is optional for pickup. Outbox aggregate can also reference Cart/Quote by event aggregate ID; typed aggregate FKs depend on table shape and should not create polymorphic FK illusion. Detailed FKs/cardinality constraints are in [entity dictionary](entity-dictionary.md).
