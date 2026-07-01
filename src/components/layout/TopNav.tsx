import { BatteryCharging, Maximize, Minimize, Moon, Sun, Keyboard } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { useTheme } from "@/hooks/useTheme";
import { useFullscreen } from "@/hooks/useFullscreen";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SettingsDialog } from "@/components/panels/SettingsDialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const PHASE_LABEL: Record<string, string> = {
  idle: "Standby",
  pretest: "Pre-Test Checks",
  discharging: "Discharge In Progress",
  paused: "Paused",
  warning: "Voltage Warning",
  critical: "Voltage Critical",
  cutoff: "Cutoff Reached",
  recharging: "Recharging",
  completed: "Test Completed",
  emergency_stopped: "Emergency Stopped",
};

const PHASE_VARIANT: Record<string, "default" | "success" | "warning" | "destructive" | "neutral"> = {
  idle: "neutral",
  pretest: "default",
  discharging: "default",
  paused: "neutral",
  warning: "warning",
  critical: "destructive",
  cutoff: "destructive",
  recharging: "success",
  completed: "success",
  emergency_stopped: "destructive",
};

export function TopNav() {
  const phase = useSimulationStore((s) => s.phase);
  const isPaused = useSimulationStore((s) => s.isPaused);
  const { theme, toggleTheme } = useTheme();
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  return (
    <TooltipProvider delayDuration={300}>
      <header className="h-14 border-b border-slate-800/80 bg-panel/80 backdrop-blur-md flex items-center justify-between px-4 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-scada-blue-500/15 border border-scada-blue-500/30 flex items-center justify-center">
            <BatteryCharging className="h-4 w-4 text-scada-blue-400" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-100 leading-tight">Battery Discharge Test Simulator</h1>
            <p className="text-[11px] text-slate-400 leading-tight">Telecom / Data Center Rectifier System — Operator Training</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant={PHASE_VARIANT[phase]}>
            {PHASE_LABEL[phase]}
            {isPaused && phase !== "idle" && phase !== "completed" ? " (Paused)" : ""}
          </Badge>

          <Tooltip>
            <TooltipTrigger asChild>
              <span tabIndex={-1}>
                <Keyboard className="h-4 w-4 text-slate-400" />
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <div className="space-y-0.5">
                <div>Space — Pause / Resume</div>
                <div>S — Start Test</div>
                <div>R — Reset</div>
              </div>
            </TooltipContent>
          </Tooltip>

          <SettingsDialog />

          <Button variant="navGhost" size="icon" onClick={toggleTheme} title="Toggle dark/light mode">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button variant="navGhost" size="icon" onClick={toggleFullscreen} title="Toggle fullscreen">
            {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </Button>
        </div>
      </header>
    </TooltipProvider>
  );
}
