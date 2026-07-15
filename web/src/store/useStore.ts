"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CashAccount, Goal, Portfolio, Profile } from "@/lib/types";

export type Theme = "dark" | "light";

interface WealthState {
  hydrated: boolean;
  onboarded: boolean;
  theme: Theme;
  profile: Profile;
  portfolios: Portfolio[];
  cashAccounts: CashAccount[];
  goals: Goal[];

  // actions
  setOnboarded: (v: boolean) => void;
  toggleTheme: () => void;
  updateProfile: (patch: Partial<Profile>) => void;

  addPortfolio: (p: Omit<Portfolio, "id" | "createdAt">) => void;
  updatePortfolio: (id: string, patch: Partial<Portfolio>) => void;
  removePortfolio: (id: string) => void;

  addCashAccount: (a: Omit<CashAccount, "id" | "createdAt">) => void;
  updateCashAccount: (id: string, patch: Partial<CashAccount>) => void;
  removeCashAccount: (id: string) => void;

  addGoal: (g: Omit<Goal, "id" | "createdAt">) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  removeGoal: (id: string) => void;

  reset: () => void;
}

const DEFAULT_PROFILE: Profile = {
  name: "",
  email: "",
  currency: "NGN",
  monthlyInvestment: 150_000,
  expectedReturn: 15,
  inflation: 12,
  contributionGrowth: 5,
  monthlyExpenses: 250_000,
};

// Small id helper that avoids Math.random collisions in tight loops.
let idCounter = 0;
function makeId(): string {
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

export const useStore = create<WealthState>()(
  persist(
    (set) => ({
      hydrated: false,
      onboarded: false,
      theme: "dark",
      profile: DEFAULT_PROFILE,
      portfolios: [],
      cashAccounts: [],
      goals: [],

      setOnboarded: (v) => set({ onboarded: v }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      updateProfile: (patch) =>
        set((s) => ({ profile: { ...s.profile, ...patch } })),

      addPortfolio: (p) =>
        set((s) => ({
          portfolios: [
            ...s.portfolios,
            { ...p, id: makeId(), createdAt: new Date().toISOString() },
          ],
        })),
      updatePortfolio: (id, patch) =>
        set((s) => ({
          portfolios: s.portfolios.map((p) =>
            p.id === id ? { ...p, ...patch } : p
          ),
        })),
      removePortfolio: (id) =>
        set((s) => ({ portfolios: s.portfolios.filter((p) => p.id !== id) })),

      addCashAccount: (a) =>
        set((s) => ({
          cashAccounts: [
            ...s.cashAccounts,
            { ...a, id: makeId(), createdAt: new Date().toISOString() },
          ],
        })),
      updateCashAccount: (id, patch) =>
        set((s) => ({
          cashAccounts: s.cashAccounts.map((a) =>
            a.id === id ? { ...a, ...patch } : a
          ),
        })),
      removeCashAccount: (id) =>
        set((s) => ({
          cashAccounts: s.cashAccounts.filter((a) => a.id !== id),
        })),

      addGoal: (g) =>
        set((s) => ({
          goals: [
            ...s.goals,
            { ...g, id: makeId(), createdAt: new Date().toISOString() },
          ],
        })),
      updateGoal: (id, patch) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),
      removeGoal: (id) =>
        set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      reset: () =>
        set({
          onboarded: false,
          profile: DEFAULT_PROFILE,
          portfolios: [],
          cashAccounts: [],
          goals: [],
        }),
    }),
    {
      name: "wealthos-store",
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    }
  )
);

// ---- Derived selectors (computed from portfolios) ----

export function portfolioTotals(portfolios: Portfolio[]) {
  const currentValue = portfolios.reduce((a, p) => a + p.currentValue, 0);
  const deposits = portfolios.reduce((a, p) => a + p.deposits, 0);
  const withdrawals = portfolios.reduce((a, p) => a + p.withdrawals, 0);
  const netInvested = deposits - withdrawals;
  const gain = currentValue - netInvested;
  const gainPct = netInvested > 0 ? (gain / netInvested) * 100 : 0;
  // portfolio-value-weighted expected return
  const weightedReturn =
    currentValue > 0
      ? portfolios.reduce((a, p) => a + p.expectedReturn * p.currentValue, 0) /
        currentValue
      : 0;
  return {
    currentValue,
    deposits,
    withdrawals,
    netInvested,
    gain,
    gainPct,
    weightedReturn,
  };
}

export function cashTotals(accounts: CashAccount[]) {
  const total = accounts.reduce((a, c) => a + c.balance, 0);
  // Weighted average APY and projected annual interest.
  const weightedApy =
    total > 0
      ? accounts.reduce((a, c) => a + c.interestRate * c.balance, 0) / total
      : 0;
  const annualInterest = accounts.reduce(
    (a, c) => a + c.balance * (c.interestRate / 100),
    0
  );
  return { total, weightedApy, annualInterest };
}
