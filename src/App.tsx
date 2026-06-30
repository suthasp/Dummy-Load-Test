import { Toaster } from "sonner";
import { TopNav } from "@/components/layout/TopNav";
import { SingleLineDiagram } from "@/components/diagram/SingleLineDiagram";
import { LiveValuesPanel } from "@/components/panels/LiveValuesPanel";
import { ControlPanel } from "@/components/panels/ControlPanel";
import { TelemetryCharts } from "@/components/charts/TelemetryCharts";
import { EventLogPanel } from "@/components/panels/EventLogPanel";
import { AlarmBanner } from "@/components/panels/AlarmBanner";
import { SopWizard } from "@/components/wizard/SopWizard";
import { ReportDialog } from "@/components/wizard/ReportDialog";
import { useSimulationClock } from "@/hooks/useSimulationClock";
import { useAlarmWatcher } from "@/hooks/useAlarmWatcher";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";

function App() {
  useSimulationClock();
  useAlarmWatcher();
  useKeyboardShortcuts();

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <AlarmBanner />

      <main className="flex-1 p-4 pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 max-w-[1800px] mx-auto">
          <div className="lg:col-span-5 min-h-[420px]">
            <SingleLineDiagram />
          </div>
          <div className="lg:col-span-4 min-h-[420px]">
            <LiveValuesPanel />
          </div>
          <div className="lg:col-span-3 min-h-[420px]">
            <ControlPanel />
          </div>

          <div className="lg:col-span-7 min-h-[360px]">
            <TelemetryCharts />
          </div>
          <div className="lg:col-span-5 min-h-[360px]">
            <EventLogPanel />
          </div>
        </div>
      </main>

      <SopWizard />
      <ReportDialog />
      <Toaster theme="dark" position="top-right" richColors closeButton />
    </div>
  );
}

export default App;
