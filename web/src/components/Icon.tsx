"use client";

import {
  LayoutGrid,
  Landmark,
  TrendingUp,
  Target,
  Activity,
  Sparkles,
  Settings,
  Wallet,
  PiggyBank,
  Flag,
  Search,
  ChevronDown,
  Sun,
  Moon,
  Bell,
  LogOut,
  Zap,
  CheckCircle2,
  Trophy,
  Home,
  Umbrella,
  Shield,
  GraduationCap,
  Plus,
  Banknote,
  BarChart3,
  LineChart,
  type LucideIcon,
} from "lucide-react";

// Maps the design's Material Symbol ligature names to lucide icons.
const MAP: Record<string, LucideIcon> = {
  grid_view: LayoutGrid,
  account_balance: Landmark,
  trending_up: TrendingUp,
  target: Target,
  insights: Activity,
  auto_awesome: Sparkles,
  settings: Settings,
  show_chart: LineChart,
  account_balance_wallet: Wallet,
  savings: PiggyBank,
  flag: Flag,
  search: Search,
  expand_more: ChevronDown,
  light_mode: Sun,
  dark_mode: Moon,
  notifications: Bell,
  logout: LogOut,
  bolt: Zap,
  check_circle: CheckCircle2,
  emoji_events: Trophy,
  home: Home,
  beach_access: Umbrella,
  shield: Shield,
  school: GraduationCap,
  add: Plus,
  payments: Banknote,
  bar_chart_4_bars: BarChart3,
  monitoring: Activity,
};

export default function Icon({
  name,
  size = 20,
  className,
  strokeWidth = 2,
}: {
  name: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const Cmp = MAP[name] ?? Sparkles;
  return <Cmp size={size} className={className} strokeWidth={strokeWidth} />;
}
