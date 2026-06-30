import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MetricTileProps {
  label: string;
  value: string;
  unit?: string;
  icon?: ReactNode;
  tone?: "default" | "good" | "warning" | "critical";
}

const TONE_CLASSES: Record<NonNullable<MetricTileProps["tone"]>, string> = {
  default: "text-slate-100 light:text-slate-800",
  good: "text-scada-green-400 light:text-emerald-700",
  warning: "text-scada-yellow-400 light:text-amber-700",
  critical: "text-scada-red-500 light:text-scada-red-600",
};

export function MetricTile({ label, value, unit, icon, tone = "default" }: MetricTileProps) {
  return (
    <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 px-3 py-2.5 flex flex-col gap-1 light:border-slate-200 light:bg-slate-100/70">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500 light:text-slate-600">
        {icon}
        {label}
      </div>
      <div className={cn("text-lg font-semibold tabular-nums leading-tight", TONE_CLASSES[tone])}>
        {value}
        {unit && <span className="text-xs font-normal text-slate-500 light:text-slate-500 ml-1">{unit}</span>}
      </div>
    </div>
  );
}
