# AI conversation log

This project was built with **Claude** (Anthropic, model Opus 5.6) in Claude Code. hamza gave the assignment and the decisions. Claude wrote the plan, code, artwork, tests and documents.

This file has hamza's messages word for word, Claude's replies, and a summary of the work between them. The tool calls themselves (thousands of lines of commands and output) are not copied here. They are in the original Claude conversation, which hamza can share next to this file.

All times are in Lithuanian time (EET) on 27 December 2026.

## 17:24, hamza

> create aa folder name eneba Assignment in the desktop

Claude created the empty folder.

## 17:28, hamza

> Follow these instructions throughout development:
>
> * Inspect the existing project before making changes.
> * Create a clear implementation plan.
> * Build the actual application, not just a visual mockup.
> * Do not stop after generating the frontend.
> * Do not hardcode marketplace content in React.
> * Implement the backend and database completely.
> * Keep the code understandable.
> * Explain major decisions in simple English.
> * Test each phase before proceeding.
> * Maintain the full AI conversation history.
> * Document limitations and shortcuts honestly.
> * Never fabricate test results.
> * Never claim deployment without verification.
> * Avoid unnecessary complexity.
> * Prefer working features over unfinished features.
> * Keep security and privacy requirements throughout development.
> * Ask for approval before actions requiring external accounts or paid services.
>
> When encountering ambiguous requirements, choose a reasonable implementation and explain the decision.

**Claude:** I saved these as the project's standing rules, so all development here will follow them. To start building, I need the assignment itself. Can you paste the brief or attach the file here?

## 17:30, hamza: the brief

The brief is saved word for word in [docs/BRIEF.md](docs/BRIEF.md).

**Claude:** I'll check the workspace and the current Eneba site first, then write the implementation plan.

## 17:32, a decision

Claude found an earlier project of hamza on the Desktop, called "eneba web", and asked:

> **Build on your existing "eneba web" project, or start from scratch?**
> 1. Build on it, in the new folder (recommended by Claude, because it already used Laravel and React)
> 2. Start from scratch: "I write a completely new app and ignore the code in 'eneba web'."

**hamza chose:** Start from scratch.

**Claude:** Starting from scratch it is. I'll write a completely new app into "eneba Assignment" and leave "eneba web" as it is.

## 17:35 to 18:20, the work

| Phase | What Claude did | Problems and how they were solved |
|---|---|---|
| Research | Looked at the current Eneba website for layout and colours. Compared free hosting services | Render's free database disappears after 30 days, so the plan uses Neon |
| Plan and database | Wrote `docs/PLAN.md`, 14 tables with rules inside the database | |
| Artwork | Wrote a script that draws 46 covers and 4 banners, because official box art is copyrighted | Some shapes were hidden behind titles or looked like PlayStation symbols, so they were redrawn |
| API | Services, controllers, validation, search, checkout, seed data | First complete run: 83 of 87 tests passed. The four problems were fixed. The search also learned to handle swapped letters |
| Storefront | All pages, design system, tests | The first look in a browser showed a header that was too wide on phones and a filter in the wrong place |
| Browser tests | Complete journey, attacks on the checkout (double clicks, simultaneous purchases), phone and tablet, accessibility | Found a list that confused screen readers and a filter tick that jumped back. Both were fixed |
| Docker, CI, hosting files | Built both images and walked through the shop in Docker | The Debian package server was blocked in Claude's environment, see TESTING.md |
| Self-review | Read the security-sensitive code again | Two customers buying the same products in a different order could have blocked each other. Fixed by always updating in the same order |

## Decisions that Claude made because the brief left them open

- The website has its own name, **Keystorm**, so nobody can confuse it with Eneba.
- PostgreSQL instead of MySQL, because its trigram search can handle typing mistakes.
- Login with a protected cookie instead of a token that JavaScript can read.
- The visitor chooses whether the pretend payment works or fails. There is no card form at all, not even a fake one.
- `/orders/{number}` uses the order number instead of the internal id.
