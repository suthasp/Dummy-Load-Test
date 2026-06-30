import { Activity, Battery, Gauge, Thermometer, Timer, Zap, Flame, Power } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { estimateRemainingSeconds } from "@/lib/simulationEngine";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MetricTile } from "./MetricTile";
import { formatAh, formatCurrent, formatDuration, formatPercent, formatTemp, formatVoltage } from "@/lib/format";

export function LiveValuesPanel() {
  const settings = useSimulationStore((s) => s.settings);
  const phase = useSimulationStore((s) => s.phase);
  const rectifierOn = useSimulationStore((s) => s.rectifierOn);
  const dummyLoadOn = useSimulationStore((s) => s.dummyLoadOn);
  const batteryVoltage = useSimulationStore((s) => s.batteryVoltage);
  const stringAVoltage = useSimulationStore((s) => s.stringAVoltage);
  const stringBVoltage = useSimulationStore((s) => s.stringBVoltage);
  const currentTotal = useSimulationStore((s) => s.currentTotal);
  const stringACurrent = useSimulationStore((s) => s.stringACurrent);
  const stringBCurrent = useSimulationStore((s) => s.stringBCurrent);
  const soc = useSimulationStore((s) => s.soc);
  const usedAh = useSimulationStore((s) => s.usedAh);
  const remainingAh = useSimulationStore((s) => s.remainingAh);
  const temperature = useSimulationStore((s) => s.temperature);
  const dischargeElapsedSeconds = useSimulationStore((s) => s.dischargeElapsedSeconds);
  const rechargeElapsedSeconds = useSimulationStore((s) => s.rechargeElapsedSeconds);

  const elapsedSeconds = phase === "recharging" ? rechargeElapsedSeconds : dischargeElapsedSeconds;
  const remainingSeconds = phase === "discharging" ? estimateRemainingSeconds(settings, soc) : 0;

  const voltageTone = batteryVoltage <= settings.criticalVoltage
    ? "critical"
    : batteryVoltage <= settings.warningVoltage
      ? "warning"
      : "good";

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Live Telemetry</CardTitle>
        <div className="flex items-center gap-2">
          <Badge variant={rectifierOn ? "success" : "neutral"}>
            <Power className="h-3 w-3" /> Rectifier {rectifierOn ? "ON" : "OFF"}
          </Badge>
          <Badge variant={dummyLoadOn ? "warning" : "neutral"}>
            <Flame className="h-3 w-3" /> Load {dummyLoadOn ? "ON" : "OFF"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto scrollbar-thin space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-slate-500 light:text-slate-600">State of Charge</span>
            <span className="text-xs font-semibold text-slate-200 light:text-slate-800">{formatPercent(soc)}</span>
          </div>
          <Progress
            value={soc}
            indicatorClassName={soc <= 20 ? "bg-scada-red-500" : soc <= 40 ? "bg-scada-yellow-400" : "bg-scada-green-500"}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <MetricTile label="Battery Voltage" value={formatVoltage(batteryVoltage)} icon={<Zap className="h-3 w-3" />} tone={voltageTone} />
          <MetricTile label="Rectifier Voltage" value={rectifierOn ? formatVoltage(settings.rectifierVoltage) : "0.00 V"} icon={<Power className="h-3 w-3" />} />
          <MetricTile label="String A Voltage" value={formatVoltage(stringAVoltage)} icon={<Battery className="h-3 w-3" />} />
          <MetricTile label="String B Voltage" value={formatVoltage(stringBVoltage)} icon={<Battery className="h-3 w-3" />} />
          <MetricTile label="Total Current" value={formatCurrent(currentTotal)} icon={<Activity className="h-3 w-3" />} />
          <MetricTile label="String A / B Current" value={`${stringACurrent.toFixed(1)} / ${stringBCurrent.toFixed(1)}`} unit="A" icon={<Activity className="h-3 w-3" />} />
          <MetricTile label="Capacity Used" value={formatAh(usedAh)} icon={<Gauge className="h-3 w-3" />} />
          <MetricTile label="Remaining Capacity" value={formatAh(remainingAh)} icon={<Gauge className="h-3 w-3" />} />
          <MetricTile label="Elapsed Time" value={formatDuration(elapsedSeconds)} icon={<Timer className="h-3 w-3" />} />
          <MetricTile label="Remaining Time" value={remainingSeconds > 0 ? formatDuration(remainingSeconds) : "--:--:--"} icon={<Timer className="h-3 w-3" />} />
          <MetricTile
            label="Battery Temperature"
            value={formatTemp(temperature)}
            icon={<Thermometer className="h-3 w-3" />}
            tone={temperature > 40 ? "warning" : "default"}
          />
          <MetricTile label="Test Phase" value={phase.replace("_", " ").toUpperCase()} icon={<Gauge className="h-3 w-3" />} />
        </div>
      </CardContent>
    </Card>
  );
}
