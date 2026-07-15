"use client";

import { useMemo, useState } from "react";
import { portfolioTotals, useStore } from "@/store/useStore";
import { useBaseline } from "@/lib/useBaseline";
import { project, monthsToTarget, ProjectionInput } from "@/lib/projection";
import {
  formatCompact,
  formatCurrency,
  formatDuration,
  monthsToDateLabel,
} from "@/lib/format";
import { Card } from "@/components/ui";
import { ProjectionChart } from "@/components/charts";
import Icon from "@/components/Icon";

const HORIZON = 15;

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
  accent = true,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
  accent?: boolean;
}) {
  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[13px] font-medium text-[var(--muted)]">{label}</span>
        <span
          className="mono text-sm font-semibold"
          style={{ color: accent ? "var(--accent)" : "var(--text)" }}
        >
          {display}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
    </div>
  );
}

function ScenarioCard({
  action,
  arrow,
  result,
  detail,
  color,
}: {
  action: string;
  arrow: string;
  result: string;
  detail: string;
  color: string;
}) {
  return (
    <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface2)] p-4">
      <div className="mb-2.5 text-[13px] font-semibold">{action}</div>
      <div className="mb-1.5 flex items-center gap-2">
        <span className="text-[15px]">{arrow}</span>
        <span className="mono text-[18px] font-semibold" style={{ color }}>
          {result}
        </span>
      </div>
      <div className="text-xs text-[var(--muted)]">{detail}</div>
    </div>
  );
}

export default function ProjectionsPage() {
  const profile = useStore((s) => s.profile);
  const portfolios = useStore((s) => s.portfolios);
  const goals = useStore((s) => s.goals);
  const updateProfile = useStore((s) => s.updateProfile);
  const currency = profile.currency;
  const baseline = useBaseline(30);
  const startValue = portfolioTotals(portfolios).currentValue;
  const now = new Date();

  const [monthly, setMonthly] = useState(profile.monthlyInvestment);
  const [ret, setRet] = useState(
    profile.expectedReturn || Math.round(baseline.annualReturn) || 12
  );
  const [inflation, setInflation] = useState(profile.inflation);

  const rank = { High: 0, Medium: 1, Low: 2 } as const;
  const sortedGoals = [...goals].sort(
    (a, b) => rank[a.priority] - rank[b.priority]
  );
  const [goalId, setGoalId] = useState(sortedGoals[0]?.id ?? "");
  const activeGoal = sortedGoals.find((g) => g.id === goalId) ?? sortedGoals[0];
  const target = activeGoal?.targetAmount ?? 10_000_000;

  const input: Omit<ProjectionInput, "years"> = {
    startingValue: startValue,
    monthlyInvestment: monthly,
    annualReturn: ret,
    inflation,
    contributionGrowth: profile.contributionGrowth,
  };

  const proj = useMemo(
    () => project({ ...input, years: 30 }),
    [monthly, ret, inflation, startValue, profile.contributionGrowth]
  );

  // Sample every 3 months up to the horizon for a smooth area.
  // `real` is the inflation-adjusted (today's money) value.
  const chartData = useMemo(
    () =>
      proj.points
        .filter((p) => p.month % 3 === 0 && p.year <= HORIZON)
        .map((p) => ({ year: p.year, value: p.value, real: p.realValue })),
    [proj]
  );

  // Convert a future nominal amount to today's purchasing power.
  const realOf = (nominal: number, years: number) =>
    inflation > 0 ? nominal / Math.pow(1 + inflation / 100, years) : nominal;

  const goalMonths = monthsToTarget(input, target);
  const goalYear = isFinite(goalMonths) ? Math.min(goalMonths / 12, HORIZON) : null;

  const proj10 = proj.valueAt(10);
  const totalContrib10 = startValue + monthly * 12 * 10;
  const gains10 = proj10 - totalContrib10;

  const scenTo = (m: number, r: number) => monthsToTarget({ ...input, monthlyInvestment: m, annualReturn: r }, target);
  const base = goalMonths;
  const sc1 = scenTo(monthly + 50_000, ret);
  const sc2 = scenTo(Math.max(0, monthly - 50_000), ret);
  const sc3 = scenTo(monthly, ret + 3);

  const persist = () =>
    updateProfile({
      monthlyInvestment: monthly,
      expectedReturn: ret,
      inflation,
    });
  const dirty =
    monthly !== profile.monthlyInvestment ||
    ret !== profile.expectedReturn ||
    inflation !== profile.inflation;

  return (
    <div className="grid grid-cols-1 gap-[18px] animate-in lg:grid-cols-[320px_minmax(0,1fr)]">
      {/* Controls */}
      <Card className="h-fit p-6 lg:sticky lg:top-[90px]">
        <div className="text-[15px] font-semibold">Assumptions</div>
        <div className="mb-6 mt-1 text-[12.5px] text-[var(--faint)]">
          Drag to see your future update live
        </div>

        <Slider
          label="Monthly investment"
          value={monthly}
          min={0}
          max={500_000}
          step={10_000}
          onChange={setMonthly}
          display={`${formatCompact(monthly, currency)}`}
        />
        <Slider
          label="Expected annual return"
          value={ret}
          min={4}
          max={30}
          step={0.5}
          onChange={setRet}
          display={`${ret}%`}
        />
        <Slider
          label="Inflation"
          value={inflation}
          min={0}
          max={20}
          step={0.5}
          onChange={setInflation}
          display={`${inflation}%`}
          accent={false}
        />

        <div className="mt-1.5 rounded-xl bg-[var(--surface2)] p-4">
          <div className="mb-2.5 flex justify-between">
            <span className="text-[12.5px] text-[var(--muted)]">Starting value</span>
            <span className="mono text-[13px] font-semibold">
              {formatCurrency(startValue, currency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[12.5px] text-[var(--muted)]">Goal target</span>
            <span className="mono text-[13px] font-semibold">
              {formatCurrency(target, currency)}
            </span>
          </div>
          {sortedGoals.length > 0 && (
            <select
              className="input mt-3 !py-2 !text-[13px]"
              value={goalId}
              onChange={(e) => setGoalId(e.target.value)}
            >
              {sortedGoals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          )}
        </div>

        {dirty && (
          <button className="btn btn-ghost mt-4 w-full !text-[13px]" onClick={persist}>
            Save as my defaults
          </button>
        )}
      </Card>

      {/* Output */}
      <div className="flex flex-col gap-[18px]">
        <Card className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-1.5 text-[13px] text-[var(--muted)]">
                You&apos;ll reach {formatCompact(target, currency)} in
              </div>
              <div className="font-display text-[34px] font-bold">
                {isFinite(goalMonths) ? formatDuration(goalMonths) : "Beyond horizon"}
              </div>
              <div className="mt-1 text-[13px] font-semibold text-[var(--accent)]">
                {isFinite(goalMonths)
                  ? `Around ${monthsToDateLabel(goalMonths, now)}`
                  : "Increase your inputs to reach it"}
              </div>
            </div>
            <div className="text-right">
              <div className="mb-1.5 text-[12.5px] text-[var(--muted)]">
                Projected in 10 yrs
              </div>
              <div className="mono text-[26px] font-semibold">
                {formatCompact(proj10, currency)}
              </div>
              {inflation > 0 && (
                <div className="mono mt-1 text-[12px] text-[var(--faint)]">
                  ≈ {formatCompact(realOf(proj10, 10), currency)} today
                </div>
              )}
            </div>
          </div>
          <div className="mt-3">
            <ProjectionChart
              data={chartData}
              currency={currency}
              goal={target}
              goalYear={goalYear}
            />
          </div>
        </Card>

        {/* Output cards */}
        <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-3">
          {[
            { label: "After 1 year", value: proj.valueAt(1), years: 1 },
            { label: "After 5 years", value: proj.valueAt(5), years: 5 },
            { label: "Gains over 10 yrs", value: gains10, years: 10 },
          ].map((o) => (
            <Card key={o.label} className="p-5">
              <div className="mb-2.5 text-[12.5px] text-[var(--muted)]">{o.label}</div>
              <div className="mono text-[22px] font-semibold">
                {formatCompact(o.value, currency)}
              </div>
              <div className="mt-1.5 text-xs text-[var(--faint)]">
                {inflation > 0
                  ? `≈ ${formatCompact(realOf(o.value, o.years), currency)} in today's money`
                  : "nominal value"}
              </div>
            </Card>
          ))}
        </div>

        {/* Scenario simulator */}
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-2.5">
            <span className="grid h-[26px] w-[26px] place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
              <Icon name="bolt" size={16} />
            </span>
            <span className="text-[15px] font-semibold">Scenario Simulator</span>
            <span className="text-[12.5px] text-[var(--faint)]">
              — what if you changed one thing?
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <ScenarioCard
              action={`Add ${formatCompact(50_000, currency)} / month`}
              arrow="↓"
              color="var(--accent)"
              result={
                isFinite(sc1) && isFinite(base)
                  ? `${formatDuration(base - sc1)} sooner`
                  : "—"
              }
              detail="Reach goal faster by investing more"
            />
            <ScenarioCard
              action={`Invest ${formatCompact(50_000, currency)} less`}
              arrow="↑"
              color="var(--neg)"
              result={
                !isFinite(sc2)
                  ? "much later"
                  : isFinite(base)
                    ? `${formatDuration(sc2 - base)} later`
                    : "—"
              }
              detail="Goal delayed with lower contributions"
            />
            <ScenarioCard
              action={`Return ${ret + 3}% instead`}
              arrow="↓"
              color="var(--accent)"
              result={
                isFinite(sc3) && isFinite(base)
                  ? `${formatDuration(base - sc3)} sooner`
                  : "—"
              }
              detail="Higher return compounds the gap"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
