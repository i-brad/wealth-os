"use client";

import Link from "next/link";
import { useMemo } from "react";
import { cashTotals, portfolioTotals, useStore } from "@/store/useStore";
import { useBaseline } from "@/lib/useBaseline";
import { project, monthsToTarget } from "@/lib/projection";
import { generateInsights } from "@/lib/insights";
import { computeScores } from "@/lib/scores";
import { formatCompact, formatCurrency, formatPercent } from "@/lib/format";
import { Card, Stat, ProgressBar } from "@/components/ui";
import { ContribVsValueChart, Sparkline } from "@/components/charts";
import Icon from "@/components/Icon";

const ALLOC_RAMP = [
  "var(--accent)",
  "color-mix(in srgb, var(--accent), var(--surface) 42%)",
  "var(--muted)",
  "color-mix(in srgb, var(--muted), var(--surface) 40%)",
  "var(--faint)",
  "var(--border-strong)",
];

function AllocationDonut({
  segments,
  size = 128,
  stroke = 16,
}: {
  segments: { label: string; pct: number; color: string }[];
  size?: number;
  stroke?: number;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg width={size} height={size}>
      {segments.map((s, i) => {
        const dash = `${(s.pct / 100) * c} ${c}`;
        const offset = -(acc / 100) * c;
        acc += s.pct;
        return (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth={stroke}
            strokeDasharray={dash}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        );
      })}
    </svg>
  );
}

export default function Dashboard() {
  const profile = useStore((s) => s.profile);
  const portfolios = useStore((s) => s.portfolios);
  const accounts = useStore((s) => s.cashAccounts);
  const goals = useStore((s) => s.goals);
  const totals = portfolioTotals(portfolios);
  const cash = cashTotals(accounts);
  const baseline = useBaseline(30);
  const currency = profile.currency;

  const assets = totals.currentValue + cash.total;
  const netWorth = assets; // liabilities not tracked yet

  // Sparkline: a smooth 12-point ramp ending at current net worth.
  const spark = useMemo(() => {
    const factors = [0.87, 0.85, 0.89, 0.91, 0.9, 0.93, 0.955, 0.945, 0.965, 0.98, 0.975, 1];
    return factors.map((f) => netWorth * f);
  }, [netWorth]);

  // Allocation across all assets — investment types plus cash & savings.
  const allocSegments = useMemo(() => {
    if (assets === 0) return [];
    const byType = new Map<string, number>();
    for (const p of portfolios) {
      byType.set(p.type, (byType.get(p.type) ?? 0) + p.currentValue);
    }
    const entries = [...byType.entries()].sort((a, b) => b[1] - a[1]);
    if (cash.total > 0) entries.push(["Cash & Savings", cash.total]);
    return entries.map(([label, val], i) => ({
      label,
      pct: Math.round((val / assets) * 100),
      color: ALLOC_RAMP[i % ALLOC_RAMP.length],
    }));
  }, [portfolios, cash.total, assets]);

  const primaryGoal = useMemo(() => {
    if (!goals.length) return undefined;
    const rank = { High: 0, Medium: 1, Low: 2 } as const;
    return [...goals].sort((a, b) => rank[a.priority] - rank[b.priority])[0];
  }, [goals]);

  const proj = useMemo(() => project({ ...baseline, years: 30 }), [baseline]);
  const chartData = useMemo(() => proj.points.filter((_, i) => i % 3 === 0), [proj]);

  const insights = useMemo(
    () =>
      generateInsights({
        input: baseline,
        currency,
        goalTarget: primaryGoal?.targetAmount,
        goalTitle: primaryGoal?.title,
      }).slice(0, 3),
    [baseline, currency, primaryGoal]
  );

  const scores = useMemo(
    () => computeScores(portfolios, accounts, profile),
    [portfolios, accounts, profile]
  );
  const wealthScore = scores.score;

  const goalsMini = goals.slice(0, 3).map((g) => {
    const pct = Math.min(100, (totals.currentValue / g.targetAmount) * 100);
    return { ...g, pct };
  });

  return (
    <div className="flex flex-col gap-[18px] animate-in">
      {/* Hero row */}
      <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        {/* Net worth hero */}
        <Card className="relative overflow-hidden p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="mb-2 text-[13px] font-medium text-[var(--muted)]">
                Total Net Worth
              </div>
              <div className="mono text-[40px] font-semibold leading-none tracking-tight">
                {formatCurrency(netWorth, currency)}
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <span className="mono inline-flex items-center gap-1 rounded-[7px] bg-[var(--accent-soft)] px-2 py-1 text-[13px] font-semibold text-[var(--accent)]">
                  ▲ +{formatCompact(totals.gain, currency)}
                </span>
                <span className="text-[13px] text-[var(--muted)]">
                  {formatPercent(totals.gainPct)} all-time
                </span>
              </div>
            </div>
            <div className="hidden sm:block">
              <Sparkline values={spark} />
            </div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3.5 border-t border-[var(--border)] pt-5">
            <div>
              <div className="mb-1.5 text-xs text-[var(--faint)]">Investments</div>
              <div className="mono text-[17px] font-semibold">
                {formatCurrency(totals.currentValue, currency)}
              </div>
            </div>
            <div>
              <div className="mb-1.5 text-xs text-[var(--faint)]">
                Cash &amp; Savings
              </div>
              <div className="mono text-[17px] font-semibold">
                {formatCurrency(cash.total, currency)}
              </div>
            </div>
            <Link href="/networth" className="group">
              <div className="mb-1.5 text-xs text-[var(--faint)]">
                Interest / yr
              </div>
              <div className="mono text-[17px] font-semibold group-hover:text-[var(--accent)]">
                {formatCurrency(cash.annualInterest, currency)}
              </div>
            </Link>
          </div>
        </Card>

        {/* Wealth score */}
        <Card className="flex flex-col p-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold">Wealth Score</span>
            <span className="text-xs font-semibold text-[var(--accent)]">
              {scores.band}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <div className="relative h-24 w-24 shrink-0">
              <svg viewBox="0 0 120 120" width={96} height={96}>
                <circle cx="60" cy="60" r="52" fill="none" stroke="var(--grid)" strokeWidth="10" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(wealthScore / 100) * 2 * Math.PI * 52} ${2 * Math.PI * 52}`}
                  transform="rotate(-90 60 60)"
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <div className="mono text-[26px] font-semibold leading-none">
                    {wealthScore}
                  </div>
                  <div className="text-[10px] text-[var(--faint)]">/ 100</div>
                </div>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-2">
              {scores.factors.map((f) => (
                <div key={f.label}>
                  <div className="mb-1 flex justify-between text-[11.5px]">
                    <span className="text-[var(--muted)]">{f.label}</span>
                    <span className="font-semibold">{f.val}</span>
                  </div>
                  <ProgressBar
                    pct={f.val}
                    height={4}
                    color={f.weak ? "var(--border-strong)" : "var(--accent)"}
                  />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Portfolio Value"
          icon={<Icon name="show_chart" size={20} />}
          value={formatCurrency(totals.currentValue, currency)}
          delta={`${formatPercent(totals.gainPct)} all-time`}
          tone={totals.gain >= 0 ? "pos" : "neg"}
        />
        <Stat
          label="Total Deposits"
          icon={<Icon name="account_balance_wallet" size={20} />}
          value={formatCurrency(totals.deposits, currency)}
          delta={`${portfolios.length} account${portfolios.length === 1 ? "" : "s"}`}
        />
        <Stat
          label="Investment Gain"
          icon={<Icon name="savings" size={20} />}
          value={formatCurrency(totals.gain, currency)}
          delta={formatPercent(totals.gainPct)}
          tone={totals.gain >= 0 ? "pos" : "neg"}
        />
        <Stat
          label="Freedom Score"
          icon={<Icon name="flag" size={20} />}
          value={`${scores.freedomPct}%`}
          delta={`${formatCompact(scores.passiveMonthly, currency)} / ${formatCompact(scores.expenses, currency)} passive`}
          tone={scores.freedomPct >= 100 ? "pos" : "muted"}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <div className="text-[15px] font-semibold">Portfolio Growth</div>
              <div className="mt-0.5 text-[12.5px] text-[var(--faint)]">
                Contributions vs. gains
              </div>
            </div>
            <Link
              href="/projections"
              className="text-[12.5px] font-semibold text-[var(--brand)] hover:text-[var(--accent)]"
            >
              Projection →
            </Link>
          </div>
          <ContribVsValueChart data={chartData} currency={currency} />
        </Card>

        <Card className="p-6">
          <div className="mb-4 text-[15px] font-semibold">Asset Allocation</div>
          {allocSegments.length ? (
            <div className="flex items-center gap-5">
              <div className="relative h-32 w-32 shrink-0">
                <AllocationDonut segments={allocSegments} />
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <div className="mono text-[18px] font-semibold">
                      {formatCompact(assets, currency)}
                    </div>
                    <div className="text-[10px] text-[var(--faint)]">assets</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-2.5">
                {allocSegments.map((s) => (
                  <div key={s.label} className="flex items-center gap-2.5 text-[12.5px]">
                    <span
                      className="h-2.5 w-2.5 rounded-[3px]"
                      style={{ background: s.color }}
                    />
                    <span className="flex-1 text-[var(--muted)]">{s.label}</span>
                    <span className="mono font-semibold">{s.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-[var(--muted)]">
              Add a portfolio to see your allocation.
            </div>
          )}
        </Card>
      </div>

      {/* Goals + insights row */}
      <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-[15px] font-semibold">Your Goals</div>
            <Link
              href="/goals"
              className="text-[12.5px] font-semibold text-[var(--brand)] hover:text-[var(--accent)]"
            >
              View all →
            </Link>
          </div>
          {goalsMini.length ? (
            <div className="flex flex-col gap-3.5">
              {goalsMini.map((g) => (
                <div key={g.id} className="flex items-center gap-3.5">
                  <div className="grid h-10 w-10 place-items-center rounded-[11px] bg-[var(--surface2)]">
                    <Icon name="target" size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="mb-1.5 flex justify-between">
                      <span className="text-[13.5px] font-semibold">{g.title}</span>
                      <span className="mono text-[12.5px] text-[var(--muted)]">
                        {formatCompact(totals.currentValue, currency)} /{" "}
                        {formatCompact(g.targetAmount, currency)}
                      </span>
                    </div>
                    <ProgressBar pct={g.pct} />
                  </div>
                  <div className="mono w-11 text-right text-sm font-semibold">
                    {Math.round(g.pct)}%
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-[var(--muted)]">
              No goals yet.{" "}
              <Link href="/goals" className="text-[var(--accent)]">
                Create one →
              </Link>
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="grid h-[26px] w-[26px] place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
              <Icon name="auto_awesome" size={16} />
            </span>
            <span className="text-[15px] font-semibold">AI Insights</span>
          </div>
          <div className="flex flex-col gap-3">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className="flex gap-2.5 text-[13px] leading-relaxed"
              >
                <span
                  style={{
                    color:
                      ins.tone === "positive"
                        ? "var(--accent)"
                        : ins.tone === "warning"
                          ? "var(--neg)"
                          : "var(--faint)",
                  }}
                >
                  ●
                </span>
                <span>{ins.text}</span>
              </div>
            ))}
          </div>
          <Link
            href="/projections"
            className="btn btn-ghost mt-5 w-full text-[13.5px]"
          >
            Open projection engine →
          </Link>
        </Card>
      </div>
    </div>
  );
}
