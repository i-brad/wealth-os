"use client";

import Link from "next/link";
import { useState } from "react";
import { cashTotals, portfolioTotals, useStore } from "@/store/useStore";
import { CASH_KINDS, CashAccount, CashKind } from "@/lib/types";
import { formatCurrency, formatCompact } from "@/lib/format";
import { Card, Stat, Modal, Field } from "@/components/ui";
import { confirm } from "@/components/confirm";
import Icon from "@/components/Icon";

const KIND_ICON: Record<CashKind, string> = {
  Checking: "account_balance_wallet",
  Savings: "savings",
  "Emergency Fund": "shield",
  "Money Market": "account_balance",
  "Fixed Deposit": "payments",
};

interface FormState {
  name: string;
  kind: CashKind;
  balance: number;
  interestRate: number;
}
const EMPTY: FormState = {
  name: "",
  kind: "Savings",
  balance: 0,
  interestRate: 0,
};

export default function NetWorthPage() {
  const profile = useStore((s) => s.profile);
  const portfolios = useStore((s) => s.portfolios);
  const accounts = useStore((s) => s.cashAccounts);
  const addCashAccount = useStore((s) => s.addCashAccount);
  const updateCashAccount = useStore((s) => s.updateCashAccount);
  const removeCashAccount = useStore((s) => s.removeCashAccount);
  const currency = profile.currency;

  const invest = portfolioTotals(portfolios);
  const cash = cashTotals(accounts);
  const assets = invest.currentValue + cash.total;
  const netWorth = assets; // liabilities not tracked yet
  const investPct = assets > 0 ? (invest.currentValue / assets) * 100 : 0;
  const cashPct = assets > 0 ? (cash.total / assets) * 100 : 0;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CashAccount | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);

  const startAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };
  const startEdit = (a: CashAccount) => {
    setEditing(a);
    setForm({
      name: a.name,
      kind: a.kind,
      balance: a.balance,
      interestRate: a.interestRate,
    });
    setOpen(true);
  };
  const save = () => {
    if (!form.name.trim()) return;
    if (editing) updateCashAccount(editing.id, form);
    else addCashAccount({ ...form, currency });
    setOpen(false);
  };
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="flex flex-col gap-[18px] animate-in">
      {/* Summary */}
      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Net Worth" value={formatCurrency(netWorth, currency)} />
        <Stat
          label="Investments"
          value={formatCurrency(invest.currentValue, currency)}
          delta={`${Math.round(investPct)}% of assets`}
        />
        <Stat
          label="Cash & Savings"
          value={formatCurrency(cash.total, currency)}
          delta={`${Math.round(cashPct)}% of assets`}
        />
        <Stat
          label="Interest / year"
          value={formatCurrency(cash.annualInterest, currency)}
          delta={cash.weightedApy > 0 ? `${cash.weightedApy.toFixed(1)}% avg APY` : "no yield set"}
          tone={cash.annualInterest > 0 ? "pos" : "muted"}
        />
      </div>

      {/* Composition bar */}
      <Card className="p-6">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-[15px] font-semibold">Asset composition</div>
          <div className="mono text-sm text-[var(--muted)]">
            {formatCurrency(assets, currency)} total
          </div>
        </div>
        {assets > 0 ? (
          <>
            <div className="flex h-3 overflow-hidden rounded-full bg-[var(--grid)]">
              <div
                className="h-full bg-[var(--accent)]"
                style={{ width: `${investPct}%` }}
              />
              <div
                className="h-full"
                style={{
                  width: `${cashPct}%`,
                  background: "color-mix(in srgb, var(--accent), var(--surface) 45%)",
                }}
              />
            </div>
            <div className="mt-3 flex gap-5 text-[12.5px] text-[var(--muted)]">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--accent)]" />
                Investments · {formatCompact(invest.currentValue, currency)}
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-[3px]"
                  style={{ background: "color-mix(in srgb, var(--accent), var(--surface) 45%)" }}
                />
                Cash & Savings · {formatCompact(cash.total, currency)}
              </span>
            </div>
          </>
        ) : (
          <div className="py-4 text-sm text-[var(--muted)]">
            Add an investment or a cash account to see your net worth.
          </div>
        )}
      </Card>

      {/* Cash & savings + investments */}
      <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-[15px] font-semibold">
              Cash &amp; Savings
              <span className="ml-2 text-[12.5px] font-normal text-[var(--faint)]">
                {accounts.length} account{accounts.length === 1 ? "" : "s"}
              </span>
            </div>
            <button className="btn btn-primary !py-2.5 !text-[13.5px]" onClick={startAdd}>
              <Icon name="add" size={16} /> Add account
            </button>
          </div>

          {accounts.length === 0 ? (
            <div className="grid place-items-center py-12 text-center">
              <div className="mb-3 text-[var(--muted)]">
                <Icon name="savings" size={32} />
              </div>
              <div className="font-display text-lg font-bold">
                No cash accounts yet
              </div>
              <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--muted)]">
                Track checking, savings and emergency funds alongside your
                investments for a true net worth.
              </p>
              <button className="btn btn-primary mt-5" onClick={startAdd}>
                <Icon name="add" size={16} /> Add account
              </button>
            </div>
          ) : (
            <div className="flex flex-col">
              {accounts.map((a) => (
                <div
                  key={a.id}
                  className="group flex items-center gap-3.5 border-b border-[var(--border)] py-3.5 last:border-0"
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-[var(--surface2)]">
                    <Icon name={KIND_ICON[a.kind]} size={19} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-semibold">
                      {a.name}
                    </div>
                    <div className="text-[11.5px] text-[var(--faint)]">
                      {a.kind}
                      {a.interestRate > 0 && ` · ${a.interestRate}% APY`}
                    </div>
                  </div>
                  <div className="mono text-right text-[14px] font-semibold">
                    {formatCurrency(a.balance, currency)}
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      className="grid h-7 w-7 place-items-center rounded-md text-[var(--faint)] hover:bg-[var(--surface2)] hover:text-[var(--text)]"
                      onClick={() => startEdit(a)}
                      title="Edit"
                    >
                      <Icon name="settings" size={15} />
                    </button>
                    <button
                      className="grid h-7 w-7 place-items-center rounded-md text-[var(--faint)] hover:bg-[var(--surface2)] hover:text-[var(--neg)]"
                      onClick={async () => {
                        if (
                          await confirm({
                            title: `Delete "${a.name}"?`,
                            message: "This account will be removed permanently.",
                            confirmLabel: "Delete",
                            danger: true,
                          })
                        )
                          removeCashAccount(a.id);
                      }}
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Investments summary */}
        <Card className="flex flex-col p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-[15px] font-semibold">Investments</div>
            <Link
              href="/portfolios"
              className="text-[12.5px] font-semibold text-[var(--brand)] hover:text-[var(--accent)]"
            >
              Manage →
            </Link>
          </div>
          <div className="mono text-[28px] font-semibold">
            {formatCurrency(invest.currentValue, currency)}
          </div>
          <div className="mt-1 text-[13px] text-[var(--muted)]">
            across {portfolios.length} portfolio
            {portfolios.length === 1 ? "" : "s"}
          </div>
          <div className="mt-5 flex-1 space-y-2.5 border-t border-[var(--border)] pt-5 text-[13px]">
            <Row label="Total deposits" value={formatCurrency(invest.deposits, currency)} />
            <Row
              label="Investment gain"
              value={formatCurrency(invest.gain, currency)}
              tone={invest.gain >= 0 ? "pos" : "neg"}
            />
            <Row label="Blended return" value={`${invest.weightedReturn.toFixed(1)}%`} />
          </div>
        </Card>
      </div>

      {/* Modal */}
      <Modal open={open} onClose={() => setOpen(false)} width={460}>
        <div className="p-6">
          <div className="font-display mb-5 text-lg font-bold">
            {editing ? "Edit account" : "Add cash account"}
          </div>
          <div className="space-y-4">
            <Field label="Account name">
              <input
                className="input"
                value={form.name}
                autoFocus
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Kuda Savings"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type">
                <select
                  className="input"
                  value={form.kind}
                  onChange={(e) => set("kind", e.target.value as CashKind)}
                >
                  {CASH_KINDS.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </Field>
              <Field label="Interest rate (APY %)">
                <input
                  type="number"
                  className="input mono"
                  value={form.interestRate}
                  onChange={(e) => set("interestRate", +e.target.value)}
                />
              </Field>
            </div>
            <Field label="Balance">
              <input
                type="number"
                className="input mono"
                value={form.balance}
                onChange={(e) => set("balance", +e.target.value)}
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <button className="btn btn-ghost" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={save}
                disabled={!form.name.trim()}
              >
                {editing ? "Save changes" : "Add account"}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Row({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "pos" | "neg";
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[var(--muted)]">{label}</span>
      <span
        className="mono font-semibold"
        style={{
          color:
            tone === "pos"
              ? "var(--pos)"
              : tone === "neg"
                ? "var(--neg)"
                : "var(--text)",
        }}
      >
        {value}
      </span>
    </div>
  );
}
