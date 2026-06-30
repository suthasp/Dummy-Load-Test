import { useEffect, useRef } from "react";
import { useSimulationStore } from "@/store/useSimulationStore";

/**
 * Drives the simulation forward in real time using requestAnimationFrame,
 * converting wall-clock delta into simulated seconds via store.tick().
 */
export function useSimulationClock() {
  const tick = useSimulationStore((s) => s.tick);
  const lastRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const loop = (now: number) => {
      if (lastRef.current !== null) {
        const deltaSeconds = (now - lastRef.current) / 1000;
        tick(deltaSeconds);
      }
      lastRef.current = now;
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [tick]);
}
