import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useSimulationStore } from "@/store/useSimulationStore";
import { playAlarmBeep } from "@/lib/sound";

/** Watches the alarm list and surfaces new alarms as toast notifications + an optional beep. */
export function useAlarmWatcher() {
  const alarms = useSimulationStore((s) => s.alarms);
  const soundEnabled = useSimulationStore((s) => s.soundAlarmEnabled);
  const seenIds = useRef(new Set<string>());

  useEffect(() => {
    for (const alarm of alarms) {
      if (seenIds.current.has(alarm.id)) continue;
      seenIds.current.add(alarm.id);

      if (alarm.level === "critical") {
        toast.error(alarm.message, { duration: 6000 });
      } else if (alarm.level === "warning") {
        toast.warning(alarm.message, { duration: 5000 });
      } else {
        toast.info(alarm.message);
      }

      if (soundEnabled && alarm.level !== "info") {
        playAlarmBeep(alarm.level === "critical");
      }
    }
  }, [alarms, soundEnabled]);
}
