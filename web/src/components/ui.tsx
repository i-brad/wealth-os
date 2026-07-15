"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function Card({
  children,
  className = "",
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-[18px] border border-[var(--border)] bg-[var(--surface)] ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

/** KPI-style tile: muted label + optional icon, mono value, delta line. */
export function Stat({
  label,
  value,
  delta,
  icon,
  tone = "muted",
  className = "",
}: {
  label: string;
  value: React.ReactNode;
  delta?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "pos" | "neg" | "muted";
  className?: string;
}) {
  const deltaColor =
    tone === "pos"
      ? "text-[var(--pos)]"
      : tone === "neg"
        ? "text-[var(--neg)]"
        : "text-[var(--muted)]";
  return (
    <Card className={`p-5 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-[12.5px] font-medium text-[var(--muted)]">
          {label}
        </span>
        {icon && <span className="text-[var(--faint)]">{icon}</span>}
      </div>
      <div className="mono mt-3 whitespace-nowrap text-[21px] font-semibold tracking-tight">
        {value}
      </div>
      {delta != null && (
        <div className={`mono mt-1.5 text-[12.5px] font-semibold ${deltaColor}`}>
          {delta}
        </div>
      )}
    </Card>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[13px] font-semibold text-[var(--muted)]">
        {label}
      </span>
      {hint && (
        <span className="ml-2 text-xs text-[var(--faint)]">{hint}</span>
      )}
      <div className="mt-2">{children}</div>
    </label>
  );
}

export function Badge({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "accent" | "neg";
}) {
  const map: Record<string, string> = {
    default: "bg-[var(--surface2)] text-[var(--muted)]",
    accent: "bg-[var(--accent-soft)] text-[var(--accent)]",
    neg: "bg-[color-mix(in_srgb,var(--neg),transparent_88%)] text-[var(--neg)]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[7px] px-2.5 py-1 text-[11px] font-semibold ${map[tone]}`}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  pct,
  height = 7,
  color = "var(--accent)",
}: {
  pct: number;
  height?: number;
  color?: string;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div
      className="w-full overflow-hidden rounded-full bg-[var(--grid)]"
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${clamped}%`, background: color }}
      />
    </div>
  );
}

export function ProgressRing({
  pct,
  size = 130,
  stroke = 11,
  center,
  sub,
  color = "var(--accent)",
}: {
  pct: number;
  size?: number;
  stroke?: number;
  center?: React.ReactNode;
  sub?: React.ReactNode;
  color?: string;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (clamped / 100) * c;
  return (
    <div className="relative inline-flex" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--grid)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="mono text-[26px] font-semibold leading-none">
            {center ?? `${Math.round(clamped)}%`}
          </div>
          {sub && (
            <div className="mt-1 text-[11px] text-[var(--faint)]">{sub}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  children,
  width = 440,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Lock body scroll while a modal is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open || !mounted) return null;

  // Portal to <body> so the fixed overlay covers the real viewport,
  // unaffected by any ancestor transform/stacking context.
  return createPortal(
    <div
      className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/55 p-6 animate-in"
      onClick={onClose}
    >
      <div
        className="my-auto max-h-[90vh] w-full overflow-y-auto rounded-[20px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--popover-shadow)]"
        style={{ maxWidth: width }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="grid place-items-center rounded-[18px] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-16 text-center animate-in">
      <div className="mb-4 text-[var(--muted)]">{icon}</div>
      <h3 className="font-display text-[22px] font-bold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
