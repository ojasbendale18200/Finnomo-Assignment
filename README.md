# 💰 Expense Tracker

A production-quality Expense Tracker built with **Node.js + Express + TypeScript** (backend), **MongoDB** (database), and **React + TypeScript** (frontend). Handles real-world concerns like idempotency, safe money storage, and duplicate submission prevention.

---

## 📁 Folder Structure

```
Fennomo-assignment/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment & DB configuration
│   │   │   ├── db.ts        # MongoDB connection with graceful shutdown
│   │   │   └── env.ts       # Centralized env var loading
│   │   ├── models/          # Mongoose schemas
│   │   │   ├── expense.model.ts      # Expense schema (UUID, paise amount)
│   │   │   └── idempotency.model.ts  # Idempotency key store (TTL: 24h)
│   │   ├── routes/          # Express route definitions
│   │   │   └── expense.routes.ts     # POST & GET /expenses
│   │   ├── services/        # Business logic (testable without Express)
│   │   │   └── expense.service.ts    # Create & query expenses
│   │   ├── middleware/       # Express middleware
│   │   │   ├── idempotency.ts        # Idempotency-Key header handling
│   │   │   ├── validateRequest.ts    # Zod schema validation
│   │   │   └── errorHandler.ts       # Global error handler
│   │   ├── utils/
│   │   │   └── money.ts     # Money validation utilities
│   │   ├── app.ts           # Express app setup
│   │   └── server.ts        # Entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/             # API client (fetch-based)
│   │   │   └── expenses.ts
│   │   ├── components/      # React components
│   │   │   ├── CategoryFilter/    # Chip-based category filter
│   │   │   ├── CategorySummary/   # Spending breakdown with recharts Doughnut graph
│   │   │   ├── ExpenseForm/       # Form with validation & submit protection
│   │   │   ├── ExpenseTable/      # react-virtuoso Virtualized sortable table
│   │   │   └── LoadingSpinner/    # Reusable spinner
│   │   ├── hooks/
│   │   │   └── useExpenses.ts        # Central state management hook
│   │   ├── types/
│   │   │   └── expense.ts           # Shared TypeScript interfaces
│   │   ├── utils/
│   │   │   └── format.ts           # Currency & date formatting
│   │   ├── App.tsx
│   │   ├── App.css          # Full design system (dark theme)
│   │   └── index.css
│   ├── package.json
│   └── vite.config.ts       # Vite config with API proxy
└── README.md
```

## ✨ New Production Enhancements

1. **List Virtualization (`react-virtuoso`)**: Natively bound DOM `<table />` elements handling 10,000+ items optimally scaling performance and frame rates dynamically.
2. **WCAG Accessibility**: Complete coverage of `aria-live` notification triggers, strict `role="group"` and `aria-pressed` structures, and semantic `<main>` boundaries native to screen readers!
3. **Comprehensive Unit Testing**: Formatted strictly with **Jest + React Testing Library** (39 precise tests handling everything from API schema logic to component UI interactions).
4. **Data Visualization (`recharts`)**: Gorgeous interactive scalable doughnut-chart graph toggle modes replacing static lists dynamically.
5. **Component Modularity**: Extensively refactored modular SCSS architecture scoping bindings exactly cleanly per functional UI component boundary.

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** v18+ (tested on v20.11.0)
- **MongoDB** running locally on port `27017` (or provide a connection string)
- **npm** v8+

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# In backend/, copy the example env file:
cp .env.example .env
```

Default `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expense-tracker
CORS_ORIGIN=http://localhost:5173
```

### 3. Start MongoDB

Ensure MongoDB is running. If using Docker:
```bash
docker run -d -p 27017:27017 --name mongo mongo:7
```

### 4. Run the App

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API requests to the backend on port `5000`.

---

## 📡 API Documentation

### `POST /expenses`

Creates a new expense record.

**Headers:**
| Header | Required | Description |
|--------|----------|-------------|
| `Content-Type` | Yes | `application/json` |
| `Idempotency-Key` | Yes | UUID v4 — prevents duplicate records |

**Body:**
```json
{
  "amount": 12550,
  "category": "Food & Dining",
  "description": "Lunch at cafe",
  "date": "2024-01-15T00:00:00.000Z"
}
```

> ⚠️ `amount` is in **paise** (smallest currency unit). ₹125.50 = `12550` paise.

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "amount": 12550,
    "category": "Food & Dining",
    "description": "Lunch at cafe",
    "date": "2024-01-15T00:00:00.000Z",
    "created_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Duplicate (same Idempotency-Key):** Returns the original `201` response — no new record.

**Validation Error (400):**
```json
{
  "error": "Validation failed",
  "details": [
    { "field": "amount", "message": "Amount must be positive" }
  ]
}
```

---

### `GET /expenses`

Returns all expenses with optional filtering and sorting.

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `category` | string | — | Filter by category (case-insensitive) |
| `sort` | `date_asc` \| `date_desc` | `date_desc` | Sort direction by date |

**Success Response (200):**
```json
{
  "success": true,
  "data": [ /* array of expense objects */ ],
  "count": 42
}
```

---

### Sample cURL Requests

```bash
# Create an expense
curl -X POST http://localhost:5000/expenses \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{
    "amount": 25000,
    "category": "Food & Dining",
    "description": "Team dinner",
    "date": "2024-01-15T00:00:00.000Z"
  }'

# Get all expenses (newest first)
curl http://localhost:5000/expenses

# Filter by category
curl "http://localhost:5000/expenses?category=Food%20%26%20Dining"

# Sort oldest first
curl "http://localhost:5000/expenses?sort=date_asc"

# Test idempotency — run the same request twice with the same key
KEY="test-key-123"
curl -X POST http://localhost:5000/expenses \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $KEY" \
  -d '{"amount": 5000, "category": "Other", "description": "Test", "date": "2024-01-15T00:00:00.000Z"}'

# Second call with same key — returns cached response, no duplicate
curl -X POST http://localhost:5000/expenses \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $KEY" \
  -d '{"amount": 5000, "category": "Other", "description": "Test", "date": "2024-01-15T00:00:00.000Z"}'

# Health check
curl http://localhost:5000/health
```

---

## 🧠 Key Design Decisions

### 1. Why MongoDB?

- **Flexible schema** — expense structures can evolve without migrations
- **TTL indexes** — automatic cleanup of idempotency keys (24h expiry)
- **Mongoose ODM** — provides validation and type safety
- **Fast setup** — ideal for a focused assignment; see trade-offs below

### 2. How Idempotency is Handled

The system uses an **Idempotency-Key header** pattern (same as Stripe's API):

1. Frontend generates a UUID (`crypto.randomUUID()`) for each form submission
2. Sends it as `Idempotency-Key` header with `POST /expenses`
3. Backend middleware checks the `idempotency_keys` collection:
   - **Key exists** → return cached response immediately (no duplicate record)
   - **Key is new** → process request, cache response + status code, return result
4. Keys auto-expire after **24 hours** via MongoDB TTL index

**What this prevents:**
- ✅ Double-click submissions
- ✅ Network retry (Axios/fetch retries)
- ✅ Page refresh after form submission
- ✅ Slow API response followed by user re-clicking

### 3. How Money is Stored Safely

All monetary values are stored as **integers in paise** (1 INR = 100 paise):

```
User types:    ₹125.50
Frontend:      Converts to 12550 (paise) via Math.round(125.50 * 100)
API:           Transmits 12550 as integer
Database:      Stores 12550 as Number (Mongoose validates it's an integer)
Display:       Converts back via Intl.NumberFormat → "₹125.50"
```

**Why not floating point?**
```javascript
0.1 + 0.2 === 0.3  // false! (0.30000000000000004)
```

Integer arithmetic has no precision issues: `10 + 20 === 30` ✅

### 4. Frontend Update Strategy — Safe Updates

We use **safe updates** (wait for server confirmation) instead of optimistic updates:

- **Why:** This is a financial application. Showing an expense that failed to save would mislead the user about their spending.
- **Trade-off:** Slightly slower perceived UX (user sees a loading spinner for ~200ms), but the data is always correct.
- **Mitigation:** Clear loading states and fast refetch keep the experience smooth.

---

## ⚠️ Trade-offs (Due to Time Constraints)

| Area | Current State | Production Improvement |
|------|--------------|----------------------|
| **Authentication** | None | JWT + refresh tokens, role-based access |
| **Pagination** | Virtualized Client-side List | Server-side cursor-based pagination for massive fetches |
| **Idempotency store** | MongoDB collection | Redis for sub-ms lookups |
| **Database** | MongoDB | PostgreSQL for stronger ACID guarantees in financial data |
| **Deployment** | Local development | Docker Compose, CI/CD pipeline, health checks |
| **Error monitoring** | Console logging | Sentry/Datadog integration |
| **Rate limiting** | None | Express-rate-limit or API gateway |
| **Expense operations** | Create + Read | Update, Delete, bulk operations |
| **Data export** | None | CSV/PDF export |

---

## 🔧 What I Would Improve in Production

1. **Authentication & Authorization** — JWT-based auth with user-scoped expenses
2. **PostgreSQL** — Stronger transactional guarantees for financial data
3. **Redis for idempotency** — Sub-millisecond key lookups instead of MongoDB queries
4. **Server-Side Pagination** — Cursor-based pagination with `created_at` for initial packet load scaling
5. **CI/CD** — GitHub Actions with lint, test, build, deploy stages
6. **Observability** — Structured logging (Winston/Pino), distributed tracing, error monitoring
7. **Rate limiting** — Prevent API abuse with per-IP and per-user rate limits
8. **Input sanitization** — DOMPurify for text fields, stricter category validation

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Backend | Express + TypeScript | Production-proven, excellent middleware ecosystem |
| Validation | Zod | Type-safe validation with TypeScript inference |
| Database | MongoDB + Mongoose | Flexible schema, TTL indexes for idempotency |
| Frontend | React + Vite | Fast dev server, hooks-based architecture |
| Testing  | Jest + RTL | Simulates DOM natively avoiding manual testing overlap |
| Display  | Recharts + Virtuoso | Optimized vector graphing and heavy-data DOM caching |
| Styling | Modular SCSS | Full scaling component layout, strict scoping without global overrides |
| IDs | UUID v4 | Portable, no info leakage (unlike ObjectId) |
