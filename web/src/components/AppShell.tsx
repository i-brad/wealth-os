"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/store/useStore";
import { currencySymbol } from "@/lib/format";
import Icon from "./Icon";
import { Modal } from "./ui";
import { confirm, ConfirmHost } from "./confirm";
import Onboarding from "./Onboarding";

const NAV = [
  { href: "/", label: "Dashboard", icon: "grid_view" },
  { href: "/networth", label: "Net Worth", icon: "account_balance" },
  { href: "/portfolios", label: "Investments", icon: "trending_up" },
  { href: "/goals", label: "Goals", icon: "target" },
  { href: "/projections", label: "Projections", icon: "insights" },
  { href: "/insights", label: "Insights", icon: "auto_awesome" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

const CURRENCY_OPTIONS = [
  { code: "NGN", symbol: "₦", name: "Nigerian Naira" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "EUR", symbol: "€", name: "Euro" },
];

const PRO_FEATURES = [
  "Unlimited portfolios & accounts",
  "AI Wealth Coach — ask anything",
  "Full projection & FIRE engine",
  "Auto-import broker statements",
  "Advanced analytics & tax reports",
];

const NOTIFICATIONS = [
  {
    icon: "trending_up",
    color: "var(--accent)",
    title: "You crossed ₦12M net worth",
    body: "Up ₦1.2M this year — ahead of schedule.",
    time: "2h ago",
  },
  {
    icon: "payments",
    color: "var(--muted)",
    title: "Dividend received",
    body: "₦15,533 from MTN Nigeria credited.",
    time: "Yesterday",
  },
  {
    icon: "flag",
    color: "var(--muted)",
    title: "Goal nearly funded",
    body: "Reach ₦10M is 82% complete.",
    time: "3 days ago",
  },
];

function pageMeta(pathname: string, firstName: string): [string, string] {
  const map: Record<string, [string, string]> = {
    "/": ["Dashboard", `Good afternoon, ${firstName} — here's your money today`],
    "/networth": ["Net Worth", "Every asset and liability in one place"],
    "/portfolios": ["Investments", "Your holdings across every account"],
    "/goals": ["Goals", "Track every milestone on your way to freedom"],
    "/projections": ["Projection Engine", "Where your money is headed"],
    "/insights": ["AI Insights", "Your money, explained"],
    "/settings": ["Settings", "Manage your account & preferences"],
  };
  return map[pathname] ?? ["WealthOS", ""];
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hydrated = useStore((s) => s.hydrated);
  const onboarded = useStore((s) => s.onboarded);
  const theme = useStore((s) => s.theme);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);
  const reset = useStore((s) => s.reset);

  const [mounted, setMounted] = useState(false);
  const [menu, setMenu] = useState<null | "currency" | "notif">(null);
  const [modal, setModal] = useState<null | "upgrade">(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  useEffect(() => {
    setMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  if (!mounted || !hydrated) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="font-display animate-pulse text-[var(--faint)]">
          WealthOS
        </div>
      </div>
    );
  }

  if (!onboarded) return <Onboarding />;

  const firstName = profile.name.split(" ")[0] || "there";
  const [title, sub] = pageMeta(pathname, firstName);
  const sym = currencySymbol(profile.currency) || "₦";
  const initials =
    profile.name
      .split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "W";

  const Sidebar = (
    <>
      <div className="flex items-center gap-2.5 px-2 pb-6 pt-1">
        <div className="font-display grid h-8 w-8 place-items-center rounded-[9px] bg-[var(--accent)] text-[17px] font-bold text-[var(--on-accent)]">
          W
        </div>
        <span className="font-display text-[17px] font-bold">WealthOS</span>
      </div>

      <nav className="flex flex-col gap-0.5">
        {NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm transition-colors"
              style={{
                background: active ? "var(--accent-soft)" : "transparent",
                color: active ? "var(--accent)" : "var(--muted)",
                fontWeight: active ? 600 : 500,
              }}
            >
              <Icon name={item.icon} size={20} strokeWidth={active ? 2.4 : 2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <div className="rounded-[14px] border border-[var(--border)] bg-[linear-gradient(150deg,var(--brand-soft),transparent)] p-3.5">
          <div className="mb-1 text-xs text-[var(--muted)]">You&apos;re on</div>
          <div className="font-display mb-2.5 text-[15px] font-bold">
            Free plan
          </div>
          <button
            onClick={() => {
              setModal("upgrade");
              setMenu(null);
            }}
            className="w-full rounded-[9px] bg-[var(--accent)] px-3 py-2.5 text-[13px] font-semibold text-[var(--on-accent)]"
          >
            Upgrade to Pro
          </button>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl p-2">
          <div className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-[var(--on-accent)]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13.5px] font-semibold">
              {profile.name || "You"}
            </div>
            <div className="truncate text-xs text-[var(--faint)]">
              {profile.email || `${profile.currency} account`}
            </div>
          </div>
          <button
            title="Reset / log out"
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
            className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
          >
            <Icon name="logout" size={17} />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen">
      <ConfirmHost />

      {/* Upgrade modal */}
      <Modal open={modal === "upgrade"} onClose={() => setModal(null)}>
        <div className="border-b border-[var(--border)] px-7 pb-5 pt-6">
          <div className="mb-3.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
            <Icon name="bolt" size={14} /> WealthOS Pro
          </div>
          <div className="font-display text-[24px] font-bold">
            Unlock your full financial future
          </div>
          <div className="mt-1.5 text-sm text-[var(--muted)]">
            Everything in Free, plus the tools that make WealthOS worth opening
            every week.
          </div>
        </div>
        <div className="px-7 pb-6 pt-5">
          <div className="mb-5 flex flex-col gap-2.5">
            {PRO_FEATURES.map((f) => (
              <div key={f} className="flex items-center gap-2.5 text-[13.5px]">
                <span className="text-[var(--accent)]">
                  <Icon name="check_circle" size={18} />
                </span>
                {f}
              </div>
            ))}
          </div>
          <div className="mb-4 flex items-baseline gap-2">
            <span className="font-display text-[20px] font-bold">
              Pricing coming soon
            </span>
            <span className="text-[13px] text-[var(--muted)]">
              · free while in early access
            </span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setModal(null)}
              className="btn btn-primary flex-1"
            >
              Start 14-day free trial
            </button>
            <button onClick={() => setModal(null)} className="btn btn-ghost">
              Maybe later
            </button>
          </div>
        </div>
      </Modal>

      <div className="grid grid-cols-1 md:grid-cols-[236px_1fr]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen flex-col border-r border-[var(--border)] bg-[var(--surface)] p-5 px-3.5 md:flex">
          {Sidebar}
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/60 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <aside
              className="flex h-full w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] p-5 px-3.5"
              onClick={(e) => e.stopPropagation()}
            >
              {Sidebar}
            </aside>
          </div>
        )}

        <div className="min-w-0">
          {/* Topbar */}
          <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-[var(--border)] bg-[var(--bg)] px-5 py-4 md:px-[30px]">
            <button
              className="text-[var(--muted)] md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Menu"
            >
              <Icon name="grid_view" size={22} />
            </button>
            <div className="flex-1">
              <div className="font-display text-xl font-bold">{title}</div>
              <div className="mt-0.5 text-[13px] text-[var(--faint)]">
                {sub}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[13px] text-[var(--muted)] lg:flex lg:min-w-[190px]">
                <Icon name="search" size={18} />
                <span>Search assets, goals…</span>
              </div>

              {/* Currency */}
              <div className="relative">
                <button
                  onClick={() =>
                    setMenu((m) => (m === "currency" ? null : "currency"))
                  }
                  className="mono flex items-center gap-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] py-2 pl-3 pr-2.5 text-[13px] font-semibold text-[var(--text)]"
                >
                  {sym} {profile.currency}
                  <span className="text-[var(--muted)]">
                    <Icon name="expand_more" size={17} />
                  </span>
                </button>
                {menu === "currency" && (
                  <div className="absolute right-0 top-[46px] z-[60] w-[210px] rounded-xl border border-[var(--border-strong)] bg-[var(--elevated)] p-1.5 shadow-[var(--popover-shadow)]">
                    {CURRENCY_OPTIONS.map((c) => {
                      const sel = c.code === profile.currency;
                      return (
                        <button
                          key={c.code}
                          onClick={() => {
                            updateProfile({ currency: c.code });
                            setMenu(null);
                          }}
                          className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left text-[13px]"
                          style={{
                            background: sel ? "var(--accent-soft)" : "transparent",
                          }}
                        >
                          <span className="mono w-4 text-[15px] font-semibold">
                            {c.symbol}
                          </span>
                          <span className="flex-1">{c.name}</span>
                          <span className="mono text-[11.5px] text-[var(--muted)]">
                            {c.code}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Theme */}
              <button
                onClick={toggleTheme}
                title="Toggle theme"
                className="grid h-[38px] w-[38px] place-items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              >
                <Icon
                  name={theme === "dark" ? "light_mode" : "dark_mode"}
                  size={19}
                />
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() =>
                    setMenu((m) => (m === "notif" ? null : "notif"))
                  }
                  title="Notifications"
                  className="relative grid h-[38px] w-[38px] place-items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                >
                  <Icon name="notifications" size={19} />
                  <span className="absolute right-2 top-2 h-[7px] w-[7px] rounded-full bg-[var(--neg)]" />
                </button>
                {menu === "notif" && (
                  <div className="absolute right-0 top-[46px] z-[60] w-[320px] overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--elevated)] shadow-[var(--popover-shadow)]">
                    <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
                      <span className="text-[13px] font-semibold">
                        Notifications
                      </span>
                      <span className="text-[11.5px] font-semibold text-[var(--accent)]">
                        Mark all read
                      </span>
                    </div>
                    {NOTIFICATIONS.map((n) => (
                      <div
                        key={n.title}
                        className="flex gap-3 border-b border-[var(--border)] px-4 py-3.5"
                      >
                        <span style={{ color: n.color }}>
                          <Icon name={n.icon} size={19} />
                        </span>
                        <div>
                          <div className="mb-0.5 text-[13px] font-semibold">
                            {n.title}
                          </div>
                          <div className="text-xs leading-relaxed text-[var(--muted)]">
                            {n.body}
                          </div>
                          <div className="mt-1 text-[11px] text-[var(--faint)]">
                            {n.time}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Menu backdrop */}
          {menu && (
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenu(null)}
            />
          )}

          <main className="px-5 pb-16 pt-6 md:px-[30px]">{children}</main>
        </div>
      </div>
    </div>
  );
}
