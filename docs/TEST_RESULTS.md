# Results of the last complete run

27 December 2026, in the development environment (Linux, PHP 8.3.6, PostgreSQL 16, Node 22, Chromium). This is the unchanged output of the test programs, without colours.

## Backend: `php artisan test`

```
PASS  Tests\Unit\ProductTest
  ✓ discount is rounded down and never invented with data set "half pri… 0.01s
  ✓ discount is rounded down and never invented with data set "rounded down"
  ✓ discount is rounded down and never invented with data set "same price"
  ✓ discount is rounded down and never invented with data set "more expensive"
  ✓ discount is rounded down and never invented with data set "less than one percent"
  ✓ discount is rounded down and never invented with data set "sold out"
  ✓ discount is rounded down and never invented with data set "no original price"

   PASS  Tests\Feature\AuthTest
  ✓ a visitor can register and is logged in                              0.48s
  ✓ registration explains what is wrong with data set "no name"          0.04s
  ✓ registration explains what is wrong with data set "not an email"     0.03s
  ✓ registration explains what is wrong with data set "email in use, ot… 0.03s
  ✓ registration explains what is wrong with data set "short password"   0.03s
  ✓ registration explains what is wrong with data set "password without… 0.03s
  ✓ registration explains what is wrong with data set "passwords differ… 0.03s
  ✓ a customer can log in and out                                        0.04s
  ✓ login does not reveal which part is wrong                            0.44s
  ✓ the session id changes at login                                      0.04s
  ✓ repeated login attempts are slowed down                              2.06s
  ✓ visitors cannot use customer routes with data set "log out"          0.03s
  ✓ visitors cannot use customer routes with data set "checkout"         0.02s
  ✓ visitors cannot use customer routes with data set "orders"           0.02s
  ✓ visitors cannot use customer routes with data set "one order"        0.02s

   PASS  Tests\Feature\CartTest
  ✓ the cart starts empty and looking does not create one                0.03s
  ✓ a guest cart is still there on the next request                      0.08s
  ✓ a price sent by the browser is ignored                               0.05s
  ✓ the cart always shows the current price                              0.06s
  ✓ adding the same offer twice raises the quantity                      0.08s
  ✓ nobody can add more than the stock or the limit                      0.11s
  ✓ offers that are not for sale cannot be added                         0.07s
  ✓ quantity can be changed and items removed                            0.10s
  ✓ nobody can change the cart of someone else                           0.08s
  ✓ the cart warns when stock drops later                                0.07s
  ✓ the guest cart moves into the account at login                       0.12s
  ✓ the account cart is hidden after logout                              0.06s
  ✓ old guest carts are cleaned up                                       0.03s

   PASS  Tests\Feature\CatalogueTest
  ✓ a card shows the cheapest price that is in stock                     0.06s
  ✓ a sold out product has no price and is sorted last                   0.09s
  ✓ products can be sorted by popularity release date and discount       0.07s
  ✓ filters can be combined                                              0.10s
  ✓ impossible filters are refused with data set "maximum below minimum… 0.02s
  ✓ impossible filters are refused with data set "negative price"        0.03s
  ✓ impossible filters are refused with data set "price is text"         0.02s
  ✓ impossible filters are refused with data set "unknown sorting"       0.02s
  ✓ impossible filters are refused with data set "unknown type"          0.02s
  ✓ impossible filters are refused with data set "page zero"             0.02s
  ✓ impossible filters are refused with data set "too many per page"     0.02s
  ✓ every product appears on exactly one page                            0.10s
  ✓ hidden products are not visible anywhere                             0.06s
  ✓ a product can be opened by id or slug                                0.05s
  ✓ offers are sorted by stock then price then rating                    0.06s
  ✓ public pages never contain keys and set no cookies                   0.58s

   PASS  Tests\Feature\CheckoutTest
  ✓ a paid order delivers keys and empties the cart                      0.11s
  ✓ a failed payment keeps the cart and gives no keys                    0.10s
  ✓ sending the same checkout twice creates one order                    0.10s
  ✓ the same attempt id from another customer is a separate order        0.12s
  ✓ checkout stops when the price changed                                0.10s
  ✓ an invented total never becomes the price                            0.07s
  ✓ checkout stops when stock ran out                                    0.09s
  ✓ checkout needs items and valid input                                 0.03s
  ✓ the last key is sold once                                            0.09s
  ✓ an offer that left the shop cannot be bought                         0.07s
  ✓ keys are encrypted and hidden by default                             0.04s
  ✓ customers only see their own orders                                  0.09s
  ✓ the order list is paged newest first and without keys                0.04s
  ✓ an old order keeps its details when the catalogue changes            0.09s

   PASS  Tests\Feature\DatabaseAccessTest
  ✓ every table is closed for other database roles                       0.03s

   PASS  Tests\Feature\HomepageTest
  ✓ the database decides which blocks are shown                          0.04s
  ✓ banners come from the database                                       0.06s
  ✓ each product block makes its own choice                              0.09s
  ✓ the block size comes from the database                               0.64s
  ✓ an empty shop gives empty blocks                                     0.05s

   PASS  Tests\Feature\SearchTest
  ✓ search finds with data set "typo from the assignment"                0.11s
  ✓ search finds with data set "swapped letters"                         0.11s
  ✓ search finds with data set "missing letter"                          0.09s
  ✓ search finds with data set "typo plus correct word"                  0.09s
  ✓ search finds with data set "part of a word"                          0.10s
  ✓ search finds with data set "capitals"                                0.09s
  ✓ search finds with data set "words in another order"                  0.11s
  ✓ search finds with data set "without the accent"                      0.09s
  ✓ search finds with data set "with the accent"                         0.09s
  ✓ search finds with data set "without apostrophe and dash"             0.09s
  ✓ nonsense finds nothing with data set "random letters"                0.10s
  ✓ nonsense finds nothing with data set "wildcards"                     0.09s
  ✓ nonsense finds nothing with data set "only symbols"                  0.09s
  ✓ nonsense finds nothing with data set "sql"                           0.10s
  ✓ the results page supports search with filters                        0.09s
  ✓ the number of suggestions is limited and a term is required          0.09s

  Tests:    87 passed (397 assertions)
  Duration: 9.40s
```

## Storefront: `npx vitest run --reporter=verbose`

```
 Test Files  3 passed (3)
      Tests  58 passed (58)
```

## Browser: `npx playwright test`

```
✓   2 [desktop] › tests/layout.spec.ts:8:3 › /store fits the screen and has no accessibility errors (3.0s)
✓   3 [desktop] › tests/layout.spec.ts:8:3 › / fits the screen and has no accessibility errors (3.8s)
✓   4 [desktop] › tests/layout.spec.ts:8:3 › /search?q=mario fits the screen and has no accessibility errors (2.1s)
✓   5 [desktop] › tests/layout.spec.ts:8:3 › /product/elden-ring fits the screen and has no accessibility errors (2.5s)
✓   6 [desktop] › tests/layout.spec.ts:8:3 › /cart fits the screen and has no accessibility errors (1.7s)
✓   1 [desktop] › tests/journey.spec.ts:4:1 › a guest searches, compares, registers at checkout, pays and gets a key (7.0s)
✓   7 [desktop] › tests/layout.spec.ts:8:3 › /login fits the screen and has no accessibility errors (1.6s)
✓   8 [desktop] › tests/layout.spec.ts:8:3 › /register fits the screen and has no accessibility errors (1.6s)
✓   9 [desktop] › tests/layout.spec.ts:8:3 › /about fits the screen and has no accessibility errors (1.8s)
✓  10 [desktop] › tests/layout.spec.ts:8:3 › /nothing-here fits the screen and has no accessibility errors (1.9s)
✓  12 [desktop] › tests/layout.spec.ts:32:1 › the menu or filter panel for small screens opens and works (2.4s)
✓  13 [desktop] › tests/problems.spec.ts:4:1 › four customers want the last keys at the same moment: no key is sold twice (1.5s)
✓  14 [desktop] › tests/problems.spec.ts:26:1 › the same payment sent five times at once creates one order (809ms)
✓  15 [desktop] › tests/problems.spec.ts:40:1 › another customer cannot open my order (3.4s)
✓  16 [desktop] › tests/problems.spec.ts:52:1 › a double click on Pay buys once (2.9s)
✓  17 [desktop] › tests/problems.spec.ts:62:1 › an expired session at checkout asks to log in again (2.6s)
✓  11 [desktop] › tests/layout.spec.ts:18:1 › customer pages fit the screen and have no accessibility errors (9.4s)
✓  18 [desktop] › tests/problems.spec.ts:72:1 › a broken API shows a message and recovers with Try again (4.0s)
✓  19 [desktop] › tests/problems.spec.ts:82:1 › a slow connection shows loading shapes, a missing picture a neutral cover (2.2s)
✓  20 [desktop] › tests/store.spec.ts:3:1 › filters, sorting and pages work together and survive a refresh and the Back button (2.4s)
✓  22 [desktop] › tests/store.spec.ts:37:1 › a sold out product cannot be bought (739ms)
✓  21 [desktop] › tests/store.spec.ts:26:1 › a page behind the last one and an impossible filter explain themselves (1.8s)
✓  25 [phone] › tests/layout.spec.ts:8:3 › / fits the screen and has no accessibility errors (5.6s)
✓  24 [phone] › tests/journey.spec.ts:4:1 › a guest searches, compares, registers at checkout, pays and gets a key (7.5s)
✓  23 [desktop] › tests/store.spec.ts:43:1 › every link on the homepage leads to a page that exists (10.4s)
✓  26 [phone] › tests/layout.spec.ts:8:3 › /store fits the screen and has no accessibility errors (3.7s)
✓  27 [phone] › tests/layout.spec.ts:8:3 › /search?q=mario fits the screen and has no accessibility errors (2.6s)
✓  28 [phone] › tests/layout.spec.ts:8:3 › /cart fits the screen and has no accessibility errors (1.7s)
✓  29 [phone] › tests/layout.spec.ts:8:3 › /login fits the screen and has no accessibility errors (1.8s)
✓  30 [phone] › tests/layout.spec.ts:8:3 › /product/elden-ring fits the screen and has no accessibility errors (2.6s)
✓  31 [phone] › tests/layout.spec.ts:8:3 › /register fits the screen and has no accessibility errors (1.9s)
✓  32 [phone] › tests/layout.spec.ts:8:3 › /about fits the screen and has no accessibility errors (1.9s)
✓  33 [phone] › tests/layout.spec.ts:8:3 › /nothing-here fits the screen and has no accessibility errors (2.2s)
✓  35 [phone] › tests/layout.spec.ts:32:1 › the menu or filter panel for small screens opens and works (2.3s)
✓  34 [phone] › tests/layout.spec.ts:18:1 › customer pages fit the screen and have no accessibility errors (6.9s)
35 passed (49.8s)
```
