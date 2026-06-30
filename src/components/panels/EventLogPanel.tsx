import { useEffect, useRef } from "react";
import { Download, ScrollText, Volume2, VolumeX } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatClockTime, formatDuration } from "@/lib/format";
import { exportEventLogCSV } from "@/lib/export";
import { cn } from "@/lib/utils";

const LEVEL_DOT: Record<string, string> = {
  info: "bg-scada-blue-400",
  warning: "bg-scada-yellow-400",
  critical: "bg-scada-red-500",
};

const LEVEL_TEXT: Record<string, string> = {
  info: "text-slate-300 light:text-slate-700",
  warning: "text-scada-yellow-400 light:text-amber-700",
  critical: "text-scada-red-500 light:text-scada-red-600",
};

export function EventLogPanel() {
  const eventLog = useSimulationStore((s) => s.eventLog);
  const soundAlarmEnabled = useSimulationStore((s) => s.soundAlarmEnabled);
  const toggleSound = useSimulationStore((s) => s.toggleSound);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [eventLog.length]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          <ScrollText className="h-3.5 w-3.5" /> Event Log
        </CardTitle>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={toggleSound} title="Toggle alarm sound">
            {soundAlarmEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => exportEventLogCSV(eventLog)} title="Export log as CSV">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin space-y-1.5 font-mono text-xs">
        {eventLog.length === 0 && (
          <div className="text-slate-600 light:text-slate-400 italic">No events yet. Start the test to begin logging.</div>
        )}
        {eventLog.map((entry) => (
          <div key={entry.id} className="flex items-start gap-2 py-0.5">
            <span className={cn("mt-1 h-1.5 w-1.5 rounded-full shrink-0", LEVEL_DOT[entry.level])} />
            <span className="text-slate-500 light:text-slate-500 shrink-0">{formatClockTime(entry.timestamp)}</span>
            <span className="text-slate-600 light:text-slate-400 shrink-0">[{formatDuration(entry.simTime)}]</span>
            <span className={cn(LEVEL_TEXT[entry.level])}>{entry.message}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
