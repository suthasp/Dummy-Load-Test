import { cn } from "@/lib/utils";

interface StatusLedProps {
  color: "green" | "red" | "yellow" | "slate" | "blue";
  blink?: boolean;
  size?: number;
  label?: string;
}

const COLOR_MAP: Record<StatusLedProps["color"], string> = {
  green: "bg-scada-green-400 text-scada-green-400",
  red: "bg-scada-red-500 text-scada-red-500",
  yellow: "bg-scada-yellow-400 text-scada-yellow-400",
  slate: "bg-slate-600 text-slate-600",
  blue: "bg-scada-blue-400 text-scada-blue-400",
};

export function StatusLed({ color, blink, size = 8, label }: StatusLedProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={cn("led inline-block rounded-full", COLOR_MAP[color], blink && "animate-pulse")}
        style={{ width: size, height: size }}
      />
      {label && <span className="text-[11px] text-slate-400">{label}</span>}
    </span>
  );
}
