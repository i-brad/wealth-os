# WealthOS

> Your Personal Wealth Operating System — know exactly when you'll reach your financial goals if you keep investing.

WealthOS is a personal wealth-management web app for emerging-market users (Naira-first, multi-currency). Unlike apps that only show what you have today, it projects where you'll be in 5, 10, or 30 years — and what to change to get there sooner.

This repo contains the **MVP** (a self-contained Next.js frontend) plus the product specs it was built from.

---

## Repository layout

| Path | What it is |
|------|------------|
| [`web/`](web/) | The WealthOS web app (Next.js) — see [running it](#running-the-app) below |
| [`prd.md`](prd.md) | Full product vision & roadmap |
| [`mvp.md`](mvp.md) | MVP scope (what this build targets) |

---

## The MVP

The MVP delivers one promise exceptionally well:

> **Help users understand how today's investment decisions affect tomorrow's wealth.**

### Features

- **Dashboard** — net-worth hero with sparkline, a computed **Wealth Score**, a **Freedom Score**, KPI tiles, an asset-allocation donut, goals, and generated insights.
- **Net Worth** — track **cash & savings accounts** (checking, savings, emergency fund…) alongside investments for a true net worth.
- **Investments** — manage portfolios (value, deposits, expected return, allocation) with full CRUD.
- **Goals** — visual progress rings, each with a projected completion date.
- **Projection Engine** *(the core)* — live sliders for monthly investment, expected return, and inflation; instantly recomputes time-to-goal, a growth chart with a goal marker, an inflation-adjusted "today's money" line, and a **Scenario Simulator** ("what if I invest ₦50k more?").
- **Settings** — profile, currency, theme, projection defaults, monthly expenses.

Everything is driven by your own data — the Wealth/Freedom scores, allocation, and projections all compute from what you enter.

### Architecture note

The MVP is a **frontend-only** app with **localStorage** persistence — no backend or database to provision, so it runs instantly. The PRD specs a NestJS + PostgreSQL + Supabase backend; that's a clean Phase-2 swap. State lives in a Zustand store; the projection math is pure functions in `web/src/lib/`.

---

## Running the app

Requires Node 18+.

```bash
cd web
npm install
npm run dev
```

Open http://localhost:3000. On first launch you'll go through a short onboarding (profile → portfolio → goal); everything persists to your browser's localStorage. Use **Settings → Reset all data** to start over.

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

---

## Tech stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS v4** — warm near-monochrome design system, light/dark themes
- **Recharts** — growth, projection & allocation charts
- **Zustand** (+ persist) — state and localStorage persistence
- **lucide-react** — icons; **Space Grotesk / IBM Plex Sans / IBM Plex Mono** — type

---

## Status

MVP — illustrative demo data for a few dashboard flourishes; all core financial figures are computed from user input. Not financial advice.
