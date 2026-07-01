import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { StatusLed } from "./StatusLed";

interface PowerNodeProps {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  sublabel?: string;
  icon: LucideIcon;
  active: boolean;
  alarm?: boolean;
  ledColor?: "green" | "red" | "yellow" | "slate" | "blue";
}

export function PowerNode({ x, y, width, height, label, sublabel, icon: Icon, active, alarm, ledColor }: PowerNodeProps) {
  const resolvedLed = ledColor ?? (alarm ? "red" : active ? "green" : "slate");

  return (
    <foreignObject x={x} y={y} width={width} height={height}>
      <motion.div
        animate={alarm ? { borderColor: ["#ef4444", "#7f1d1d", "#ef4444"] } : {}}
        transition={{ duration: 1, repeat: alarm ? Infinity : 0 }}
        className="h-full w-full rounded-lg border bg-panel-2/90 border-slate-700/80 flex flex-col items-center justify-center gap-1 px-2 shadow-md"
      >
        <Icon className={`h-5 w-5 ${active ? "text-scada-blue-400" : "text-slate-500"}`} />
        <div className="text-[11px] font-semibold text-slate-200 text-center leading-tight">{label}</div>
        {sublabel && <div className="text-[10px] text-slate-400 leading-tight">{sublabel}</div>}
        <StatusLed color={resolvedLed} blink={alarm} size={6} />
      </motion.div>
    </foreignObject>
  );
}
