# Security

Keystorm is a demonstration. It has **not** been checked by an independent security expert, and nobody should assume that it is completely secure.

## Security objectives

- Only customers themselves can use their account, see their orders and read their keys.
- Prices, totals and stock are always decided by the server.
- The same key is never sold twice and the same checkout never makes two orders.
- Unsold keys and personal data never appear in public answers.
- Passwords and other secrets are never in the repository.

## Data protection requirements

| Data | Protection |
|---|---|
| Passwords | Stored as a bcrypt hash |
| Demo keys | Encrypted in the database. Only sent to the buyer, on the order page |
| Session | Stored encrypted on the server. The browser only gets a random cookie |
| Traffic in production | HTTPS only, secure cookies, encrypted database connection |
| Payment data | None. There is no field for a card number |

## Security assumptions

- Vercel, Render and Supabase protect their own systems and their accounts have strong passwords with two-step login.
- `APP_KEY` stays secret. Somebody who has it and the database can read the demo keys.
- The Laravel and npm packages are trustworthy. The automatic checks look for known problems.
- The visitor's device and browser are not infected.

## Authentication requirements

- Login uses Laravel Sanctum with a cookie that JavaScript cannot read (`HttpOnly`, `SameSite=Lax`).
- Every change needs a CSRF token, so other websites cannot act for a customer.
- The session id changes at login. Logout ends the session on the server.
- A wrong email and a wrong password give the same message.
- 10 login or registration attempts per minute for one address and for one account.
- Passwords have at least 8 characters with a letter and a number.
- Checkout and orders need a login. The server looks up an order only among the customer's own orders, and a stranger gets 404.

## Privacy requirements

- Supabase could offer tables directly to browsers. This shop does not use that, and every table is closed for all roles except the one of the API (row level security).
- We store only a name, an email address, a hashed password, the cart and the demo orders.
- There is no tracking, advertising or analytics. The two cookies are necessary for the login and for form protection.
- The web server in our Docker image does not write an access log. The hosting companies may keep their own logs.
- Guest carts are deleted after 30 days.

## Known limitations

- Email addresses are not verified and there is no password reset, because the demo sends no emails.
- Registration tells you when an email address is already in use, so somebody can find out whether an address has an account. The request limit slows this down.
- There is no two-step login.
- A customer cannot delete or download their data by themselves. The project owner has to do it in the database.
- The request limits use the visitor's address as the hosting service reports it. Somebody who calls the Render address directly can fake it. The limit per account still works.
- `style-src 'unsafe-inline'` is allowed because the library for notifications needs it. Scripts are restricted to our own files.
- Anybody can register, so a visitor could buy all demo keys and leave the shop sold out.

## Review status

| Check | Status on 27 December 2026 |
|---|---|
| Self-check by the AI that wrote the code: login, order ownership, checkout, SQL, output, secrets in the repository | Done. One possible deadlock at checkout was found and fixed |
| Automatic tests for the rules above | Pass, see [TESTING.md](TESTING.md) |
| `composer audit` and `npm audit` | No known problems on that day |
| **Independent review by a person** | **Not done** |

A self-check is not an independent review, because the author easily misses their own mistakes.

## Outstanding security concerns

1. The assignment asks for an independent review before deployment. It is still open. On 27 December 2026 the project owner decided to put the demo online without waiting for it, because it only has fictional products, payments and keys.
2. HTTPS, secure cookies, security headers, closed tables and refused strangers were checked on the live website. The request limits were not tested there.
3. Supabase's own check advises moving the two search extensions out of the `public` schema. That is not done, because the public role cannot read any table here.

No critical problem is known at this moment. That does not prove that there is none.

## Reporting a problem

Please do not open a public issue. Use **Security > Report a vulnerability** in this GitHub repository (the owner has to switch on *private vulnerability reporting* in the repository settings). Describe the steps, and use your own test account only. This is a student project, so there is no reward and no promised answer time.
