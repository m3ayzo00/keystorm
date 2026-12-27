# Database

PostgreSQL, created by the migrations in `backend/database/migrations`. Laravel's own tables (sessions, cache) are left out of the diagram.

```mermaid
erDiagram
    PLATFORMS ||--o{ PRODUCTS : "runs on"
    REGIONS ||--o{ PRODUCTS : "works in"
    PRODUCTS ||--o{ OFFERS : has
    SELLERS ||--o{ OFFERS : makes
    OFFERS ||--o{ DIGITAL_KEYS : "has in stock"
    USERS |o--o| CARTS : owns
    CARTS ||--o{ CART_ITEMS : contains
    OFFERS ||--o{ CART_ITEMS : "is in"
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS ||--|| PAYMENTS : "paid by"
    OFFERS |o--o{ ORDER_ITEMS : "bought from"
    PRODUCTS |o--o{ ORDER_ITEMS : "copy of"
    ORDER_ITEMS |o--o{ DIGITAL_KEYS : delivers

    USERS { bigint id PK
            string name
            string email UK
            string password "hashed" }
    PLATFORMS { bigint id PK
                string name
                string slug UK }
    REGIONS { bigint id PK
              string name
              string slug UK
              string activation_note }
    SELLERS { bigint id PK
              string name
              string slug UK
              decimal rating "0 to 10"
              int sales_count }
    PRODUCTS { bigint id PK
               bigint platform_id FK
               bigint region_id FK
               string title
               string slug UK
               string search_title "trigram index"
               string type
               jsonb languages
               int original_price_cents "optional"
               int popularity
               int units_sold
               date released_on }
    OFFERS { bigint id PK
             bigint product_id FK
             bigint seller_id FK
             int price_cents
             boolean is_active }
    DIGITAL_KEYS { bigint id PK
                   bigint offer_id FK
                   bigint order_item_id FK "empty = for sale"
                   text code "encrypted"
                   string code_hash UK
                   timestamp sold_at }
    CARTS { uuid id PK
            bigint user_id FK "empty = guest" }
    CART_ITEMS { bigint id PK
                 uuid cart_id FK
                 bigint offer_id FK
                 int quantity }
    ORDERS { bigint id PK
             bigint user_id FK
             string number UK
             string status
             int total_cents
             uuid idempotency_key }
    ORDER_ITEMS { bigint id PK
                  bigint order_id FK
                  bigint offer_id FK "optional"
                  bigint product_id FK "optional"
                  string product_title
                  string seller_name
                  int unit_price_cents
                  int quantity }
    PAYMENTS { bigint id PK
               bigint order_id FK "unique"
               string provider
               string status
               int amount_cents
               string reference UK }
    HOMEPAGE_SECTIONS { bigint id PK
                        string block UK
                        string title
                        int item_limit
                        int position }
    HOMEPAGE_BANNERS { bigint id PK
                       string title
                       string cta_url
                       string image_path
                       int position }
```

## Rules that the database itself enforces

| Rule | How |
|---|---|
| A seller has one offer per product | unique `(product_id, seller_id)` |
| An offer appears once in a cart | unique `(cart_id, offer_id)` |
| A customer has one cart | unique `carts.user_id` |
| One checkout attempt makes at most one order | unique `(user_id, idempotency_key)` |
| An order has one payment | unique `payments.order_id` |
| The same key cannot exist twice | unique `digital_keys.code_hash` |
| An order cannot lose its customer or its keys | `restrict` on delete |

## Decisions

- **Stock is counted, not stored.** It is the number of keys without an order item, so there is no second number that could be wrong. A small index covers only the unsold keys.
- **Orders keep a copy** of the title, seller and price. An old order stays correct when a product changes later.
- **Money is in whole cents.** `19.99` as a decimal computer number is not exact, `1999` is.
- **Keys are encrypted**, so a copy of the database alone does not reveal them. Encrypted text is different every time, which is why uniqueness uses a separate hash.

## Demo data

The seeders create 46 products, 7 platforms, 3 regions, 8 sellers, 209 offers and 1,744 demo keys. Two products are completely sold out on purpose.
