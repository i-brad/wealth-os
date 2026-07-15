"use client";

import {
  Area,
  ComposedChart,
  CartesianGrid,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompact, formatCurrency } from "@/lib/format";

const AXIS = { fill: "var(--faint)", fontSize: 11, fontFamily: "var(--font-plex-mono)" };
const GRID = "var(--grid)";

interface Pt {
  year: number;
  value: number;
  contributed?: number;
  gains?: number;
  real?: number;
}

interface TipItem {
  name?: unknown;
  value?: unknown;
  color?: string;
}

function TooltipBox({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: readonly TipItem[];
  label?: number | string;
  currency: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--elevated)] p-3 text-xs shadow-[var(--popover-shadow)]">
      <div className="mb-1 font-semibold text-[var(--text)]">
        Year {typeof label === "number" ? Math.round(label) : label}
      </div>
      {payload.map((p, i) => (
        <div key={i} className="mono flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: p.color }}
          />
          <span className="text-[var(--muted)]">{String(p.name)}:</span>
          <span className="font-semibold text-[var(--text)]">
            {formatCurrency(Number(p.value) || 0, currency)}
          </span>
        </div>
      ))}
    </div>
  );
}

function gradient(id: string) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--accent)" stopOpacity={0.24} />
        <stop offset="1" stopColor="var(--accent)" stopOpacity={0} />
      </linearGradient>
    </defs>
  );
}

/** Tiny axis-less sparkline for the net-worth hero. */
export function Sparkline({
  values,
  width = 220,
  height = 70,
}: {
  values: number[];
  width?: number;
  height?: number;
}) {
  const pad = 6;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => {
    const x = pad + (i * (width - 2 * pad)) / (values.length - 1);
    const y = height - pad - ((v - min) / range) * (height - 2 * pad);
    return [x, y] as const;
  });
  const line = "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ");
  const area = `${line} L ${(width - pad).toFixed(1)} ${(height - pad).toFixed(1)} L ${pad.toFixed(1)} ${(height - pad).toFixed(1)} Z`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} preserveAspectRatio="none">
      <defs>
        <linearGradient id="spark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity={0.28} />
          <stop offset="1" stopColor="var(--accent)" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#spark)" />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

/** Simple accent area+line — portfolio value over time. */
export function GrowthChart({
  data,
  currency,
  height = 240,
}: {
  data: Pt[];
  currency: string;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
        {gradient("gGrowth")}
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis
          dataKey="year"
          tick={AXIS}
          tickLine={false}
          axisLine={{ stroke: GRID }}
          tickFormatter={(v) => `${Math.round(v)}y`}
        />
        <YAxis
          tick={AXIS}
          tickLine={false}
          axisLine={false}
          width={52}
          tickFormatter={(v) => formatCompact(v, currency)}
        />
        <Tooltip content={(p) => <TooltipBox {...p} currency={currency} />} />
        <Area
          type="monotone"
          dataKey="value"
          name="Portfolio"
          stroke="var(--accent)"
          strokeWidth={2.5}
          fill="url(#gGrowth)"
          dot={false}
          activeDot={{ r: 4, fill: "var(--accent)" }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

/** Portfolio value (accent area) vs deposits (brand dashed line). */
export function ContribVsValueChart({
  data,
  currency,
  height = 240,
}: {
  data: Pt[];
  currency: string;
  height?: number;
}) {
  return (
    <>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          {gradient("gCVV")}
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis
            dataKey="year"
            tick={AXIS}
            tickLine={false}
            axisLine={{ stroke: GRID }}
            tickFormatter={(v) => `${Math.round(v)}y`}
          />
          <YAxis
            tick={AXIS}
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={(v) => formatCompact(v, currency)}
          />
          <Tooltip content={(p) => <TooltipBox {...p} currency={currency} />} />
          <Area
            type="monotone"
            dataKey="value"
            name="Portfolio value"
            stroke="var(--accent)"
            strokeWidth={2.5}
            fill="url(#gCVV)"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="contributed"
            name="Deposits"
            stroke="var(--brand)"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="mt-2.5 flex gap-5 text-[12.5px] text-[var(--muted)]">
        <span className="flex items-center gap-2">
          <span className="h-[3px] w-3 rounded-full bg-[var(--accent)]" />
          Portfolio value
        </span>
        <span className="flex items-center gap-2">
          <span className="h-[3px] w-3 rounded-full bg-[var(--brand)]" />
          Deposits
        </span>
      </div>
    </>
  );
}

/** Projection with a dashed vertical goal marker + dot. */
export function ProjectionChart({
  data,
  currency,
  goal,
  goalYear,
  height = 260,
}: {
  data: Pt[];
  currency: string;
  goal?: number;
  goalYear?: number | null;
  height?: number;
}) {
  const showReal = data.some(
    (d) => d.real != null && Math.abs(d.real - d.value) > 1
  );
  return (
    <>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          {gradient("gProj")}
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis
            dataKey="year"
            type="number"
            domain={["dataMin", "dataMax"]}
            tick={AXIS}
            tickLine={false}
            axisLine={{ stroke: GRID }}
            tickFormatter={(v) => `Y${Math.round(v)}`}
          />
          <YAxis
            tick={AXIS}
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={(v) => formatCompact(v, currency)}
          />
          <Tooltip content={(p) => <TooltipBox {...p} currency={currency} />} />
          <Area
            type="monotone"
            dataKey="value"
            name="Projected value"
            stroke="var(--accent)"
            strokeWidth={3}
            fill="url(#gProj)"
            dot={false}
          />
          {showReal && (
            <Line
              type="monotone"
              dataKey="real"
              name="In today's money"
              stroke="var(--brand)"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
            />
          )}
          {goalYear != null && goal != null && (
            <>
              <ReferenceLine
                x={goalYear}
                stroke="var(--warn)"
                strokeWidth={1.5}
                strokeDasharray="5 5"
              />
              <ReferenceDot
                x={goalYear}
                y={goal}
                r={5}
                fill="var(--warn)"
                stroke="var(--surface)"
                strokeWidth={2.5}
              />
            </>
          )}
        </ComposedChart>
      </ResponsiveContainer>
      {showReal && (
        <div className="mt-2.5 flex gap-5 text-[12.5px] text-[var(--muted)]">
          <span className="flex items-center gap-2">
            <span className="h-[3px] w-3 rounded-full bg-[var(--accent)]" />
            Projected value
          </span>
          <span className="flex items-center gap-2">
            <span className="h-[3px] w-3 rounded-full bg-[var(--brand)]" />
            In today&apos;s money
          </span>
        </div>
      )}
    </>
  );
}
