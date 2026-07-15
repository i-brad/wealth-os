// Generated insights — the MVP's "AI Insights (Simple)".
// Rule-based, deterministic sentences derived from the projection math.
// (No conversational AI in the MVP, per spec.)

import { formatCurrency, formatDuration } from "./format";
import {
  ProjectionInput,
  monthsToTarget,
  project,
} from "./projection";

export interface Insight {
  id: string;
  tone: "positive" | "neutral" | "warning";
  text: string;
}

interface InsightContext {
  input: ProjectionInput;
  currency: string;
  goalTarget?: number;
  goalTitle?: string;
}

export function generateInsights(ctx: InsightContext): Insight[] {
  const { input, currency, goalTarget, goalTitle } = ctx;
  const out: Insight[] = [];
  const base = { ...input };

  // 1. Time-to-goal
  if (goalTarget && goalTarget > 0) {
    const months = monthsToTarget(base, goalTarget);
    if (!isFinite(months)) {
      out.push({
        id: "goal-unreachable",
        tone: "warning",
        text: `At your current pace you won't reach ${formatCurrency(
          goalTarget,
          currency
        )}${goalTitle ? ` (${goalTitle})` : ""}. Increase your monthly investment or expected return.`,
      });
    } else {
      out.push({
        id: "goal-eta",
        tone: "positive",
        text: `You'll reach ${formatCurrency(goalTarget, currency)}${
          goalTitle ? ` for "${goalTitle}"` : ""
        } in about ${formatDuration(months)}.`,
      });

      // 2. Marginal value of +contribution
      const bump = Math.max(10_000, Math.round(input.monthlyInvestment * 0.2));
      const faster = monthsToTarget(
        { ...base, monthlyInvestment: input.monthlyInvestment + bump },
        goalTarget
      );
      const saved = months - faster;
      if (isFinite(faster) && saved >= 1) {
        out.push({
          id: "goal-bump",
          tone: "neutral",
          text: `Adding ${formatCurrency(
            bump,
            currency
          )} monthly gets you there ${formatDuration(saved)} sooner.`,
        });
      }

      // 3. Required return to hit goal in ~10y (if it's far off)
      if (months > 120) {
        out.push({
          id: "goal-return",
          tone: "warning",
          text: `This goal is more than 10 years out. A higher expected return or larger contributions would pull it closer.`,
        });
      }
    }
  }

  // 4. Passive income estimate (annual gains at current size)
  const annualIncome = input.startingValue * (input.annualReturn / 100);
  if (input.startingValue > 0) {
    out.push({
      id: "passive",
      tone: "neutral",
      text: `Your investments now generate approximately ${formatCurrency(
        annualIncome,
        currency
      )} per year (${formatCurrency(annualIncome / 12, currency)}/month) at ${
        input.annualReturn
      }%.`,
    });
  }

  // 5. 10-year outlook
  const tenYr = project({ ...input, years: 10 });
  out.push({
    id: "ten-year",
    tone: "positive",
    text: `If you keep this up, you're on track for ${formatCurrency(
      tenYr.finalValue,
      currency
    )} in 10 years — ${formatCurrency(
      tenYr.totalGains,
      currency
    )} of that from investment growth.`,
  });

  // 6. Inflation warning
  if (input.inflation > 0) {
    const realFinal = tenYr.points[tenYr.points.length - 1].realValue;
    const erosion = tenYr.finalValue - realFinal;
    if (erosion / tenYr.finalValue > 0.2) {
      out.push({
        id: "inflation",
        tone: "warning",
        text: `At ${input.inflation}% inflation, that ${formatCurrency(
          tenYr.finalValue,
          currency
        )} is worth ${formatCurrency(
          realFinal,
          currency
        )} in today's money — plan in real terms.`,
      });
    }
  }

  // 7. Not investing warning
  if (input.monthlyInvestment <= 0) {
    out.push({
      id: "no-contrib",
      tone: "warning",
      text: `You're not adding anything monthly. Even a small recurring contribution dramatically changes your long-term trajectory.`,
    });
  }

  return out;
}
