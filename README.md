# FairSplit — Roommate Expense Splitter

A clean, modern web application for logging shared **groceries, Wi-Fi, and utility bills** and automatically calculating **who owes whom at month-end** with minimum-transfer debt simplification.

## Features

- **Log Shared Expenses** — Track groceries, Wi-Fi & internet, electricity, water, gas, household supplies, and other shared bills with optional notes.
- **Flexible Splitting** — Split equally (with easy roommate exclusion if someone was away), by **exact amounts**, or by **percentages**.
- **Exact Integer-Cent Math** — Avoids floating-point rounding drift (`$100 ÷ 3` allocates `$33.34`, `$33.33`, `$33.33` so totals always reconcile to the exact cent).
- **Month-End Settlement Engine** — Automatically computes each roommate's net balance and uses greedy minimum-transfer simplification to show the fewest payments needed to settle up.
- **Mark Payments as Paid** — Record completed reimbursements for any month (with undo support) and watch remaining balances drop to zero.
- **Monthly & All-Time Views** — Browse previous/next months or view overall totals across all time.
- **Category Breakdown & Summary Cards** — Visual spending breakdown for groceries, Wi-Fi, utilities, and household costs.
- **Search, Filter & Sort** — Filter by category, payer, or search keywords; sort by date or amount.
- **Export, Backup & Print** — Copy a ready-to-share plain-text summary for group chats, export a CSV spreadsheet, export/import JSON backups, or print a clean month-end statement.
- **Input Validation & Local Persistence** — Inline validation for amounts, dates, exact/percentage totals, and duplicate roommate names; automatic `localStorage` persistence with corrupted-data fallback.
- **Multi-Currency Support** — Switch between USD, INR, EUR, GBP, CAD, and AUD.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite 6** (fast dev server and production bundling)
- **Tailwind CSS 3** (responsive, accessible UI with print stylesheet)
- **Lucide React** (clean iconography)
- **Browser `localStorage`** (zero-backend persistence; optional API URL placeholder in `.env.example`)

## Project Structure

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── components/        # Modular UI components (Header, Modal, List, Settlement, etc.)
│   ├── config/            # Environment-driven configuration & supported currencies
│   ├── hooks/             # useExpenseStore hook for state, persistence & toasts
│   ├── types/             # TypeScript types & category metadata
│   ├── utils/             # Exact cent calculations, validation, formatting, storage & export
│   ├── App.tsx            # Root application layout
│   ├── index.css          # Tailwind layers & print styles
│   └── main.tsx           # Entry point
├── tests/
│   └── calculations.test.ts
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ or 22+ LTS recommended)
- **npm** 9+

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/sandesh88561-byte/web-development-skill.git
cd web-development-skill

# 2. Install dependencies
npm install

# 3. Copy the example environment file (optional)
cp .env.example .env
```

### Environment Variables

All configuration is optional and falls back to sensible defaults. See `.env.example`:

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_APP_NAME` | Application title shown in the header | `FairSplit` |
| `VITE_DEFAULT_CURRENCY` | Default currency (`USD`, `INR`, `EUR`, `GBP`, `CAD`, `AUD`) | `USD` |
| `VITE_LOCALE` | Default locale for formatting | `en-US` |
| `VITE_STORAGE_KEY` | `localStorage` key for persisting data | `fairsplit_data_v1` |
| `VITE_API_BASE_URL` | Optional placeholder for a future backend API | *(empty)* |

> **Security Note:** Never place secrets, API keys, or tokens in `VITE_*` variables because Vite embeds them into client-side bundles.

### Running Locally

```bash
# Start development server
npm run dev

# Type-check only
npm run typecheck

# Build for production
npm run build

# Preview production build
npm run preview

# Run calculation unit tests (Node 22+)
npm run test:calc
```

## How Settlements Are Calculated

1. Every expense amount is stored internally as **integer cents**.
2. For each roommate:
   `net = total paid − fair share owed + settlements paid − settlements received`
3. Roommates with a **positive** net balance are owed money; roommates with a **negative** net balance owe money.
4. The settlement algorithm repeatedly pairs the largest debtor with the largest creditor until every balance reaches `0`, minimizing the number of transfers required at month-end.

## License

MIT
