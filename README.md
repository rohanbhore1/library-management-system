# Library Management System

## What Is This?

A clean, minimal library app where you can browse 200 books across eight genres, check them out using just your email address, and return them when you're done. It's designed to show how a production-grade web application is built — from the database to the UI — using modern tools and sensible engineering practices. There's no account registration, no payments, and no installation beyond Node.js.

---

## Before You Start

You need:
- **Node.js 18 or higher** — [Download here](https://nodejs.org/en/download)
- **npm** — included with Node.js
- **A terminal** — Terminal on Mac, Command Prompt on Windows, or any shell on Linux

That's all. No Docker. No database setup. No configuration files to edit.

---

## Running the App

**Step 1: Get the code**
```bash
git clone https://github.com/YOUR_USERNAME/library-management-system
cd library-management-system
```

**Step 2: Run setup**
```bash
npm start
```

**Step 3: Wait for this message:**
```
✅ Everything is ready!
📚 Open: http://localhost:5173
```

**Step 4: Open your browser to [http://localhost:5173](http://localhost:5173)**

> **Note:** The first run takes about a minute — it installs dependencies, creates the database, and loads all 200 books automatically. Subsequent starts are much faster.

---

## Stopping and Starting

| Command | What it does |
|---|---|
| `npm stop` | Stops both the backend and frontend |
| `npm start` | Starts everything again |
| `npm run reset` | Wipes all checkout history and reloads 200 books fresh |

A reset clears all checkout records and reseeds the book catalog. Your browser preferences (dark mode, saved email) are stored in your browser and are not affected.

---

## Troubleshooting

**The app won't start?**
Make sure Node.js 18+ is installed: `node --version`. If it's below 18, [download the LTS version](https://nodejs.org/en/download).

**Port already in use?**
`npm start` detects port conflicts automatically and switches to an available port. If you still see errors, run `npm stop` then `npm start`.

**Something looks broken?**
Run `npm run reset` — this starts completely fresh with a clean database and all 200 books.

See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for a full guide.

---

## How to Use the App

**Browsing books:**
The home page shows all 200 books in a responsive grid. Scroll down to load more automatically.

**Filtering by genre:**
Click any genre tab (Fiction, Technology, Science, etc.) to show only books in that category. Click "All" to return to the full catalog.

**Searching:**
Type in the search box to find books by title or author. Results update as you type.

**Checking out a book:**
Click "Check Out" on any available book. If it's your first checkout, you'll be asked for your email — this is how the system tracks your books. No password needed. You can check out up to **3 books at a time**.

**Returning a book:**
Click "Return a Book" in the navigation. Select the book you want to return, optionally add a condition note, and click the return button.

**What the availability badges mean:**
- 🟢 "X of Y copies available" — you can check it out
- 🔴 "All copies checked out" — wait for someone to return it

---

## Running Tests

**Backend tests:**
```bash
cd backend
npm install
npm test
```

**Frontend tests:**
```bash
cd frontend
npm install
npm test
```

---

## Project Structure

```
library-management-system/
├── setup.js          One command to install, configure, and start everything
├── stop.js           Gracefully stops all background processes
├── reset.js          Wipes the database and starts fresh
├── frontend/         React app — what you see in the browser
│   └── src/
│       ├── components/   Reusable UI pieces (BookCard, Navbar, modals)
│       ├── pages/        Full page views (HomePage, ReturnPage)
│       ├── hooks/        Data fetching logic (useBooks, useCheckout, etc.)
│       ├── store/        Zustand store for the email session
│       ├── lib/          Axios instance with retry logic
│       └── types/        TypeScript type definitions
└── backend/          Express API — the server
    ├── src/
    │   ├── routes/       HTTP endpoint definitions
    │   ├── controllers/  Business logic for each endpoint
    │   ├── middleware/    Error handling, rate limiting, validation
    │   └── utils/        Custom error classes
    └── prisma/
        ├── schema.prisma Database schema (Book, User, Checkout)
        └── seed.ts       200 books across 8 genres
```

---

## Architecture

```
Browser (React + Zustand + React Query)
       ↓ HTTP REST via Axios
Express API (Node.js + TypeScript)
       ↓ Prisma ORM
SQLite Database (dev.db file)
```

| Layer | Technology | Why Chosen |
|---|---|---|
| UI Framework | React 18 | Industry standard, hooks-first, excellent ecosystem |
| Build Tool | Vite | Fast hot reload, first-class TypeScript support |
| Server State | TanStack React Query | Caching, background sync, pagination built in |
| Client State | Zustand | Tiny, no boilerplate, localStorage persistence built in |
| Forms | React Hook Form + Zod | Validated forms with TypeScript-safe schemas |
| HTTP Client | Axios | Interceptors for retry logic and request cancellation |
| Virtual List | TanStack Virtual | Renders only visible items — handles 200+ cards efficiently |
| Styling | Tailwind CSS | Utility-first, dark mode built in, no runtime overhead |
| Backend Framework | Express | Simple, well-understood, appropriate for this scale |
| ORM | Prisma | Type-safe queries, migrations, multi-DB support |
| Database | SQLite | Zero install, file-based, PostgreSQL migration is 2 lines |
| Validation | Zod | Schema-first, runtime type checking, excellent TypeScript integration |
| Testing (backend) | Jest + Supertest | Real DB integration tests with no mocking |
| Testing (frontend) | Vitest + Testing Library | Fast, compatible with Vite, component-level testing |

---

## Data Models

**User**
A library member identified by email. Name is derived from the email prefix ("alice@example.com" → "alice"). Created automatically on first checkout — no registration step.

| Field | Type | Description |
|---|---|---|
| id | String (CUID) | Unique identifier |
| email | String | Unique — how the system identifies you |
| name | String | Derived from email prefix |
| createdAt | DateTime | When you first checked out a book |

**Book**
A book in the catalog with copy tracking. `availableCopies` is always between 0 and `totalCopies`.

| Field | Type | Description |
|---|---|---|
| id | String (CUID) | Unique identifier |
| title | String | Book title |
| author | String | Author name(s) |
| isbn | String | ISBN-13, unique — used for cover images |
| genre | Genre enum | One of 8 genres |
| description | String | Short description |
| coverImageUrl | String | From Open Library (by ISBN) |
| totalCopies | Int | How many copies the library owns |
| availableCopies | Int | How many are available right now |

**Checkout**
A record of a user borrowing a book. Created on checkout, updated on return. `status` is ACTIVE while borrowed, RETURNED when returned.

| Field | Type | Description |
|---|---|---|
| id | String (CUID) | Unique identifier |
| userId | String | FK → User |
| bookId | String | FK → Book |
| checkedOutAt | DateTime | When the checkout happened |
| dueDate | DateTime | When it should be returned |
| returnedAt | DateTime? | Null until returned |
| conditionNotes | String? | Optional notes on condition at return |
| status | ACTIVE / RETURNED / OVERDUE | Current state |

---

## API Reference

### GET /api/books
Browse the book catalog with optional filtering and pagination.

**Query params:**
- `page` — page number (default: 1)
- `limit` — books per page (default: 20, max: 20)
- `genre` — one of: FICTION, NON_FICTION, SCIENCE, TECHNOLOGY, HISTORY, BIOGRAPHY, MYSTERY, FANTASY
- `search` — text search across title and author

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "books": [...],
    "pagination": { "total": 200, "page": 1, "limit": 20, "totalPages": 10, "hasNextPage": true }
  }
}
```

---

### POST /api/checkout
Check out a book for a user. Creates the user if they don't exist yet.

**Body:**
```json
{ "bookId": "...", "userEmail": "you@example.com", "dueDate": "2024-04-01T00:00:00Z" }
```

**Response:** `201 Created`
```json
{ "success": true, "data": { "checkout": { ...checkout, book: {...}, user: {...} } } }
```

**Errors:**
- `404 BOOK_NOT_FOUND` — bookId doesn't exist
- `409 NO_COPIES_AVAILABLE` — all copies are checked out
- `409 MAX_CHECKOUTS_REACHED` — user already has 3 active checkouts
- `400 VALIDATION_ERROR` — invalid body shape

---

### POST /api/return
Return an active checkout.

**Body:**
```json
{ "checkoutId": "...", "conditionNotes": "Optional notes" }
```

**Response:** `200 OK`
```json
{ "success": true, "data": { "checkout": { ...checkout, book: {...} } } }
```

**Errors:**
- `404 CHECKOUT_NOT_FOUND` — checkoutId doesn't exist
- `409 ALREADY_RETURNED` — already returned
- `400 VALIDATION_ERROR` — invalid body shape

---

### GET /api/checkouts/:email
Active checkouts for a given email address.

**Response:** `200 OK` (empty array for unknown email — not an error)
```json
{
  "success": true,
  "data": {
    "checkouts": [
      { "checkout": { ...checkout, book: {...} }, "overdue": false, "daysOverdue": null }
    ]
  }
}
```

---

### GET /health
Used by `setup.js` to know when the backend is ready.

**Response:** `200 OK`
```json
{ "status": "ok", "timestamp": "2024-01-01T00:00:00.000Z" }
```

---

## Performance and Scalability Decisions

**Virtual list rendering**
Rendering 200 book cards at once would add 200 DOM nodes to the page, each with images and event handlers. On slower devices this causes visible lag. Virtual rendering (windowing) only renders the cards you can currently see, plus a few extras as a buffer. Scrolling feels instant because new cards render just as they scroll into view.

**Pagination at 20**
Loading all 200 books in one API response would slow down every page load. 20 books per page means the first response is fast, and infinite scroll loads more only when needed. The page size cap (maximum 20) prevents clients from accidentally requesting everything.

**Database indexes**
When you filter by genre or search for an author, the database can either scan every row or use an index — like looking up a word in a book's index rather than reading every page. We add indexes on `genre`, `isbn`, and `availableCopies` on books, and on `userId`, `bookId`, and `status` on checkouts.

**SQLite write serialization**
Imagine two people trying to check out the last copy of a book at exactly the same moment. In SQLite, writes are serialized — one request finishes before the next starts. Our checkout and return logic reads the available copy count and then changes it inside a single transaction. The first request sees 1 copy and takes it. By the time the second request runs, it sees 0 copies and returns a "no copies available" error. No copies are double-allocated.

On PostgreSQL in production, we'd add `SELECT FOR UPDATE` inside the transaction to lock the row while we decide, achieving the same guarantee with concurrent connections.

**Transactions for atomicity**
"Atomic" means all-or-nothing. When checking out a book, we: (1) verify the book exists, (2) verify copies are available, (3) decrement the count, (4) create the checkout record. If any step fails (e.g., another request snagged the last copy), the entire operation rolls back — the count stays at its original value and no checkout record is created. Partial state is impossible.

**No message queue**
For background jobs like sending email reminders for overdue books, a queue (like Redis + Bull) would be the right tool. We don't send emails, so we don't need a queue. The architecture is designed to add one later without structural changes.

**Graceful shutdown**
When the server receives a stop signal, it stops accepting new requests but lets in-flight requests finish. If they take too long (more than 10 seconds), it force-quits. This means a user mid-checkout never sees a partial or broken response.

**AbortController per request**
When you switch genre filters quickly, old requests that are still loading become stale. React Query's `signal` cancels in-flight requests when a new query supersedes them. Without this, a slow "Fiction" response could arrive after you've already switched to "Technology," overwriting the correct results.

**Retry with exponential backoff — reads only**
If the backend returns a server error on a GET request, we retry up to 3 times with 1s, 2s, 4s delays. This handles brief server hiccups without user action. We never retry POST requests — retrying a checkout could result in checking out the same book twice, which would be wrong.

---

## Assumptions and Design Decisions

**SQLite for development**
SQLite requires no installation and stores everything in a single file. It's the right choice for getting started quickly. Migrating to PostgreSQL requires exactly two changes:
1. In `backend/prisma/schema.prisma`: change `provider = "sqlite"` to `provider = "postgresql"`
2. In `backend/.env`: change `DATABASE_URL` to a PostgreSQL connection string

Then run `npx prisma migrate deploy`. No application code changes.

**No authentication**
The requirements specify no authentication. In a production system, you'd add JWT tokens for session management and OAuth2 (Google, GitHub) for login. The main changes would be: replace the Zustand email store with a JWT stored in an HttpOnly cookie, add authentication middleware to routes, and update the frontend to handle auth state. The API contract and data models don't change.

**Email guest session**
Storing the email in localStorage is a convenience, not a security mechanism. Any email can be typed to see any user's checkouts. In production, this would be replaced by a proper authentication system where only authenticated users can see their own data.

**Fixed 200-book catalog**
The 200 books are seeded once and not user-editable. Adding admin features to manage the catalog was out of scope. The seed is idempotent — running `npm start` multiple times won't duplicate books.

**Copy-based availability instead of a boolean flag**
Rather than `isAvailable: boolean`, we track `availableCopies: Int`. This supports multiple physical copies of the same book, shows exactly how many are available, and enables atomic increment/decrement without needing a separate copies table.

**GET-only retry**
We retry GET requests because they're idempotent — getting the book list twice gives the same result. POST requests are never retried because they have side effects. Retrying a failed checkout could, under certain race conditions, check out the same book twice.

**Idempotent seed**
The seed script checks if books already exist before inserting. Running `npm start` multiple times is safe — the seed runs but does nothing if the database already has books.

---

## Production Considerations

What would be added at scale and why each was omitted here:

- **PostgreSQL** — Two-line migration path documented above. SQLite is fine for development and light production load but doesn't support concurrent writes across multiple server instances.
- **Authentication** — JWT + OAuth2. Omitted per requirements; architecture supports adding it without structural changes.
- **Redis cache** — For the book catalog, which changes rarely. Would cache paginated results and invalidate on admin edits. Not needed for 200 static books.
- **Horizontal scaling** — The API is stateless (no in-memory session, no local file state beyond SQLite). With PostgreSQL, you can run multiple API instances behind a load balancer without any code changes.
- **Bull + Redis queue** — For background jobs: overdue notifications, reservation waitlists, etc. Not needed here because there are no background jobs.
- **Structured logging** — Winston or Pino writing JSON logs to a file, consumed by a log aggregator (Datadog, Logtail). Morgan in dev is sufficient for now.
- **Secrets management** — AWS Secrets Manager or HashiCorp Vault instead of `.env` files. For local development, `.env` is the right tool.
- **HTTPS** — TLS termination at the load balancer or reverse proxy (nginx, Caddy). Not needed for localhost development.

The architecture supports adding each of these without structural changes — the layered design, stateless API, and atomic transactions are the foundations that make scaling straightforward.
