# WealthOS MVP PRD

> **Version:** MVP v1.0
> **Platforms:** Web (Primary), iOS & Android (Phase 2)
> **Timeline:** 6–8 Weeks
> **Status:** Draft

---

# Overview

WealthOS is a personal wealth management application that helps users understand where they are financially, where they're headed, and what actions they need to take to reach their financial goals.

Unlike traditional investment platforms that only show portfolio performance, WealthOS combines investments, financial goals, projections, and AI insights into one experience.

The MVP focuses on **one promise**:

> **"Help users know exactly when they'll reach their financial goals if they continue investing."**

---

# Problem

Current investment platforms tell users:

- Portfolio Value
- Today's Gain
- Total Returns
- YTD Performance

But they rarely answer:

- When will I reach ₦10M?
- Can I retire early?
- Am I investing enough?
- How much should I invest monthly?
- What happens if I increase my investments?

Users are forced to build spreadsheets or manually calculate these answers.

---

# Solution

WealthOS automatically projects a user's financial future based on:

- Current portfolio
- Contributions
- Expected returns
- Goals
- Withdrawals

Users can simulate different scenarios and immediately understand how today's decisions affect tomorrow's wealth.

---

# Target Users

### Primary

- Young professionals
- Salaried employees
- Long-term investors

### Secondary

- Freelancers
- Entrepreneurs
- Crypto investors
- Business owners

---

# Goals

### User Goals

- Track portfolio growth
- Reach financial milestones
- Understand investment performance
- Plan for retirement
- Increase investing consistency

### Business Goals

- High monthly retention
- Daily engagement
- Subscription conversion
- Become the financial dashboard users open every week

---

# MVP Features

## 1. Dashboard

Displays the user's financial snapshot.

### Components

- Current Portfolio Value
- Total Deposits
- Total Withdrawals
- Total Investment Gain
- Net Worth (manual for MVP)
- Active Financial Goal

### Example

```
Portfolio

₦3,002,854

▲ +30.2% YTD

Deposits

₦3,033,075

Investment Gain

₦520,779

Goal Progress

30%
```

---

## 2. Portfolio Management

Users can manually create portfolios.

Fields

- Portfolio Name
- Current Value
- Total Deposits
- Total Withdrawals
- Expected Annual Return
- Currency

Supported Types

- Stocks
- ETFs
- Mutual Funds
- Crypto
- Savings
- Fixed Income

---

## 3. Financial Goals

Users can create goals.

Example

```
Reach ₦10M

Current

₦3M

Remaining

₦7M

Expected Date

December 2030
```

Fields

- Goal Name
- Target Amount
- Deadline (optional)
- Priority

---

## 4. Projection Calculator (Core Feature)

The MVP's main differentiator.

Users can modify:

- Monthly investment
- Annual return
- Inflation (optional)
- Salary growth (optional)

Outputs update instantly.

Shows

- Portfolio after 1 year
- 5 years
- 10 years
- Goal completion date

---

## 5. Scenario Simulator

Allows users to answer:

"What if..."

Examples

Increase investment to ₦200k

↓

Reach ₦10M 18 months sooner

---

Reduce investment by ₦50k

↓

Goal delayed by 11 months

---

Increase return from 12% to 15%

↓

Goal reached 9 months earlier

---

## 6. Charts

### Portfolio Growth

Line chart

Portfolio value over time

---

### Contributions vs Returns

Stacked Area Chart

Shows

Money Invested

Investment Gains

---

### Goal Progress

Progress Ring

```
████████░░░░░░

32%
```

---

## 7. Milestones

Automatically generated.

Examples

✓ First ₦1M

✓ First ₦5M

Upcoming

₦10M

Estimated

April 2030

---

## 8. AI Insights (Simple)

Generated after every calculation.

Examples

"You'll reach ₦10M in 6.8 years."

"Adding ₦50,000 monthly saves 14 months."

"Your investments now generate approximately ₦38k yearly."

"This portfolio needs approximately 15% annual growth to meet your goal."

No conversational AI in MVP.

Only generated insights.

---

# Nice-to-Have (If Time Allows)

- Dark Mode
- Multiple Goals
- Multiple Portfolios
- Export PDF
- Dividend Tracking
- Annual Return History

---

# User Flow

## First Launch

Welcome

↓

Create Profile

↓

Add Portfolio

↓

Create Goal

↓

See Dashboard

↓

Projection Generated

---

# Dashboard Flow

Dashboard

↓

Tap Portfolio

↓

View Details

↓

Open Projection

↓

Adjust Sliders

↓

View New Timeline

---

# Data Model

## User

```
id

name

email

currency

createdAt
```

---

## Portfolio

```
id

userId

name

type

currentValue

deposits

withdrawals

expectedReturn

createdAt
```

---

## Goal

```
id

userId

title

targetAmount

currentAmount

deadline

priority
```

---

# Tech Stack

## Frontend

Next.js

TypeScript

Tailwind CSS

shadcn/ui

React Query

Recharts

---

## Backend

NestJS

PostgreSQL

Prisma

Redis (optional)

---

## Authentication

Supabase Auth

Google

Apple

Email

---

# Success Metrics

### Week 1

- User creates account
- Adds portfolio
- Creates first goal

---

### Month 1

- Returns weekly
- Updates portfolio
- Uses projection tool

---

### North Star Metric

**Users who generate at least one financial projection per week.**

---

# Future Roadmap

## V2

- PDF statement import (Cowrywise, Bamboo, Risevest)
- Automatic transaction parsing
- Dividend tracking
- Net worth dashboard

---

## V3

- Bank integrations
- Broker integrations
- AI Wealth Coach
- Retirement Planner
- Financial Independence Calculator

---

## V4

- Family accounts
- Shared goals
- Tax reports
- Estate planning
- Financial advisor marketplace

---

# MVP Principle

The MVP should do one thing exceptionally well:

> **Help users understand how today's investment decisions affect tomorrow's wealth.**

Everything else can be added later.

If a feature does not help answer **"Where will my money be in the future?"**, it should not be included in the MVP.
