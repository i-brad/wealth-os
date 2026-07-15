"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { PortfolioType } from "@/lib/types";
import Icon from "./Icon";
import { monthsToTarget } from "@/lib/projection";
import { formatCurrency, formatDuration, monthsToDateLabel } from "@/lib/format";

const CURRENCIES = [
  { code: "NGN", symbol: "₦" },
  { code: "USD", symbol: "$" },
  { code: "GBP", symbol: "£" },
  { code: "EUR", symbol: "€" },
];

const BENEFITS = [
  {
    icon: "bar_chart_4_bars",
    title: "Track everything",
    sub: "Portfolios, cash, goals in one dashboard",
  },
  {
    icon: "monitoring",
    title: "See your future",
    sub: "Project net worth 5, 10, 30 years out",
  },
  {
    icon: "bolt",
    title: "Simulate decisions",
    sub: "What if I invest ₦50k more each month?",
  },
];

export default function Onboarding() {
  const updateProfile = useStore((s) => s.updateProfile);
  const addPortfolio = useStore((s) => s.addPortfolio);
  const addCashAccount = useStore((s) => s.addCashAccount);
  const addGoal = useStore((s) => s.addGoal);
  const setOnboarded = useStore((s) => s.setOnboarded);

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [pName, setPName] = useState("Growth Portfolio");
  const [pType, setPType] = useState<PortfolioType>("Stocks");
  const [pValue, setPValue] = useState(8_204_900);
  const [pReturn, setPReturn] = useState(12);
  const [monthly, setMonthly] = useState(150_000);
  const [cash, setCash] = useState(0);
  const [gTitle, setGTitle] = useState("Reach ₦10M");
  const [gTarget, setGTarget] = useState(10_000_000);

  const finish = () => {
    updateProfile({
      name: name.trim() || "Ada Obi",
      currency,
      monthlyInvestment: monthly,
      expectedReturn: pReturn,
    });
    addPortfolio({
      name: pName.trim() || "Growth Portfolio",
      type: pType,
      currentValue: pValue,
      deposits: Math.round(pValue * 0.75),
      withdrawals: 0,
      expectedReturn: pReturn,
      currency,
    });
    if (cash > 0) {
      addCashAccount({
        name: "Savings",
        kind: "Savings",
        balance: cash,
        interestRate: 0,
        currency,
      });
    }
    addGoal({
      title: gTitle.trim() || "Reach ₦10M",
      targetAmount: gTarget,
      currentAmount: pValue,
      priority: "High",
    });
    setOnboarded(true);
  };

  const sym = CURRENCIES.find((c) => c.code === currency)?.symbol ?? "₦";
  const etaMonths = monthsToTarget(
    {
      startingValue: pValue,
      monthlyInvestment: monthly,
      annualReturn: pReturn,
      inflation: 0,
      contributionGrowth: 0,
    },
    gTarget
  );
  const now = new Date();

  const eyebrow = ["Welcome", "Step 1 of 3 · Profile", "Step 2 of 3 · Portfolio", "Step 3 of 3 · Goal"][step];

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[42%_58%]">
      {/* Brand panel (always dark) */}
      <div
        className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 p-12 md:flex"
        style={{ background: "linear-gradient(155deg,#201F1B 0%,#121210 62%)", color: "#ECEAE3" }}
      >
        <div className="flex items-center gap-3">
          <div className="font-display grid h-[34px] w-[34px] place-items-center rounded-[9px] bg-[#4ECB8E] text-[18px] font-bold text-[#06251A]">
            W
          </div>
          <span className="font-display text-[19px] font-bold">WealthOS</span>
        </div>

        <div className="relative z-10">
          <div className="mb-5 inline-block rounded-full bg-[rgba(78,203,142,0.13)] px-3 py-1.5 text-xs font-semibold text-[#4ECB8E]">
            Your Personal Wealth OS
          </div>
          <div className="font-display mb-4 text-[40px] font-bold leading-[1.08] tracking-[-0.03em] text-balance">
            Know exactly when you&apos;ll hit every money goal.
          </div>
          <div className="max-w-[380px] text-[15px] leading-relaxed text-[#9C978B]">
            Most apps show what you have today. WealthOS shows where you&apos;ll
            be in 5, 10, 30 years — and what to change to get there sooner.
          </div>
        </div>

        {/* spacer keeps the headline vertically centered */}
        <div aria-hidden />

        <div className="absolute -bottom-[120px] -right-[120px] h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(78,203,142,0.16),transparent_70%)]" />
      </div>

      {/* Step card */}
      <div className="flex flex-col justify-center p-8 md:p-14">
        <div className="mx-auto w-full max-w-[540px]">
          {/* progress */}
          <div className="mb-9 flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-1 flex-1 rounded-[3px] transition-colors"
                style={{
                  background:
                    i <= step ? "var(--accent)" : "var(--border-strong)",
                }}
              />
            ))}
          </div>

          <div className="animate-in">
            <div className="eyebrow mb-2.5">{eyebrow}</div>

            {step === 0 && (
              <>
                <div className="font-display mb-3 text-[30px] font-bold">
                  Let&apos;s set up your wealth dashboard
                </div>
                <div className="mb-8 text-[15px] leading-relaxed text-[var(--muted)]">
                  Three quick steps — add a portfolio, set a goal, and
                  we&apos;ll project your financial future instantly.
                </div>
                <div className="mb-9 flex flex-col gap-3.5">
                  {BENEFITS.map((b) => (
                    <div
                      key={b.title}
                      className="flex items-center gap-3.5 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
                    >
                      <div className="grid h-[38px] w-[38px] place-items-center rounded-[10px] bg-[var(--brand-soft)] text-[var(--brand)]">
                        <Icon name={b.icon} size={20} />
                      </div>
                      <div>
                        <div className="text-[14.5px] font-semibold">
                          {b.title}
                        </div>
                        <div className="mt-0.5 text-[13px] text-[var(--muted)]">
                          {b.sub}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-4">
                  <button className="btn btn-primary" onClick={() => setStep(1)}>
                    Get started
                  </button>
                  <button
                    className="text-sm font-medium text-[var(--muted)]"
                    onClick={finish}
                  >
                    I&apos;ll explore first →
                  </button>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="font-display mb-7 text-[28px] font-bold">
                  Tell us about you
                </div>
                <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                  Your name
                </label>
                <input
                  className="input mb-6"
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ada Obi"
                />
                <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                  Preferred currency
                </label>
                <div className="mb-9 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {CURRENCIES.map((c) => {
                    const sel = c.code === currency;
                    return (
                      <button
                        key={c.code}
                        onClick={() => setCurrency(c.code)}
                        className="flex flex-col items-center gap-1 rounded-xl px-2 py-4"
                        style={{
                          background: sel ? "var(--accent-soft)" : "var(--surface)",
                          border: `1.5px solid ${sel ? "var(--accent)" : "var(--border-strong)"}`,
                          color: sel ? "var(--accent)" : "var(--text)",
                        }}
                      >
                        <span className="mono text-[20px] font-semibold">
                          {c.symbol}
                        </span>
                        <span className="text-xs font-semibold">{c.code}</span>
                      </button>
                    );
                  })}
                </div>
                <Nav onBack={() => setStep(0)} onNext={() => setStep(2)} />
              </>
            )}

            {step === 2 && (
              <>
                <div className="font-display mb-7 text-[28px] font-bold">
                  Add your first portfolio
                </div>
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                      Portfolio name
                    </label>
                    <input
                      className="input"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                      Type
                    </label>
                    <select
                      className="input"
                      value={pType}
                      onChange={(e) => setPType(e.target.value as PortfolioType)}
                    >
                      {["Stocks", "ETFs", "Mutual Funds", "Crypto", "Savings", "Fixed Income"].map(
                        (t) => (
                          <option key={t}>{t}</option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                      Current value
                    </label>
                    <input
                      type="number"
                      className="input mono"
                      value={pValue}
                      onChange={(e) => setPValue(+e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                      Expected annual return %
                    </label>
                    <input
                      type="number"
                      className="input mono"
                      value={pReturn}
                      onChange={(e) => setPReturn(+e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                      Monthly investment
                    </label>
                    <input
                      type="number"
                      className="input mono"
                      value={monthly}
                      onChange={(e) => setMonthly(+e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                      Cash &amp; savings{" "}
                      <span className="font-normal text-[var(--faint)]">
                        optional
                      </span>
                    </label>
                    <input
                      type="number"
                      className="input mono"
                      value={cash}
                      onChange={(e) => setCash(+e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
                <p className="-mt-3 mb-8 text-[12.5px] text-[var(--muted)]">
                  Add your checking, savings or emergency fund so your net worth
                  is complete from day one. You can add more accounts later.
                </p>
                <Nav onBack={() => setStep(1)} onNext={() => setStep(3)} />
              </>
            )}

            {step === 3 && (
              <>
                <div className="font-display mb-7 text-[28px] font-bold">
                  What are you working toward?
                </div>
                <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                      Goal name
                    </label>
                    <input
                      className="input"
                      value={gTitle}
                      onChange={(e) => setGTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-[var(--muted)]">
                      Target amount
                    </label>
                    <input
                      type="number"
                      className="input mono"
                      value={gTarget}
                      onChange={(e) => setGTarget(+e.target.value)}
                    />
                  </div>
                </div>
                <div className="mb-8 flex items-center gap-3 rounded-xl border border-[var(--accent-soft)] bg-[var(--accent-soft)] px-4 py-4">
                  <span className="text-[var(--accent)]">
                    <Icon name="auto_awesome" size={22} />
                  </span>
                  <div className="text-sm">
                    At {formatCurrency(monthly, currency)}/mo &amp; {pReturn}%
                    return, you&apos;ll reach{" "}
                    <strong className="text-[var(--accent)]">
                      {sym}
                      {(gTarget / 1_000_000).toFixed(0)}M in ~
                      {formatDuration(etaMonths)}
                    </strong>{" "}
                    — around {monthsToDateLabel(etaMonths, now)}.
                  </div>
                </div>
                <div className="flex gap-3">
                  <button className="btn btn-ghost" onClick={() => setStep(2)}>
                    Back
                  </button>
                  <button className="btn btn-primary" onClick={finish}>
                    See my dashboard →
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Nav({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  return (
    <div className="flex gap-3">
      <button className="btn btn-ghost" onClick={onBack}>
        Back
      </button>
      <button className="btn btn-primary" onClick={onNext}>
        Continue
      </button>
    </div>
  );
}
