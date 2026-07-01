export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((v) => String(v).padStart(2, "0")).join(":");
}

export function formatClockTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString(undefined, { hour12: false });
}

export function formatVoltage(v: number): string {
  return `${v.toFixed(2)} V`;
}

export function formatCurrent(a: number): string {
  return `${a.toFixed(1)} A`;
}

export function formatAh(ah: number): string {
  return `${ah.toFixed(1)} Ah`;
}

export function formatPercent(p: number): string {
  return `${p.toFixed(1)}%`;
}

export function formatTemp(t: number): string {
  return `${t.toFixed(1)} °C`;
}
