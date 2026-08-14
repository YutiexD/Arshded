import type { HTMLAttributes } from "react";
import type { RiskLevel } from "@flare-forge/shared";
import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "mint" | "flare" | "amber" | "rose";

const tones: Record<BadgeTone, string> = {
  neutral: "border-white/15 bg-white/[0.06] text-zinc-300",
  mint: "border-mint/35 bg-mint/10 text-mint",
  flare: "border-flare/35 bg-flare/10 text-flare",
  amber: "border-amber/35 bg-amber/10 text-amber",
  rose: "border-rose-500/35 bg-rose-500/10 text-rose-300"
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-xs font-medium",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

const riskTones: Record<RiskLevel, BadgeTone> = {
  Low: "mint",
  Medium: "flare",
  High: "amber",
  Experimental: "rose"
};

export function RiskBadge({ risk, className }: { risk: RiskLevel; className?: string }) {
  return (
    <Badge tone={riskTones[risk]} className={className}>
      {risk} risk
    </Badge>
  );
}
