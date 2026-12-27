# Code tour

This page follows one purchase through the code. Read it with the files open. Afterwards you can explain how the shop works.

## One purchase, file by file

1. **The homepage opens.** `frontend/src/pages/HomePage.tsx` asks the API which blocks exist and in which order. `components/home/HomeSection.tsx` shows one block and loads its own products. On the server, `HomepageController` calls `HomepageService`, which decides what "best seller" or "deal" means.
2. **The visitor searches.** `components/layout/SearchBox.tsx` waits 250 ms after the last letter (`hooks/useDebounced.ts`) and asks for suggestions. `SearchService.php` first looks for exact parts of words, and compares spelling only if that finds nothing.
3. **They choose an offer.** `pages/ProductPage.tsx` shows the product and `components/product/OfferList.tsx` the sellers. "Buy now" sends only the offer number and a quantity.
4. **The cart is saved.** `CartService.php` checks the stock and saves the line. The answer is always the complete cart, and `hooks/useCart.ts` puts it in the shared memory of TanStack Query. That is why the number in the header changes too.
5. **The checkout asks for a login.** `routes/guards.tsx` sends guests to `/login?next=/checkout`. After the login, `CartService` moves the guest cart into the account.
6. **They pay.** `pages/CheckoutPage.tsx` makes an id for this attempt and sends it with the total that was on the screen. `CheckoutService.php` does the rest in one transaction. It is the most important file of the project, so read it completely.
7. **They get the key.** `pages/OrderPage.tsx` shows the order. `OrderController` only searches among the orders of the logged-in customer.

## Questions you may get

**What happens if two people buy the last key at the same moment?**
`CheckoutService` locks the row of the offer (`lockForUpdate`). The second buyer waits until the first is finished, then counts the unsold keys again and gets a message that it is sold out. A Playwright test does this with four customers at once.

**What if somebody clicks Pay twice, or the connection drops?**
Every attempt has an id (`idempotency_key`). If the server has seen it, it returns the first order. The database also has a unique rule for it, so even a mistake in the code could not create two orders.

**Can I change the price in the browser?**
You can, but nothing happens. The server never reads a price from the browser. It compares the total you saw with the real total, and stops if they are different, so you never pay an amount that you did not agree to.

**What is a deadlock, and how do you avoid it?**
Two checkouts could wait for each other forever if each holds a row that the other needs. That cannot happen here, because every checkout locks the rows in the same order, by id.

**Why Sanctum with cookies and not a token (JWT)?**
A token that JavaScript can read can be stolen by a bad script. Our cookie is `HttpOnly`, so JavaScript cannot read it. The price is that we need CSRF protection, which Laravel has built in.

**What is CSRF?**
Another website could make your browser send a request to our shop, with your cookie. So every change also needs a secret value that only our own pages can read. See `frontend/src/services/http.ts`.

**Why TanStack Query and not Redux?**
Almost all data belongs to the server. TanStack Query loads it, remembers it, and knows whether it is loading or failed. Only the login needs a React context.

**Why are there Services next to Controllers?**
A controller deals with the web: input and output. A service has the rules of the shop. They can be read and tested apart.

**What do Form Requests and Resources do?**
A Form Request checks the input before the controller runs. A Resource lists exactly which fields are sent, so a new database column never becomes public by accident.

**Why PostgreSQL?**
Its `pg_trgm` extension compares words by groups of three letters, which is a simple way to forgive typing mistakes.

**How do you know that it works?**
Rules are tested in PHPUnit on a real PostgreSQL database, pages with React Testing Library, and complete journeys with Playwright. GitHub Actions runs all of it on every push. It already found a mistake that never showed up on a faster computer: after logging out, the visitor sometimes landed on the login page.

**What would you do differently for a real shop?**
Emails, a real payment provider with webhooks, an admin screen, a queue for slow work, monitoring, and an independent security review.

## Try it yourself

- Give a product a new title in the database and reload the page. Nothing in React has to change.
- Set `is_active` to `false` for a row in `homepage_sections`. The block disappears.
- Remove `lockForUpdate()` in `CheckoutService.php` and run the browser tests. The test with four customers checks exactly this protection.
