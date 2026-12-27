# REST API

Base address: `/api`, on the same website as the storefront. Everything is JSON.

- A successful answer is `{ "data": ... }`. Lists with pages also have `meta` (`current_page`, `last_page`, `per_page`, `total`).
- An error is `{ "message": "...", "code": "..." }`. Validation errors also have `errors`, with a list of messages per field.
- Money is in whole euro cents: `1999` means €19.99.

**Session.** Cart, account and orders use a login cookie. Before the first change, call `GET /sanctum/csrf-cookie` and send the value of the `XSRF-TOKEN` cookie back in the header `X-XSRF-TOKEN`. The storefront does this in `frontend/src/services/http.ts`.

| Status | Meaning |
|---|---|
| 200, 201, 204 | Done, created, done without an answer |
| 400 `session_required` | The request did not come from the storefront |
| 401 | Not logged in |
| 402 | The simulated payment failed |
| 404 | Not found, or it belongs to somebody else |
| 409 | The stock or price changed: `out_of_stock`, `insufficient_stock`, `offer_unavailable`, `price_changed` |
| 419 | The security token expired, get a new one |
| 422 | The input is not valid |
| 429 | Too many requests. Per minute: 240 in general, 10 for login and registration, 15 for checkout |

## Homepage

| Request | Answer in `data` |
|---|---|
| `GET /homepage` | The blocks in order: `[{ block, title, subtitle }]` |
| `GET /banners` | `[{ id, eyebrow, title, subtitle, cta_label, cta_url, image_url }]` |
| `GET /best-sellers` | Products, most sold first |
| `GET /deals` | Products, biggest discount first |
| `GET /trending` | Popular products that were released recently |
| `GET /new-arrivals` | Products, last added first |
| `GET /platforms` | `[{ name, slug, products_count }]` |

## Products

A product looks like this:

```json
{
  "id": 2,
  "slug": "elden-ring",
  "title": "ELDEN RING",
  "type": { "value": "game", "label": "Game" },
  "cover_url": "/media/covers/elden-ring.webp",
  "platform": { "name": "Steam", "slug": "steam" },
  "region": { "name": "Europe", "slug": "europe", "activation_note": "..." },
  "price_cents": 2151,
  "original_price_cents": 5999,
  "discount_percent": 64,
  "stock": 58
}
```

`price_cents` is the cheapest offer in stock, or `null` when everything is sold out.

### `GET /products`

| Parameter | Meaning |
|---|---|
| `q` | Search term, at most 100 characters |
| `platforms`, `regions`, `types` | Lists with commas: `platforms=steam,xbox`. Types: `game`, `dlc`, `gift_card`, `subscription` |
| `min_price`, `max_price` | In euro, for example `9.99` |
| `in_stock` | `1` hides sold out products |
| `sort` | `relevance`, `popularity`, `price_asc`, `price_desc`, `newest`, `discount` |
| `page`, `per_page` | 20 per page, at most 50 |

`meta.corrected` is `true` when the products only look like the search term.

### Other product requests

| Request | Answer |
|---|---|
| `GET /products/{id or slug}` | A product plus `description`, `languages`, `publisher`, `released_on`, `offers_count` |
| `GET /products/{id or slug}/offers` | `[{ id, price_cents, stock, seller: { name, rating, sales_count } }]` |
| `GET /search?q=mine&limit=6` | Suggestions for the search field, at most 10, with `meta.corrected` |
| `GET /filters` | `{ platforms, regions, types }` for the filter panel |

## Account

| Request | Input | Answer |
|---|---|---|
| `POST /register` | `name`, `email`, `password`, `password_confirmation` | 201, the user. Also logs in |
| `POST /login` | `email`, `password` | The user |
| `POST /logout` | | 204 |
| `GET /user` | | `{ name, email, created_at }`, or `null` for a guest |

Passwords have 8 to 72 characters with at least one letter and one number.

## Cart

Works for guests too. After login the guest cart moves into the account. Every request answers with the complete cart.

| Request | Input |
|---|---|
| `GET /cart` | |
| `POST /cart/items` | `offer_id`, `quantity` (1 to 5) |
| `PATCH /cart/items/{id}` | `quantity` (1 to 5) |
| `DELETE /cart/items/{id}` | |

```json
{
  "items": [
    {
      "id": 7,
      "quantity": 2,
      "max_quantity": 5,
      "unit_price_cents": 2151,
      "line_total_cents": 4302,
      "problem": null,
      "seller": { "name": "Coin and Quest", "rating": 9.1, "sales_count": 11900 },
      "product": { "slug": "elden-ring", "title": "ELDEN RING", "cover_url": "...", "platform": "Steam", "region": "Europe" }
    }
  ],
  "items_count": 2,
  "total_cents": 4302,
  "can_checkout": true
}
```

## Checkout and orders (login needed)

### `POST /checkout`

| Field | Meaning |
|---|---|
| `idempotency_key` | A new UUID per attempt. The same key again returns the first order instead of buying twice |
| `expected_total_cents` | The total that the customer saw. If the real total is different, the server answers 409 `price_changed`. It is never used as the price |
| `payment_outcome` | `success` or `failure`: the answer of the pretend bank |

201 is a new paid order, 200 is a repeated request, 402 is a failed payment. The answer is the order.

### Orders

| Request | Answer |
|---|---|
| `GET /orders?page=1` | The customer's own orders, 10 per page, **without** keys |
| `GET /orders/{number}` | One own order with its keys |

```json
{
  "number": "KS-2LD7LI1O33",
  "status": "paid",
  "total_cents": 2151,
  "created_at": "2026-12-27T15:58:00Z",
  "items": [
    { "id": 1, "title": "ELDEN RING", "platform": "Steam", "region": "Europe", "seller": "Coin and Quest",
      "unit_price_cents": 2151, "quantity": 1, "slug": "elden-ring", "cover_url": "...", "keys": ["DEMO-XXXXX-XXXXX-XXXXX"] }
  ],
  "payment": { "provider": "simulator", "status": "succeeded", "reference": "SIM-..." }
}
```

`status` is `paid` or `payment_failed`.
