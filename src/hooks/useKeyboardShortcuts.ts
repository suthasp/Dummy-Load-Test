import { useEffect } from "react";
import { useSimulationStore } from "@/store/useSimulationStore";

/** Space = pause/resume, R = reset, S = start. Ignored while typing in an input/textarea. */
export function useKeyboardShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      const { phase, isPaused, startTest, pauseTest, resumeTest, resetTest } = useSimulationStore.getState();
      const isRunning = phase !== "idle" && phase !== "completed" && phase !== "emergency_stopped";

      if (e.code === "Space") {
        e.preventDefault();
        if (!isRunning) return;
        isPaused ? resumeTest() : pauseTest();
      } else if (e.key.toLowerCase() === "r") {
        resetTest();
      } else if (e.key.toLowerCase() === "s") {
        if (!isRunning) startTest();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
}
