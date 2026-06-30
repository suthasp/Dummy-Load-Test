import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import type { EventLogEntry, TestReport } from "@/types";
import { formatClockTime, formatDuration } from "./format";

function downloadBlob(content: BlobPart, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportEventLogCSV(log: EventLogEntry[]) {
  const header = "Wall Clock,Sim Time,Level,Message\n";
  const rows = log
    .map((e) => `${formatClockTime(e.timestamp)},${formatDuration(e.simTime)},${e.level},"${e.message.replace(/"/g, '""')}"`)
    .join("\n");
  downloadBlob(header + rows, `event-log-${Date.now()}.csv`, "text/csv;charset=utf-8;");
}

export function exportReportCSV(report: TestReport) {
  const rows = [
    ["Date", report.date],
    ["Operator", report.operator],
    ["Start Time", report.startTime],
    ["End Time", report.endTime],
    ["Duration", formatDuration(report.durationSeconds)],
    ["Average Current (A)", report.averageCurrent.toFixed(1)],
    ["Capacity Used (Ah)", report.capacityUsedAh.toFixed(1)],
    ["Final Voltage (V)", report.finalVoltage.toFixed(2)],
    ["Minimum Voltage (V)", report.minVoltage.toFixed(2)],
    ["Result", report.result],
  ];
  const csv = rows.map(([k, v]) => `"${k}","${v}"`).join("\n");
  downloadBlob(csv, `discharge-test-report-${Date.now()}.csv`, "text/csv;charset=utf-8;");
}

export function exportReportXLSX(report: TestReport) {
  const data = [
    { Field: "Date", Value: report.date },
    { Field: "Operator", Value: report.operator },
    { Field: "Start Time", Value: report.startTime },
    { Field: "End Time", Value: report.endTime },
    { Field: "Duration", Value: formatDuration(report.durationSeconds) },
    { Field: "Average Current (A)", Value: report.averageCurrent.toFixed(1) },
    { Field: "Capacity Used (Ah)", Value: report.capacityUsedAh.toFixed(1) },
    { Field: "Final Voltage (V)", Value: report.finalVoltage.toFixed(2) },
    { Field: "Minimum Voltage (V)", Value: report.minVoltage.toFixed(2) },
    { Field: "Result", Value: report.result },
  ];
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Discharge Test Report");
  XLSX.writeFile(wb, `discharge-test-report-${Date.now()}.xlsx`);
}

export function exportReportPDF(report: TestReport) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("Battery Discharge Test Report", 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text("Telecom / Data Center Rectifier System", 14, 24);

  autoTable(doc, {
    startY: 32,
    head: [["Field", "Value"]],
    body: [
      ["Date", report.date],
      ["Operator", report.operator],
      ["Start Time", report.startTime],
      ["End Time", report.endTime],
      ["Duration", formatDuration(report.durationSeconds)],
      ["Average Current", `${report.averageCurrent.toFixed(1)} A`],
      ["Capacity Used", `${report.capacityUsedAh.toFixed(1)} Ah`],
      ["Final Voltage", `${report.finalVoltage.toFixed(2)} V`],
      ["Minimum Voltage", `${report.minVoltage.toFixed(2)} V`],
      ["Battery Capacity", `${report.settings.batteryCapacityAh} Ah`],
      ["Dummy Load Current", `${report.settings.dummyLoadCurrentA} A`],
      ["Cutoff Voltage", `${report.settings.cutoffVoltage} V`],
      ["Result", report.result],
    ],
    theme: "grid",
    headStyles: { fillColor: [33, 134, 235] },
    styles: { fontSize: 10 },
  });

  doc.save(`discharge-test-report-${Date.now()}.pdf`);
}
