import { useMemo } from "react";
import { Line } from "react-chartjs-2";
import type { ChartOptions } from "chart.js";
import "@/lib/chartSetup";
import { CHART_GRID_COLOR, CHART_TICK_COLOR } from "@/lib/chartSetup";
import { useSimulationStore } from "@/store/useSimulationStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { formatDuration } from "@/lib/format";

const baseOptions: ChartOptions<"line"> = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 0 },
  interaction: { intersect: false, mode: "index" },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: "#0f1620",
      borderColor: "#283142",
      borderWidth: 1,
      titleColor: "#e2e8f0",
      bodyColor: "#cbd5e1",
    },
  },
  scales: {
    x: {
      grid: { color: CHART_GRID_COLOR },
      ticks: { color: CHART_TICK_COLOR, maxTicksLimit: 8 },
    },
    y: {
      grid: { color: CHART_GRID_COLOR },
      ticks: { color: CHART_TICK_COLOR },
    },
  },
};

export function TelemetryCharts() {
  const history = useSimulationStore((s) => s.history);

  const labels = useMemo(() => history.map((h) => formatDuration(h.simTime)), [history]);

  const voltageData = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "Battery Voltage (V)",
          data: history.map((h) => h.voltage),
          borderColor: "#4da3ff",
          backgroundColor: "rgba(77,163,255,0.15)",
          fill: true,
          tension: 0.3,
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    }),
    [history, labels],
  );

  const socData = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "SOC (%)",
          data: history.map((h) => h.soc),
          borderColor: "#34d399",
          backgroundColor: "rgba(52,211,153,0.15)",
          fill: true,
          tension: 0.3,
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    }),
    [history, labels],
  );

  const currentData = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "Total Current (A)",
          data: history.map((h) => h.currentTotal),
          borderColor: "#fbbf24",
          backgroundColor: "rgba(251,191,36,0.15)",
          fill: true,
          tension: 0.1,
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    }),
    [history, labels],
  );

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Real-Time Trends</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-2">
        <Tabs defaultValue="voltage" className="flex-1 flex flex-col">
          <TabsList>
            <TabsTrigger value="voltage">Voltage</TabsTrigger>
            <TabsTrigger value="soc">SOC</TabsTrigger>
            <TabsTrigger value="current">Current</TabsTrigger>
          </TabsList>
          <div className="flex-1 min-h-[180px] mt-3">
            <TabsContent value="voltage" className="h-full">
              <Line data={voltageData} options={baseOptions} />
            </TabsContent>
            <TabsContent value="soc" className="h-full">
              <Line data={socData} options={{ ...baseOptions, scales: { ...baseOptions.scales, y: { ...baseOptions.scales!.y, min: 0, max: 100 } } }} />
            </TabsContent>
            <TabsContent value="current" className="h-full">
              <Line data={currentData} options={baseOptions} />
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}
