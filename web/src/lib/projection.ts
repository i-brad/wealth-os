// Projection Engine — the heart of WealthOS.
// Pure functions, no dependencies. Monthly-compounded growth with
// (optionally growing) contributions, inflation-adjusted "real" values,
// time-to-target search, and milestone dating.

export interface ProjectionInput {
  startingValue: number; // current portfolio value
  monthlyInvestment: number; // contribution per month
  annualReturn: number; // % e.g. 12
  inflation: number; // % e.g. 15 (0 to ignore)
  contributionGrowth: number; // % annual increase to monthly contribution
  years: number; // horizon
}

export interface ProjectionPoint {
  month: number; // 0..N
  year: number; // fractional years from now
  value: number; // nominal portfolio value
  realValue: number; // inflation-adjusted (today's money)
  contributed: number; // cumulative money put in (excl. starting value)
  gains: number; // cumulative investment gains
}

export interface ProjectionResult {
  points: ProjectionPoint[];
  valueAt: (yearsAhead: number) => number;
  finalValue: number;
  totalContributed: number;
  totalGains: number;
}

const MAX_MONTHS = 100 * 12;

function monthlyRate(annualPct: number): number {
  // Effective monthly rate from an annual nominal rate compounded monthly.
  return annualPct / 100 / 12;
}

/** Build a full month-by-month projection series. */
export function project(input: ProjectionInput): ProjectionResult {
  const months = Math.max(1, Math.round(input.years * 12));
  const r = monthlyRate(input.annualReturn);
  const infMonthly = input.inflation > 0 ? monthlyRate(input.inflation) : 0;

  const points: ProjectionPoint[] = [];
  let value = input.startingValue;
  let contributed = 0;
  let contribution = input.monthlyInvestment;
  let inflationFactor = 1;

  points.push({
    month: 0,
    year: 0,
    value,
    realValue: value,
    contributed: 0,
    gains: 0,
  });

  for (let m = 1; m <= months; m++) {
    // grow existing balance, then add this month's contribution
    value = value * (1 + r) + contribution;
    contributed += contribution;
    inflationFactor *= 1 + infMonthly;

    // bump contribution once a year
    if (m % 12 === 0 && input.contributionGrowth > 0) {
      contribution *= 1 + input.contributionGrowth / 100;
    }

    const gains = value - input.startingValue - contributed;
    points.push({
      month: m,
      year: m / 12,
      value,
      realValue: value / inflationFactor,
      contributed,
      gains,
    });
  }

  const finalPoint = points[points.length - 1];
  return {
    points,
    finalValue: finalPoint.value,
    totalContributed: finalPoint.contributed,
    totalGains: finalPoint.gains,
    valueAt: (yearsAhead: number) => {
      const idx = Math.min(points.length - 1, Math.round(yearsAhead * 12));
      return points[idx].value;
    },
  };
}

/**
 * Number of months until the portfolio reaches `target`, given the assumptions.
 * Returns Infinity if unreachable within the search window (e.g. return too low
 * to ever outpace a target with no contributions).
 */
export function monthsToTarget(
  input: Omit<ProjectionInput, "years">,
  target: number
): number {
  if (input.startingValue >= target) return 0;
  const r = monthlyRate(input.annualReturn);
  let value = input.startingValue;
  let contribution = input.monthlyInvestment;

  for (let m = 1; m <= MAX_MONTHS; m++) {
    value = value * (1 + r) + contribution;
    if (m % 12 === 0 && input.contributionGrowth > 0) {
      contribution *= 1 + input.contributionGrowth / 100;
    }
    if (value >= target) return m;
  }
  return Infinity;
}

export interface Milestone {
  amount: number;
  label: string;
  reached: boolean;
  months: number; // 0 if already reached
}

/** Standard wealth milestones, scaled and dated against the projection. */
export function computeMilestones(
  input: Omit<ProjectionInput, "years">,
  ladder: number[]
): Milestone[] {
  return ladder.map((amount) => {
    const months = monthsToTarget(input, amount);
    return {
      amount,
      label: milestoneLabel(amount),
      reached: input.startingValue >= amount,
      months,
    };
  });
}

function milestoneLabel(amount: number): string {
  if (amount >= 1_000_000_000) return `${amount / 1_000_000_000}B`;
  if (amount >= 1_000_000) return `${amount / 1_000_000}M`;
  if (amount >= 1_000) return `${amount / 1_000}k`;
  return `${amount}`;
}

export const DEFAULT_MILESTONE_LADDER = [
  1_000_000, 5_000_000, 10_000_000, 25_000_000, 50_000_000, 100_000_000,
  500_000_000,
];

/**
 * Scenario delta: how does changing an assumption move the goal date?
 * Positive `monthsSaved` means the goal arrives sooner.
 */
export interface ScenarioDelta {
  baselineMonths: number;
  scenarioMonths: number;
  monthsSaved: number; // baseline - scenario (positive = sooner)
}

export function scenarioDelta(
  baseline: Omit<ProjectionInput, "years">,
  scenario: Omit<ProjectionInput, "years">,
  target: number
): ScenarioDelta {
  const baselineMonths = monthsToTarget(baseline, target);
  const scenarioMonths = monthsToTarget(scenario, target);
  return {
    baselineMonths,
    scenarioMonths,
    monthsSaved: baselineMonths - scenarioMonths,
  };
}
