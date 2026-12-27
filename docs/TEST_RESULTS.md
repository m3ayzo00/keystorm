# Results of the last complete run

27 December 2026, in the development environment (Linux, PHP 8.3.6, PostgreSQL 16, Node 22, Chromium). This is the unchanged output of the test programs, without colours.

## Backend: `php artisan test`

```
PASS  Tests\Unit\ProductTest
  ✓ discount is rounded down and never invented with data set "half pri… 0.02s
  ✓ discount is rounded down and never invented with data set "rounded down"
  ✓ discount is rounded down and never invented with data set "same price"
  ✓ discount is rounded down and never invented with data set "more expensive"
  ✓ discount is rounded down and never invented with data set "less than one percent"
  ✓ discount is rounded down and never invented with data set "sold out"
  ✓ discount is rounded down and never invented with data set "no original price"

   PASS  Tests\Feature\AuthTest
  ✓ a visitor can register and is logged in                              0.48s
  ✓ registration explains what is wrong with data set "no name"          0.05s
  ✓ registration explains what is wrong with data set "not an email"     0.04s
  ✓ registration explains what is wrong with data set "email in use, ot… 0.03s
  ✓ registration explains what is wrong with data set "short password"   0.03s
  ✓ registration explains what is wrong with data set "password without… 0.03s
  ✓ registration explains what is wrong with data set "passwords differ… 0.03s
  ✓ a customer can log in and out                                        0.03s
  ✓ login does not reveal which part is wrong                            0.43s
  ✓ the session id changes at login                                      0.04s
  ✓ repeated login attempts are slowed down                              2.06s
  ✓ visitors cannot use customer routes with data set "log out"          0.03s
  ✓ visitors cannot use customer routes with data set "checkout"         0.03s
  ✓ visitors cannot use customer routes with data set "orders"           0.03s
  ✓ visitors cannot use customer routes with data set "one order"        0.03s

   PASS  Tests\Feature\CartTest
  ✓ the cart starts empty and looking does not create one                0.03s
  ✓ a guest cart is still there on the next request                      0.07s
  ✓ a price sent by the browser is ignored                               0.05s
  ✓ the cart always shows the current price                              0.06s
  ✓ adding the same offer twice raises the quantity                      0.06s
  ✓ nobody can add more than the stock or the limit                      0.07s
  ✓ offers that are not for sale cannot be added                         0.05s
  ✓ quantity can be changed and items removed                            0.07s
  ✓ nobody can change the cart of someone else                           0.05s
  ✓ the cart warns when stock drops later                                0.06s
  ✓ the guest cart moves into the account at login                       0.08s
  ✓ the account cart is hidden after logout                              0.07s
  ✓ old guest carts are cleaned up                                       0.04s

   PASS  Tests\Feature\CatalogueTest
  ✓ a card shows the cheapest price that is in stock                     0.07s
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
  ✓ every product appears on exactly one page                            0.08s
  ✓ hidden products are not visible anywhere                             0.04s
  ✓ a product can be opened by id or slug                                0.05s
  ✓ offers are sorted by stock then price then rating                    0.05s
  ✓ public pages never contain keys and set no cookies                   0.70s

   PASS  Tests\Feature\CheckoutTest
  ✓ a paid order delivers keys and empties the cart                      0.09s
  ✓ a failed payment keeps the cart and gives no keys                    0.09s
  ✓ sending the same checkout twice creates one order                    0.08s
  ✓ the same attempt id from another customer is a separate order        0.11s
  ✓ checkout stops when the price changed                                0.06s
  ✓ an invented total never becomes the price                            0.04s
  ✓ checkout stops when stock ran out                                    0.06s
  ✓ checkout needs items and valid input                                 0.03s
  ✓ the last key is sold once                                            0.06s
  ✓ an offer that left the shop cannot be bought                         0.09s
  ✓ keys are encrypted and hidden by default                             0.05s
  ✓ customers only see their own orders                                  0.09s
  ✓ the order list is paged newest first and without keys                0.07s
  ✓ an old order keeps its details when the catalogue changes            0.09s

   PASS  Tests\Feature\HomepageTest
  ✓ the database decides which blocks are shown                          0.04s
  ✓ banners come from the database                                       0.03s
  ✓ each product block makes its own choice                              0.06s
  ✓ the block size comes from the database                               0.61s
  ✓ an empty shop gives empty blocks                                     0.05s

   PASS  Tests\Feature\SearchTest
  ✓ search finds with data set "typo from the assignment"                0.09s
  ✓ search finds with data set "swapped letters"                         0.08s
  ✓ search finds with data set "missing letter"                          0.07s
  ✓ search finds with data set "typo plus correct word"                  0.10s
  ✓ search finds with data set "part of a word"                          0.06s
  ✓ search finds with data set "capitals"                                0.06s
  ✓ search finds with data set "words in another order"                  0.07s
  ✓ search finds with data set "without the accent"                      0.07s
  ✓ search finds with data set "with the accent"                         0.06s
  ✓ search finds with data set "without apostrophe and dash"             0.10s
  ✓ nonsense finds nothing with data set "random letters"                0.07s
  ✓ nonsense finds nothing with data set "wildcards"                     0.10s
  ✓ nonsense finds nothing with data set "only symbols"                  0.09s
  ✓ nonsense finds nothing with data set "sql"                           0.12s
  ✓ the results page supports search with filters                        0.06s
  ✓ the number of suggestions is limited and a term is required          0.07s

  Tests:    86 passed (396 assertions)
  Duration: 8.78s
```

## Storefront: `npx vitest run --reporter=verbose`

```
✓ src/test/utils.test.tsx > small helpers > writes prices in euro 5ms
✓ src/test/utils.test.tsx > small helpers > reads the filters from the address and writes the same address back 1ms
✓ src/test/utils.test.tsx > small helpers > treats page 0 as page 1 0ms
✓ src/test/utils.test.tsx > small helpers > treats page -3 as page 1 0ms
✓ src/test/utils.test.tsx > small helpers > treats page abc as page 1 0ms
✓ src/test/utils.test.tsx > small helpers > treats page 1.5 as page 1 0ms
✓ src/test/utils.test.tsx > small helpers > page 1 of 1 shows [1] 1ms
✓ src/test/utils.test.tsx > small helpers > page 1 of 3 shows [1,2,3] 0ms
✓ src/test/utils.test.tsx > small helpers > page 5 of 10 shows [1,null,4,5,6,null,10] 1ms
✓ src/test/utils.test.tsx > small helpers > page 10 of 10 shows [1,null,9,10] 0ms
✓ src/test/utils.test.tsx > small helpers > page 4 of 10 shows [1,2,3,4,5,null,10] 0ms
✓ src/test/utils.test.tsx > small helpers > does not follow https://evil.example after login 0ms
✓ src/test/utils.test.tsx > small helpers > does not follow //evil.example after login 1ms
✓ src/test/utils.test.tsx > small helpers > does not follow /\evil.example after login 0ms
✓ src/test/utils.test.tsx > small helpers > does not follow javascript:alert(1) after login 0ms
✓ src/test/utils.test.tsx > small helpers > does not follow null after login 0ms
✓ src/test/utils.test.tsx > small helpers > follows a path inside the shop 0ms
✓ src/test/utils.test.tsx > small helpers > shows a neutral picture when a cover is missing 127ms
✓ src/test/account.test.tsx > login > checks the form before sending it 445ms
✓ src/test/shopping.test.tsx > homepage > shows the blocks in the order that the API gives 610ms
✓ src/test/account.test.tsx > login > shows the answer of the server for a wrong password 222ms
✓ src/test/account.test.tsx > login > never sends somebody to another website after login 57ms
✓ src/test/account.test.tsx > registration > notices two different passwords 315ms
✓ src/test/shopping.test.tsx > homepage > keeps working when one block fails, and that block can be tried again 236ms
✓ src/test/shopping.test.tsx > homepage > shows loading shapes first and hides an empty block 405ms
✓ src/test/account.test.tsx > registration > creates the account and continues to the page the visitor wanted 301ms
✓ src/test/account.test.tsx > registration > shows a server error at the right field 283ms
✓ src/test/account.test.tsx > protected pages > /account asks a guest to log in 45ms
✓ src/test/account.test.tsx > protected pages > /orders asks a guest to log in 42ms
✓ src/test/shopping.test.tsx > product cards > shows price, old price, discount, platform, region and availability 253ms
✓ src/test/account.test.tsx > protected pages > /orders/KS-1 asks a guest to log in 55ms
✓ src/test/account.test.tsx > protected pages > /checkout asks a guest to log in 36ms
✓ src/test/account.test.tsx > protected pages > asks to log in again when the session has expired 72ms
✓ src/test/shopping.test.tsx > store > filters by platform and keeps the choice in the address 551ms
✓ src/test/account.test.tsx > protected pages > logs out and goes home 236ms
✓ src/test/shopping.test.tsx > store > goes back to page 1 when the sorting changes 108ms
✓ src/test/account.test.tsx > navigation > has a menu with the platforms from the API 160ms
✓ src/test/account.test.tsx > navigation > has a phone menu that opens and closes 117ms
✓ src/test/account.test.tsx > navigation > explains an unknown address 41ms
✓ src/test/account.test.tsx > talking to the server > gets a new security token and repeats the request when the old one expired 212ms
✓ src/test/shopping.test.tsx > store > checks the price range before it asks the server 336ms
✓ src/test/shopping.test.tsx > store > has page links that keep the filters, and explains a page that does not exist 361ms
✓ src/test/shopping.test.tsx > store > shows an empty message and an error message 191ms
✓ src/test/shopping.test.tsx > search > suggests products for a typing mistake and opens one with the keyboard 391ms
✓ src/test/shopping.test.tsx > search > opens the results page with Enter, and closes the list with Escape 393ms
✓ src/test/shopping.test.tsx > search > waits until the typing stops before it asks the server 360ms
✓ src/test/shopping.test.tsx > search > has a clear button and a message when nothing is found 388ms
✓ src/test/shopping.test.tsx > search > does nothing for an empty search 62ms
✓ src/test/shopping.test.tsx > product page > shows the details and every offer, and blocks a sold out seller 135ms
✓ src/test/shopping.test.tsx > product page > puts the chosen offer in the cart 271ms
✓ src/test/shopping.test.tsx > product page > says why adding did not work 184ms
✓ src/test/shopping.test.tsx > product page > explains an unknown product 85ms
✓ src/test/shopping.test.tsx > cart > changes the quantity up to the stock, updates the total and removes a product 119ms
✓ src/test/shopping.test.tsx > checkout > sends a guest to the login page and back to checkout 374ms
✓ src/test/shopping.test.tsx > checkout > keeps the cart after a declined payment and then pays with a new attempt 359ms
✓ src/test/shopping.test.tsx > checkout > reuses the same attempt when the connection drops, so nothing is bought twice 225ms
✓ src/test/shopping.test.tsx > orders > hides a key until the buyer wants to see it, and copies it 452ms
✓ src/test/shopping.test.tsx > orders > has a message when there are no orders 153ms
 Test Files  3 passed (3)
      Tests  58 passed (58)
```

## Browser: `npx playwright test`

```
✓   3 [desktop] › tests/layout.spec.ts:8:3 › /store fits the screen and has no accessibility errors (2.7s)
✓   2 [desktop] › tests/layout.spec.ts:8:3 › / fits the screen and has no accessibility errors (3.3s)
✓   4 [desktop] › tests/layout.spec.ts:8:3 › /search?q=mario fits the screen and has no accessibility errors (2.0s)
✓   5 [desktop] › tests/layout.spec.ts:8:3 › /product/elden-ring fits the screen and has no accessibility errors (2.1s)
✓   1 [desktop] › tests/journey.spec.ts:4:1 › a guest searches, compares, registers at checkout, pays and gets a key (5.6s)
✓   6 [desktop] › tests/layout.spec.ts:8:3 › /cart fits the screen and has no accessibility errors (1.4s)
✓   7 [desktop] › tests/layout.spec.ts:8:3 › /login fits the screen and has no accessibility errors (1.4s)
✓   8 [desktop] › tests/layout.spec.ts:8:3 › /register fits the screen and has no accessibility errors (1.5s)
✓   9 [desktop] › tests/layout.spec.ts:8:3 › /about fits the screen and has no accessibility errors (1.5s)
✓  10 [desktop] › tests/layout.spec.ts:8:3 › /nothing-here fits the screen and has no accessibility errors (1.7s)
✓  12 [desktop] › tests/layout.spec.ts:32:1 › the menu or filter panel for small screens opens and works (1.8s)
✓  13 [desktop] › tests/problems.spec.ts:4:1 › four customers want the last keys at the same moment: no key is sold twice (1.1s)
✓  14 [desktop] › tests/problems.spec.ts:26:1 › the same payment sent five times at once creates one order (664ms)
✓  15 [desktop] › tests/problems.spec.ts:40:1 › another customer cannot open my order (2.9s)
✓  16 [desktop] › tests/problems.spec.ts:52:1 › a double click on Pay buys once (3.1s)
✓  11 [desktop] › tests/layout.spec.ts:18:1 › customer pages fit the screen and have no accessibility errors (7.5s)
✓  17 [desktop] › tests/problems.spec.ts:62:1 › an expired session at checkout asks to log in again (2.5s)
✓  19 [desktop] › tests/problems.spec.ts:82:1 › a slow connection shows loading shapes, a missing picture a neutral cover (2.2s)
✓  20 [desktop] › tests/store.spec.ts:3:1 › filters, sorting and pages work together and survive a refresh and the Back button (2.2s)
✓  18 [desktop] › tests/problems.spec.ts:72:1 › a broken API shows a message and recovers with Try again (4.2s)
✓  22 [desktop] › tests/store.spec.ts:37:1 › a sold out product cannot be bought (942ms)
✓  21 [desktop] › tests/store.spec.ts:26:1 › a page behind the last one and an impossible filter explain themselves (1.6s)
✓  25 [phone] › tests/layout.spec.ts:8:3 › / fits the screen and has no accessibility errors (5.4s)
✓  24 [phone] › tests/journey.spec.ts:4:1 › a guest searches, compares, registers at checkout, pays and gets a key (7.7s)
✓  23 [desktop] › tests/store.spec.ts:43:1 › every link on the homepage leads to a page that exists (9.9s)
✓  26 [phone] › tests/layout.spec.ts:8:3 › /store fits the screen and has no accessibility errors (3.7s)
✓  27 [phone] › tests/layout.spec.ts:8:3 › /search?q=mario fits the screen and has no accessibility errors (2.3s)
✓  29 [phone] › tests/layout.spec.ts:8:3 › /cart fits the screen and has no accessibility errors (1.9s)
✓  30 [phone] › tests/layout.spec.ts:8:3 › /login fits the screen and has no accessibility errors (1.7s)
✓  28 [phone] › tests/layout.spec.ts:8:3 › /product/elden-ring fits the screen and has no accessibility errors (2.7s)
✓  31 [phone] › tests/layout.spec.ts:8:3 › /register fits the screen and has no accessibility errors (1.8s)
✓  32 [phone] › tests/layout.spec.ts:8:3 › /about fits the screen and has no accessibility errors (1.9s)
✓  33 [phone] › tests/layout.spec.ts:8:3 › /nothing-here fits the screen and has no accessibility errors (1.9s)
✓  35 [phone] › tests/layout.spec.ts:32:1 › the menu or filter panel for small screens opens and works (1.9s)
✓  34 [phone] › tests/layout.spec.ts:18:1 › customer pages fit the screen and have no accessibility errors (6.4s)
35 passed (46.1s)
```
