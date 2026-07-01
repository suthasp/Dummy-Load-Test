import { FileDown, FileSpreadsheet, FileText, CheckCircle2, XCircle } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { exportReportCSV, exportReportPDF, exportReportXLSX } from "@/lib/export";
import { formatDuration } from "@/lib/format";

export function ReportDialog() {
  const report = useSimulationStore((s) => s.report);
  const phase = useSimulationStore((s) => s.phase);
  const resetTest = useSimulationStore((s) => s.resetTest);

  const open = phase === "completed" && report !== null;
  if (!report) return null;

  const rows: Array<[string, string]> = [
    ["Date", report.date],
    ["Operator", report.operator],
    ["Start Time", report.startTime],
    ["End Time", report.endTime],
    ["Duration", formatDuration(report.durationSeconds)],
    ["Average Current", `${report.averageCurrent.toFixed(1)} A`],
    ["Capacity Used", `${report.capacityUsedAh.toFixed(1)} Ah`],
    ["Final Voltage", `${report.finalVoltage.toFixed(2)} V`],
    ["Minimum Voltage", `${report.minVoltage.toFixed(2)} V`],
  ];

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-lg" hideClose>
        <DialogHeader>
          <DialogTitle>Battery Discharge Test Report</DialogTitle>
          <DialogDescription>Generated automatically on test completion.</DialogDescription>
        </DialogHeader>
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-center">
            <Badge variant={report.result === "PASS" ? "success" : "destructive"} className="text-sm px-4 py-1.5">
              {report.result === "PASS" ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              {report.result}
            </Badge>
          </div>
          <Separator />
          <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-slate-500 light:text-slate-600">{k}</dt>
                <dd className="text-slate-200 light:text-slate-900 text-right font-medium tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <Separator />
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" size="sm" onClick={() => exportReportPDF(report)}>
              <FileText className="h-4 w-4" /> PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportReportCSV(report)}>
              <FileDown className="h-4 w-4" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportReportXLSX(report)}>
              <FileSpreadsheet className="h-4 w-4" /> Excel
            </Button>
          </div>
          <Button variant="subtle" className="w-full" onClick={resetTest}>
            Close & Reset for Next Test
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
