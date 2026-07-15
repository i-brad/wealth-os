"use client";

import Link from "next/link";
import { EmptyState } from "@/components/ui";
import Icon from "@/components/Icon";

export default function InsightsPage() {
  return (
    <EmptyState
      icon={<Icon name="auto_awesome" size={44} />}
      title="AI Insights"
      body="Ask anything about your money in plain language. The AI Wealth Coach lands in the next build."
      action={
        <Link href="/" className="btn btn-primary">
          Back to dashboard
        </Link>
      }
    />
  );
}
