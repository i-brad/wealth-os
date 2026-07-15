"use client";

import { useState } from "react";
import { portfolioTotals, useStore } from "@/store/useStore";
import { Goal, GoalPriority } from "@/lib/types";
import { useBaseline } from "@/lib/useBaseline";
import { monthsToTarget } from "@/lib/projection";
import { formatCurrency, formatDuration, monthsToDateLabel } from "@/lib/format";
import { Card, Modal, Field, Badge, ProgressRing } from "@/components/ui";
import { confirm } from "@/components/confirm";
import Icon from "@/components/Icon";

const PRIORITIES: GoalPriority[] = ["High", "Medium", "Low"];
const GOAL_ICON: Record<string, string> = {
  house: "home",
  home: "home",
  fire: "beach_access",
  emergency: "shield",
  education: "school",
  kids: "school",
};

function iconFor(title: string): string {
  const t = title.toLowerCase();
  for (const key in GOAL_ICON) if (t.includes(key)) return GOAL_ICON[key];
  return "emoji_events";
}

interface FormState {
  title: string;
  targetAmount: number;
  priority: GoalPriority;
  deadline: string;
}
const EMPTY: FormState = {
  title: "",
  targetAmount: 10_000_000,
  priority: "High",
  deadline: "",
};

export default function GoalsPage() {
  const goals = useStore((s) => s.goals);
  const profile = useStore((s) => s.profile);
  const portfolios = useStore((s) => s.portfolios);
  const addGoal = useStore((s) => s.addGoal);
  const updateGoal = useStore((s) => s.updateGoal);
  const removeGoal = useStore((s) => s.removeGoal);
  const currency = profile.currency;
  const baseline = useBaseline(30);
  const currentValue = portfolioTotals(portfolios).currentValue;
  const now = new Date();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);

  const startAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };
  const startEdit = (g: Goal) => {
    setEditing(g);
    setForm({
      title: g.title,
      targetAmount: g.targetAmount,
      priority: g.priority,
      deadline: g.deadline ?? "",
    });
    setOpen(true);
  };
  const save = () => {
    if (!form.title.trim()) return;
    const payload = {
      title: form.title.trim(),
      targetAmount: form.targetAmount,
      priority: form.priority,
      deadline: form.deadline || undefined,
      currentAmount: currentValue,
    };
    if (editing) updateGoal(editing.id, payload);
    else addGoal(payload);
    setOpen(false);
  };
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="grid grid-cols-1 gap-[18px] animate-in sm:grid-cols-2 xl:grid-cols-3">
        {goals.map((g) => {
          const pct = Math.min(100, (currentValue / g.targetAmount) * 100);
          const months = monthsToTarget(baseline, g.targetAmount);
          const done = currentValue >= g.targetAmount;
          const eta = done
            ? "Completed"
            : isFinite(months)
              ? `ETA ${monthsToDateLabel(months, now)}`
              : "Out of reach";
          const prioTone =
            g.priority === "High" || done ? "accent" : "default";
          return (
            <Card key={g.id} className="flex flex-col p-6">
              <div className="mb-5 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--surface2)]">
                    <Icon name={iconFor(g.title)} size={22} />
                  </div>
                  <div>
                    <div className="text-[15px] font-semibold">{g.title}</div>
                    <div className="mt-0.5 text-xs text-[var(--faint)]">{eta}</div>
                  </div>
                </div>
                <Badge tone={prioTone}>{done ? "Done" : g.priority}</Badge>
              </div>

              <div className="my-1.5 flex justify-center pb-4">
                <ProgressRing pct={pct} sub="funded" />
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
                <div>
                  <div className="mb-1 text-[11.5px] text-[var(--faint)]">Current</div>
                  <div className="mono text-sm font-semibold">
                    {formatCurrency(currentValue, currency)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="mb-1 text-[11.5px] text-[var(--faint)]">Target</div>
                  <div className="mono text-sm font-semibold">
                    {formatCurrency(g.targetAmount, currency)}
                  </div>
                </div>
              </div>

              {isFinite(months) && !done && (
                <div className="mt-3 text-center text-xs text-[var(--muted)]">
                  Reaching this in ~{formatDuration(months)}
                </div>
              )}

              <div className="mt-4 flex justify-center gap-4 text-xs">
                <button
                  className="text-[var(--faint)] hover:text-[var(--text)]"
                  onClick={() => startEdit(g)}
                >
                  Edit
                </button>
                <button
                  className="text-[var(--faint)] hover:text-[var(--neg)]"
                  onClick={async () => {
                    if (
                      await confirm({
                        title: `Delete "${g.title}"?`,
                        message: "This goal will be removed permanently.",
                        confirmLabel: "Delete",
                        danger: true,
                      })
                    )
                      removeGoal(g.id);
                  }}
                >
                  Delete
                </button>
              </div>
            </Card>
          );
        })}

        {/* Create tile */}
        <button
          onClick={startAdd}
          className="flex min-h-[200px] flex-col items-center justify-center gap-2.5 rounded-[18px] border-[1.5px] border-dashed border-[var(--border-strong)] text-[var(--muted)] transition-colors hover:text-[var(--text)]"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--surface2)] text-[var(--text)]">
            <Icon name="add" size={24} />
          </span>
          <span className="text-sm font-semibold">Create a new goal</span>
          <span className="text-[12.5px]">Project when you&apos;ll reach it</span>
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} width={460}>
        <div className="p-6">
          <div className="font-display mb-5 text-lg font-bold">
            {editing ? "Edit goal" : "Add goal"}
          </div>
          <div className="space-y-4">
            <Field label="Goal">
              <input
                className="input"
                value={form.title}
                autoFocus
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Buy a house"
              />
            </Field>
            <Field label="Target amount">
              <input
                type="number"
                className="input mono"
                value={form.targetAmount}
                onChange={(e) => set("targetAmount", +e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Priority">
                <select
                  className="input"
                  value={form.priority}
                  onChange={(e) => set("priority", e.target.value as GoalPriority)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </Field>
              <Field label="Deadline" hint="optional">
                <input
                  type="date"
                  className="input"
                  value={form.deadline}
                  onChange={(e) => set("deadline", e.target.value)}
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
                disabled={!form.title.trim()}
              >
                {editing ? "Save changes" : "Add goal"}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
