// Core domain types for WealthOS MVP

export type PortfolioType =
  | "Stocks"
  | "ETFs"
  | "Mutual Funds"
  | "Crypto"
  | "Savings"
  | "Fixed Income";

export interface Portfolio {
  id: string;
  name: string;
  type: PortfolioType;
  currentValue: number;
  deposits: number;
  withdrawals: number;
  expectedReturn: number; // annual %, e.g. 12
  currency: string; // ISO-ish, e.g. "NGN"
  createdAt: string;
}

export type CashKind =
  | "Checking"
  | "Savings"
  | "Emergency Fund"
  | "Money Market"
  | "Fixed Deposit";

export interface CashAccount {
  id: string;
  name: string;
  kind: CashKind;
  balance: number;
  interestRate: number; // APY %, 0 if none
  currency: string;
  createdAt: string;
}

export const CASH_KINDS: CashKind[] = [
  "Checking",
  "Savings",
  "Emergency Fund",
  "Money Market",
  "Fixed Deposit",
];

export type GoalPriority = "Low" | "Medium" | "High";

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number; // snapshot; usually derived from portfolios
  deadline?: string; // ISO date
  priority: GoalPriority;
  createdAt: string;
}

export interface Profile {
  name: string;
  email: string;
  currency: string; // "NGN", "USD", ...
  // Global projection assumptions (the levers)
  monthlyInvestment: number;
  expectedReturn: number; // annual %
  inflation: number; // annual %
  contributionGrowth: number; // annual % increase to monthly contribution
  monthlyExpenses: number; // used for savings rate, emergency fund & freedom score
}

export const PORTFOLIO_TYPES: PortfolioType[] = [
  "Stocks",
  "ETFs",
  "Mutual Funds",
  "Crypto",
  "Savings",
  "Fixed Income",
];

export const CURRENCIES: { code: string; symbol: string; label: string }[] = [
  { code: "NGN", symbol: "₦", label: "Nigerian Naira" },
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "KES", symbol: "KSh", label: "Kenyan Shilling" },
  { code: "GHS", symbol: "₵", label: "Ghanaian Cedi" },
  { code: "ZAR", symbol: "R", label: "South African Rand" },
];
