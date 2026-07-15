// Wealth Score & Freedom Score — computed from the user's real data.
// Every factor is a 0–100 "health" reading where a sensible target maps to 100.

import { CashAccount, Portfolio, Profile } from "./types";
import { cashTotals } from "@/store/useStore";

export interface WealthFactor {
  label: string;
  val: number;
  weak: boolean;
}

export interface Scores {
  score: number;
  band: string;
  factors: WealthFactor[];
  passiveMonthly: number;
  passiveAnnual: number;
  freedomPct: number;
  expenses: number;
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function computeScores(
  portfolios: Portfolio[],
  accounts: CashAccount[],
  profile: Profile
): Scores {
  const cash = cashTotals(accounts);
  const investValue = portfolios.reduce((a, p) => a + p.currentValue, 0);
  const expenses = profile.monthlyExpenses || 0;
  const monthly = profile.monthlyInvestment || 0;

  // 1. Savings rate — what share of "income" (spend + invest) goes to investing.
  const rate = monthly + expenses > 0 ? monthly / (monthly + expenses) : 0;
  const savings = clamp((rate / 0.3) * 100); // 30% saved → full marks

  // 2. Consistency — investing a meaningful amount every month.
  const consistency =
    monthly > 0 ? clamp((monthly / (0.5 * (expenses || monthly))) * 100) : 0;

  // 3. Diversity — spread across asset buckets (portfolio types + cash) via HHI.
  const byType = new Map<string, number>();
  for (const p of portfolios)
    byType.set(p.type, (byType.get(p.type) ?? 0) + p.currentValue);
  const buckets = [...byType.values()];
  if (cash.total > 0) buckets.push(cash.total);
  const totalB = buckets.reduce((a, b) => a + b, 0);
  let diversity = 0;
  if (totalB > 0) {
    const hhi = buckets.reduce((a, b) => a + Math.pow(b / totalB, 2), 0);
    diversity = clamp((1 - hhi) * 140); // 50/50 split ≈ 70
  }

  // 4. Emergency fund — cash covering ~6 months of expenses.
  const target = 6 * expenses;
  const emergency =
    target > 0 ? clamp((cash.total / target) * 100) : cash.total > 0 ? 100 : 0;

  const factors: WealthFactor[] = [
    { label: "Savings rate", val: savings },
    { label: "Consistency", val: consistency },
    { label: "Diversity", val: diversity },
    { label: "Emergency fund", val: emergency },
  ].map((f) => ({ ...f, weak: f.val < 60 }));

  const score = clamp(
    savings * 0.25 + consistency * 0.25 + diversity * 0.2 + emergency * 0.3
  );
  const band =
    score >= 80
      ? "Excellent"
      : score >= 60
        ? "On track"
        : score >= 40
          ? "Building"
          : "Getting started";

  // Passive income — investment yield + cash interest.
  const weightedReturn =
    investValue > 0
      ? portfolios.reduce((a, p) => a + p.expectedReturn * p.currentValue, 0) /
        investValue
      : profile.expectedReturn || 0;
  const passiveAnnual =
    investValue * (weightedReturn / 100) + cash.annualInterest;
  const passiveMonthly = passiveAnnual / 12;
  const freedomPct = expenses > 0 ? clamp((passiveMonthly / expenses) * 100) : 0;

  return { score, band, factors, passiveMonthly, passiveAnnual, freedomPct, expenses };
}
