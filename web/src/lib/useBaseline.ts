"use client";

import { portfolioTotals, useStore } from "@/store/useStore";
import { ProjectionInput } from "./projection";

/**
 * Builds the baseline projection assumptions from the current store:
 * starting value from portfolios, contribution/return/inflation from profile.
 */
export function useBaseline(years = 30): ProjectionInput & { currency: string } {
  const portfolios = useStore((s) => s.portfolios);
  const profile = useStore((s) => s.profile);
  const totals = portfolioTotals(portfolios);

  // Prefer the value-weighted expected return across portfolios; fall back to
  // the profile assumption when there are no holdings yet.
  const annualReturn =
    totals.currentValue > 0 ? totals.weightedReturn : profile.expectedReturn;

  return {
    startingValue: totals.currentValue,
    monthlyInvestment: profile.monthlyInvestment,
    annualReturn,
    inflation: profile.inflation,
    contributionGrowth: profile.contributionGrowth,
    years,
    currency: profile.currency,
  };
}
