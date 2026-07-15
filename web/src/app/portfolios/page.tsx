"use client";

import { useState } from "react";
import { portfolioTotals, useStore } from "@/store/useStore";
import { Portfolio, PORTFOLIO_TYPES, PortfolioType } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/format";
import { Card, Stat, Modal, Field } from "@/components/ui";
import { confirm } from "@/components/confirm";
import Icon from "@/components/Icon";

interface FormState {
  name: string;
  type: PortfolioType;
  currentValue: number;
  deposits: number;
  withdrawals: number;
  expectedReturn: number;
}

const EMPTY: FormState = {
  name: "",
  type: "Stocks",
  currentValue: 0,
  deposits: 0,
  withdrawals: 0,
  expectedReturn: 12,
};

export default function PortfoliosPage() {
  const portfolios = useStore((s) => s.portfolios);
  const profile = useStore((s) => s.profile);
  const addPortfolio = useStore((s) => s.addPortfolio);
  const updatePortfolio = useStore((s) => s.updatePortfolio);
  const removePortfolio = useStore((s) => s.removePortfolio);
  const currency = profile.currency;
  const totals = portfolioTotals(portfolios);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Portfolio | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);

  const startAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY, expectedReturn: profile.expectedReturn });
    setOpen(true);
  };
  const startEdit = (p: Portfolio) => {
    setEditing(p);
    setForm({
      name: p.name,
      type: p.type,
      currentValue: p.currentValue,
      deposits: p.deposits,
      withdrawals: p.withdrawals,
      expectedReturn: p.expectedReturn,
    });
    setOpen(true);
  };
  const save = () => {
    if (!form.name.trim()) return;
    if (editing) updatePortfolio(editing.id, form);
    else addPortfolio({ ...form, currency });
    setOpen(false);
  };
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="flex flex-col gap-[18px] animate-in">
      {/* Metric row */}
      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total Value" value={formatCurrency(totals.currentValue, currency)} />
        <Stat label="Net Invested" value={formatCurrency(totals.netInvested, currency)} />
        <Stat
          label="Total Gain"
          value={formatCurrency(totals.gain, currency)}
          delta={formatPercent(totals.gainPct)}
          tone={totals.gain >= 0 ? "pos" : "neg"}
        />
        <Stat
          label="Blended Return"
          value={`${totals.weightedReturn.toFixed(1)}%`}
          delta="value-weighted"
        />
      </div>

      {/* Holdings-style list */}
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="text-[15px] font-semibold">
            Portfolios
            <span className="ml-2 text-[12.5px] font-normal text-[var(--faint)]">
              {portfolios.length} account{portfolios.length === 1 ? "" : "s"}
            </span>
          </div>
          <button className="btn btn-primary !py-2.5 !text-[13.5px]" onClick={startAdd}>
            <Icon name="add" size={16} /> Add portfolio
          </button>
        </div>

        {portfolios.length === 0 ? (
          <div className="grid place-items-center py-14 text-center">
            <div className="mb-3 text-[var(--muted)]">
              <Icon name="trending_up" size={34} />
            </div>
            <div className="font-display text-lg font-bold">No portfolios yet</div>
            <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--muted)]">
              Add your first account — stocks, crypto, savings — to start
              projecting your future.
            </p>
            <button className="btn btn-primary mt-5" onClick={startAdd}>
              <Icon name="add" size={16} /> Add portfolio
            </button>
          </div>
        ) : (
          <>
            {/* header */}
            <div className="grid grid-cols-[minmax(0,2.4fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1.4fr)_minmax(0,0.7fr)_64px] items-center gap-3 border-b border-[var(--border)] px-1 pb-2.5 text-[11.5px] font-semibold uppercase tracking-wide text-[var(--faint)]">
              <span>Portfolio</span>
              <span className="text-right">Value</span>
              <span className="text-right">Gain</span>
              <span className="text-right">Alloc</span>
              <span className="text-right">Return</span>
              <span />
            </div>
            {portfolios.map((p) => {
              const net = p.deposits - p.withdrawals;
              const gain = p.currentValue - net;
              const gainPct = net > 0 ? (gain / net) * 100 : 0;
              const alloc =
                totals.currentValue > 0
                  ? (p.currentValue / totals.currentValue) * 100
                  : 0;
              return (
                <div
                  key={p.id}
                  className="group grid grid-cols-[minmax(0,2.4fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1.4fr)_minmax(0,0.7fr)_64px] items-center gap-3 border-b border-[var(--border)] px-1 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="mono grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--surface2)] text-[10px] font-bold text-[var(--muted)]">
                      {p.type.slice(0, 3).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-semibold">
                        {p.name}
                      </div>
                      <div className="text-[11.5px] text-[var(--faint)]">{p.type}</div>
                    </div>
                  </div>
                  <span className="mono truncate text-right text-[13px] font-semibold">
                    {formatCurrency(p.currentValue, currency)}
                  </span>
                  <span
                    className="mono text-right text-[13px] font-semibold"
                    style={{ color: gain >= 0 ? "var(--pos)" : "var(--neg)" }}
                  >
                    {formatPercent(gainPct)}
                  </span>
                  <div className="flex items-center justify-end gap-2.5">
                    <div className="hidden h-1 w-16 overflow-hidden rounded-full bg-[var(--grid)] sm:block">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${Math.min(100, alloc)}%` }}
                      />
                    </div>
                    <span className="mono w-9 text-right text-[12.5px]">
                      {alloc.toFixed(0)}%
                    </span>
                  </div>
                  <span className="mono text-right text-[13px]">
                    {p.expectedReturn}%
                  </span>
                  <div className="flex items-center justify-end gap-0.5">
                    <button
                      className="grid h-7 w-7 place-items-center rounded-md text-[var(--faint)] hover:bg-[var(--surface2)] hover:text-[var(--text)]"
                      onClick={() => startEdit(p)}
                      title="Edit"
                    >
                      <Icon name="settings" size={15} />
                    </button>
                    <button
                      className="grid h-7 w-7 place-items-center rounded-md text-[var(--faint)] hover:bg-[var(--surface2)] hover:text-[var(--neg)]"
                      onClick={async () => {
                        if (
                          await confirm({
                            title: `Delete "${p.name}"?`,
                            message: "This portfolio will be removed permanently.",
                            confirmLabel: "Delete",
                            danger: true,
                          })
                        )
                          removePortfolio(p.id);
                      }}
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} width={480}>
        <div className="p-6">
          <div className="font-display mb-5 text-lg font-bold">
            {editing ? "Edit portfolio" : "Add portfolio"}
          </div>
          <div className="space-y-4">
            <Field label="Name">
              <input
                className="input"
                value={form.name}
                autoFocus
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Bamboo — US Stocks"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type">
                <select
                  className="input"
                  value={form.type}
                  onChange={(e) => set("type", e.target.value as PortfolioType)}
                >
                  {PORTFOLIO_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Expected return %">
                <input
                  type="number"
                  className="input mono"
                  value={form.expectedReturn}
                  onChange={(e) => set("expectedReturn", +e.target.value)}
                />
              </Field>
            </div>
            <Field label="Current value">
              <input
                type="number"
                className="input mono"
                value={form.currentValue}
                onChange={(e) => set("currentValue", +e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Total deposits">
                <input
                  type="number"
                  className="input mono"
                  value={form.deposits}
                  onChange={(e) => set("deposits", +e.target.value)}
                />
              </Field>
              <Field label="Total withdrawals">
                <input
                  type="number"
                  className="input mono"
                  value={form.withdrawals}
                  onChange={(e) => set("withdrawals", +e.target.value)}
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button className="btn btn-ghost" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={save}
                disabled={!form.name.trim()}
              >
                {editing ? "Save changes" : "Add portfolio"}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
