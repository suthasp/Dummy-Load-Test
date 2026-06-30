import { Zap, BatteryFull, Cable, Flame } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { PowerNode } from "./PowerNode";
import { FlowLine } from "./FlowLine";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SingleLineDiagram() {
  const rectifierOn = useSimulationStore((s) => s.rectifierOn);
  const dummyLoadOn = useSimulationStore((s) => s.dummyLoadOn);
  const phase = useSimulationStore((s) => s.phase);
  const soc = useSimulationStore((s) => s.soc);

  const alarmActive = phase === "warning" || phase === "critical" || phase === "cutoff";
  const rectifierToBus = rectifierOn;
  const stringsToBus = !rectifierOn && (phase === "discharging" || phase === "cutoff");
  const busToLoad = dummyLoadOn;

  // Coordinates for an 800x420 viewBox
  const rectifier = { x: 30, y: 30, w: 130, h: 64 };
  const stringA = { x: 30, y: 140, w: 130, h: 64 };
  const stringB = { x: 30, y: 250, w: 130, h: 64 };
  const bus = { x: 350, y: 30, w: 16, h: 284 };
  const load = { x: 620, y: 140, w: 150, h: 64 };

  const rectifierCenter = { x: rectifier.x + rectifier.w, y: rectifier.y + rectifier.h / 2 };
  const stringACenter = { x: stringA.x + stringA.w, y: stringA.y + stringA.h / 2 };
  const stringBCenter = { x: stringB.x + stringB.w, y: stringB.y + stringB.h / 2 };
  const busTop = { x: bus.x, y: bus.y };
  const busMid = { x: bus.x, y: bus.y + bus.h / 2 };
  const loadCenter = { x: load.x, y: load.y + load.h / 2 };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Single Line Diagram</CardTitle>
        <span className="text-[11px] text-slate-500 light:text-slate-600">
          {rectifierOn ? "Rectifier → DC Bus" : dummyLoadOn ? "Battery → Dummy Load" : "Standby"}
        </span>
      </CardHeader>
      <CardContent className="flex-1 p-2">
        <svg viewBox="0 0 800 360" className="w-full h-full">
          {/* conductors */}
          <FlowLine x1={rectifierCenter.x} y1={rectifierCenter.y} x2={busTop.x} y2={rectifierCenter.y} active={rectifierToBus} color="#4da3ff" />
          <line x1={busTop.x} y1={rectifierCenter.y} x2={busTop.x} y2={busTop.y} stroke="#283142" strokeWidth={3} />

          <FlowLine x1={stringACenter.x} y1={stringACenter.y} x2={bus.x} y2={stringACenter.y} active={stringsToBus} reverse color="#34d399" />
          <FlowLine x1={stringBCenter.x} y1={stringBCenter.y} x2={bus.x} y2={stringBCenter.y} active={stringsToBus} reverse color="#34d399" />

          {/* DC bus bar */}
          <rect x={bus.x - 4} y={bus.y} width={8} height={bus.h} rx={3} fill={rectifierOn || dummyLoadOn ? "#22d3ee" : "#3b4254"} />

          <FlowLine x1={bus.x} y1={busMid.y} x2={loadCenter.x} y2={loadCenter.y} active={busToLoad} color="#fbbf24" />

          {/* nodes */}
          <PowerNode
            x={rectifier.x}
            y={rectifier.y}
            width={rectifier.w}
            height={rectifier.h}
            label="Rectifier"
            sublabel="-53.5 VDC"
            icon={Zap}
            active={rectifierOn}
          />
          <PowerNode
            x={stringA.x}
            y={stringA.y}
            width={stringA.w}
            height={stringA.h}
            label="String A"
            sublabel="24 Cells · 1500Ah"
            icon={BatteryFull}
            active={true}
            alarm={alarmActive}
          />
          <PowerNode
            x={stringB.x}
            y={stringB.y}
            width={stringB.w}
            height={stringB.h}
            label="String B"
            sublabel="24 Cells · 1500Ah"
            icon={BatteryFull}
            active={true}
            alarm={alarmActive}
          />
          <PowerNode
            x={load.x}
            y={load.y}
            width={load.w}
            height={load.h}
            label="Dummy Load"
            sublabel="300A Bank"
            icon={Flame}
            active={dummyLoadOn}
            ledColor={dummyLoadOn ? "yellow" : "slate"}
          />

          <foreignObject x={bus.x - 36} y={bus.y + bus.h + 10} width={88} height={36}>
            <div className="flex flex-col items-center text-center">
              <Cable className="h-4 w-4 text-slate-500 light:text-slate-600" />
              <span className="text-[10px] text-slate-500 light:text-slate-600">DC Bus · {soc.toFixed(0)}% SOC</span>
            </div>
          </foreignObject>
        </svg>
      </CardContent>
    </Card>
  );
}
