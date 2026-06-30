import { useState } from "react";
import { Play, Pause, RotateCcw, OctagonAlert, Power, Flame, Gauge } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const SPEEDS = [1, 5, 10, 60] as const;

export function ControlPanel() {
  const [confirmStop, setConfirmStop] = useState(false);

  const phase = useSimulationStore((s) => s.phase);
  const isPaused = useSimulationStore((s) => s.isPaused);
  const rectifierOn = useSimulationStore((s) => s.rectifierOn);
  const dummyLoadOn = useSimulationStore((s) => s.dummyLoadOn);
  const speed = useSimulationStore((s) => s.settings.simulationSpeed);

  const startTest = useSimulationStore((s) => s.startTest);
  const pauseTest = useSimulationStore((s) => s.pauseTest);
  const resumeTest = useSimulationStore((s) => s.resumeTest);
  const resetTest = useSimulationStore((s) => s.resetTest);
  const emergencyStop = useSimulationStore((s) => s.emergencyStop);
  const setRectifierOn = useSimulationStore((s) => s.setRectifierOn);
  const setDummyLoadOn = useSimulationStore((s) => s.setDummyLoadOn);
  const setSimSpeed = useSimulationStore((s) => s.setSimSpeed);

  const isIdle = phase === "idle";
  const isCompleted = phase === "completed" || phase === "emergency_stopped";
  const isRunning = !isIdle && !isCompleted;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Control Panel</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto scrollbar-thin space-y-5">
        <div className="grid grid-cols-2 gap-2">
          <Button variant="success" onClick={startTest} disabled={isRunning} className="col-span-2">
            <Play className="h-4 w-4" /> Start Test
          </Button>
          <Button variant="outline" onClick={pauseTest} disabled={!isRunning || isPaused}>
            <Pause className="h-4 w-4" /> Pause
          </Button>
          <Button variant="outline" onClick={resumeTest} disabled={!isRunning || !isPaused}>
            <Play className="h-4 w-4" /> Resume
          </Button>
          <Button variant="subtle" onClick={resetTest} className="col-span-2">
            <RotateCcw className="h-4 w-4" /> Reset
          </Button>
          <Button variant="destructive" onClick={() => setConfirmStop(true)} disabled={isIdle} className="col-span-2">
            <OctagonAlert className="h-4 w-4" /> Emergency Stop
          </Button>
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-1.5 text-slate-300 light:text-slate-700 text-sm">
              <Power className="h-4 w-4 text-scada-blue-400" /> Rectifier
            </Label>
            <Switch checked={rectifierOn} onCheckedChange={setRectifierOn} disabled={isCompleted} />
          </div>
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-1.5 text-slate-300 light:text-slate-700 text-sm">
              <Flame className="h-4 w-4 text-scada-yellow-400" /> Dummy Load (300A)
            </Label>
            <Switch checked={dummyLoadOn} onCheckedChange={setDummyLoadOn} disabled={isCompleted} />
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label className="flex items-center gap-1.5 text-slate-300 light:text-slate-700 text-sm">
            <Gauge className="h-4 w-4 text-scada-cyan-400" /> Simulation Speed
          </Label>
          <div className="grid grid-cols-4 gap-1.5">
            {SPEEDS.map((sp) => (
              <button
                key={sp}
                onClick={() => setSimSpeed(sp)}
                className={cn(
                  "rounded-md py-1.5 text-xs font-semibold border transition-colors",
                  speed === sp
                    ? "bg-scada-blue-500 border-scada-blue-400 text-white"
                    : "bg-slate-900/60 border-slate-700 text-slate-400 hover:text-slate-200 light:bg-slate-100 light:border-slate-300 light:text-slate-600 light:hover:text-slate-900",
                )}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>
      </CardContent>

      <Dialog open={confirmStop} onOpenChange={setConfirmStop}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-scada-red-500">
              <OctagonAlert className="h-5 w-5" /> Confirm Emergency Stop
            </DialogTitle>
            <DialogDescription>
              This immediately de-energizes the dummy load and halts the test. This action cannot be undone for the
              current test run. Continue?
            </DialogDescription>
          </DialogHeader>
          <div className="p-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmStop(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                emergencyStop();
                setConfirmStop(false);
              }}
            >
              Confirm Emergency Stop
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
