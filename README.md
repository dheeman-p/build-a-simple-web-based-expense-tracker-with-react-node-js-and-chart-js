# Expense Tracker MVP

A small single-user expense tracker with a React/Vite frontend, an Express API, and a local SQLite database. It lets you add expenses, view recent entries, and see monthly spending totals in a Chart.js bar chart.

## What is included

- Expense form with amount, date, description, category, and payment method fields
- Express JSON API for creating and listing expenses
- SQLite persistence in `data/expenses.sqlite`
- Monthly totals endpoint grouped by `YYYY-MM`
- Chart.js monthly trend view

This is intentionally a local MVP: there is no authentication, no multi-user data model, and no hosted deployment configuration.

## Local setup

```bash
npm ci
npm run dev
```

`npm ci` installs the React/Vite toolchain plus Tailwind, PostCSS, and Autoprefixer for frontend styling.

The combined dev command starts both processes:

- API: http://localhost:3001
- Frontend: http://localhost:5173

Vite proxies `/api` requests to the Express server during local development.

For production-style local usage:

```bash
npm run build
npm start
```

## Frontend styling

Tailwind is wired into Vite through `tailwind.config.js`, `postcss.config.js`, and the directives in `src/App.css`.
Keep global styles in `src/App.css` limited to document-wide defaults, and prefer Tailwind utility classes in React JSX for new component styling.

## Tests

```bash
npm run test
```

Or run the focused proof commands:

```bash
npm run build
npx vitest run tests/expenses-api.test.js src/App.test.jsx
```

## API endpoints

### `GET /api/health`

Returns a simple health response.

```json
{ "ok": true }
```

### `GET /api/expenses`

Returns saved expenses ordered by newest expense date first.

```json
{
  "expenses": [
    {
      "id": 1,
      "amount": 42.5,
      "date": "2026-01-15",
      "description": "Coffee with client",
      "category": "Meals",
      "paymentMethod": "Credit card",
      "createdAt": "2026-01-15 10:00:00"
    }
  ]
}
```

### `POST /api/expenses`

Creates an expense. `amount` must be a positive number and `date` must be a valid `YYYY-MM-DD` ISO date.

```json
{
  "amount": 42.5,
  "date": "2026-01-15",
  "description": "Coffee with client",
  "category": "Meals",
  "paymentMethod": "Credit card"
}
```

### `GET /api/expenses/monthly-totals`

Returns totals grouped by month.

```json
{
  "monthlyTotals": [
    { "month": "2026-01", "total": 42.5 }
  ]
}
```
