import { AlertTriangle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useSimulationStore } from "@/store/useSimulationStore";
import { cn } from "@/lib/utils";

export function AlarmBanner() {
  const alarms = useSimulationStore((s) => s.alarms);
  const acknowledgeAlarm = useSimulationStore((s) => s.acknowledgeAlarm);

  const active = alarms.filter((a) => !a.acknowledged).slice(-3);
  if (active.length === 0) return null;

  return (
    <div className="fixed top-16 right-4 z-40 flex flex-col gap-2 w-80">
      <AnimatePresence>
        {active.map((alarm) => (
          <motion.div
            key={alarm.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className={cn(
              "rounded-lg border px-3 py-2.5 flex items-start gap-2 shadow-xl backdrop-blur-md",
              alarm.level === "critical"
                ? "bg-scada-red-600/20 border-scada-red-500/60 text-scada-red-300"
                : "bg-scada-yellow-400/15 border-scada-yellow-400/50 text-scada-yellow-300",
            )}
          >
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <div className="flex-1 text-xs leading-snug">{alarm.message}</div>
            <button onClick={() => acknowledgeAlarm(alarm.id)} className="opacity-70 hover:opacity-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
