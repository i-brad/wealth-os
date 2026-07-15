"use client";

import { useStore } from "@/store/useStore";
import { CURRENCIES } from "@/lib/types";
import { Card, Field } from "@/components/ui";
import { confirm } from "@/components/confirm";

export default function SettingsPage() {
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);
  const theme = useStore((s) => s.theme);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const reset = useStore((s) => s.reset);

  return (
    <div className="max-w-2xl space-y-[18px] animate-in">
      <Card className="p-6">
        <div className="mb-5 text-[15px] font-semibold">Profile</div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input
              className="input"
              value={profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
            />
          </Field>
          <Field label="Email">
            <input
              className="input"
              value={profile.email}
              placeholder="you@example.com"
              onChange={(e) => updateProfile({ email: e.target.value })}
            />
          </Field>
          <Field label="Currency">
            <select
              className="input"
              value={profile.currency}
              onChange={(e) => updateProfile({ currency: e.target.value })}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} — {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Theme">
            <button className="btn btn-ghost w-full" onClick={toggleTheme}>
              {theme === "dark" ? "Switch to light" : "Switch to dark"}
            </button>
          </Field>
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-5 text-[15px] font-semibold">
          Projection defaults
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Monthly investment">
            <input
              type="number"
              className="input mono"
              value={profile.monthlyInvestment}
              onChange={(e) =>
                updateProfile({ monthlyInvestment: +e.target.value })
              }
            />
          </Field>
          <Field label="Expected return %">
            <input
              type="number"
              className="input mono"
              value={profile.expectedReturn}
              onChange={(e) =>
                updateProfile({ expectedReturn: +e.target.value })
              }
            />
          </Field>
          <Field label="Monthly expenses">
            <input
              type="number"
              className="input mono"
              value={profile.monthlyExpenses}
              onChange={(e) =>
                updateProfile({ monthlyExpenses: +e.target.value })
              }
            />
          </Field>
          <Field label="Inflation %">
            <input
              type="number"
              className="input mono"
              value={profile.inflation}
              onChange={(e) => updateProfile({ inflation: +e.target.value })}
            />
          </Field>
          <Field label="Annual contribution increase %">
            <input
              type="number"
              className="input mono"
              value={profile.contributionGrowth}
              onChange={(e) =>
                updateProfile({ contributionGrowth: +e.target.value })
              }
            />
          </Field>
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-2 text-[15px] font-semibold">Danger zone</div>
        <p className="mb-4 text-sm text-[var(--muted)]">
          Clear all local WealthOS data and start over from onboarding.
        </p>
        <button
          className="btn btn-danger"
          onClick={async () => {
            if (
              await confirm({
                title: "Reset all data?",
                message:
                  "This clears your local WealthOS data and returns you to onboarding.",
                confirmLabel: "Reset",
                danger: true,
              })
            )
              reset();
          }}
        >
          Reset all data
        </button>
      </Card>
    </div>
  );
}
