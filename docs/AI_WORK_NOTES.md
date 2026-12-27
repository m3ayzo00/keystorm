# Work notes by the AI

This is **not** a part of the conversation. The real messages are in [AI_CONVERSATION_LOG.md](../AI_CONVERSATION_LOG.md). Claude wrote this summary afterwards, because most of the building, testing and fixing was done with tools and not discussed in chat.

## The work, problem by problem

| Phase | What Claude did | Problems and how they were solved |
|---|---|---|
| Research | Looked at the current Eneba website for layout and colours. Compared free hosting services | Render's free database disappears after 30 days, so the first plan used Neon. hamza later chose Supabase |
| Plan and database | Wrote `docs/PLAN.md`, 14 tables with rules inside the database | |
| Artwork | Wrote a script that draws 46 covers and 4 banners, because official box art is copyrighted | Some shapes were hidden behind titles or looked like PlayStation symbols, so they were redrawn |
| API | Services, controllers, validation, search, checkout, seed data | First complete run: 83 of 87 tests passed. The four problems were fixed. The search also learned to handle swapped letters |
| Storefront | All pages, design system, tests | The first look in a browser showed a header that was too wide on phones and a filter in the wrong place |
| Browser tests | Complete journey, attacks on the checkout (double clicks, simultaneous purchases), phone and tablet, accessibility | Found a list that confused screen readers and a filter tick that jumped back. Both were fixed |
| Docker, CI, hosting files | Built both images and walked through the shop in Docker | The Debian package server was blocked in Claude's environment, see TESTING.md |
| Self-review | Read the security-sensitive code again | Two customers buying the same products in a different order could have blocked each other. Fixed by always updating in the same order |
| Continuous integration | Pushed the project to GitHub and watched the first automatic run | One storefront test failed there: after logging out, the login page could open instead of the homepage. It never failed on the faster development computer. The cause was the order of two steps. It was fixed, and the test now catches this mistake on every computer |

## The number of tests

Some checklists in the conversation say 87 backend tests. The first complete version had 86. The reason for the difference was not written down. Both numbers were complete runs in which every test passed. Later one test for the closed database tables was added, so it is 87 again.

## Decisions that Claude made because the brief left them open

- The website has its own name, **Keystorm**, so nobody can confuse it with Eneba.
- PostgreSQL instead of MySQL, because its trigram search can handle typing mistakes.
- Login with a protected cookie instead of a token that JavaScript can read.
- The visitor chooses whether the pretend payment works or fails. There is no card form at all, not even a fake one.
- `/orders/{number}` uses the order number instead of the internal id.
