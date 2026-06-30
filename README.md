# Battery Discharge Test Simulator

A SCADA/HMI-style training simulator for performing a **Battery Discharge Test** on a
telecom / data center -53.5VDC rectifier system. Built for operator training — no backend,
no real hardware, runs entirely in the browser.

## System Modeled

| Parameter | Value |
|---|---|
| Rectifier Output | -53.5 VDC |
| Battery Strings | 2 (String A, String B) |
| Cells per String | 24 × 2V VRLA |
| Capacity per String | 1500 Ah (3000 Ah total) |
| Dummy Load | 300 A DC |
| Current Sharing | 150A / 150A per string |
| Expected Runtime | 10 hours at 300A |

Battery voltage follows a realistic non-linear VRLA discharge curve (monotonic cubic
interpolation through the spec's SOC→voltage table), not a linear ramp.

## Features

- **Single Line Diagram** — animated power-flow arrows between Rectifier, String A/B, DC
  Bus, and Dummy Load that reverse direction automatically when the rectifier is switched
  off and the battery starts feeding the bus.
- **Live Telemetry Panel** — rectifier/battery/string voltages, total & per-string current,
  capacity used/remaining, SOC, elapsed/remaining time, temperature.
- **Control Panel** — Start / Pause / Resume / Reset / Emergency Stop, manual Rectifier and
  Dummy Load toggles, and 1x/5x/10x/60x simulation speed.
- **Real-time Charts** — Voltage, SOC, and Current vs. time (Chart.js), updated every
  simulated second.
- **Event Log** — auto-generated, timestamped, color-coded by severity, exportable as CSV.
- **Alarms** — yellow warning (<48V) and red critical (<46V) toast notifications with an
  optional audible beep; automatic test stop at cutoff voltage (42V default).
- **14-Step SOP Wizard** — guides the operator through the full discharge test procedure
  from pre-test checks through report generation, each step requiring explicit
  confirmation and showing a safety note.
- **Editable Settings** — capacity, string/cell count, dummy load, warning/critical/cutoff
  voltages, simulation speed — persisted to `localStorage`.
- **Automatic Report** — PASS/FAIL determination with duration, average current, capacity
  used, final/minimum voltage; exportable as PDF, CSV, or Excel.
- **Dark/light theme, fullscreen toggle, keyboard shortcuts** (`Space` pause/resume, `S`
  start, `R` reset), alarm sound toggle.

## Tech Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn-style components (Radix UI
primitives) · Framer Motion · Chart.js · Zustand · React Hook Form · jsPDF / SheetJS for
export.

## Getting Started

```bash
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`).

```bash
npm run build    # production build (tsc + vite build) into dist/
npm run preview  # preview the production build locally
npm run lint      # oxlint
```

## Project Structure

```
src/
  components/
    diagram/    Single line diagram, flow-line/particle animation, status LEDs
    panels/     Live telemetry, control panel, event log, alarm banner, settings dialog
    charts/     Chart.js voltage/SOC/current trends
    wizard/     14-step SOP wizard, final report dialog
    layout/     Top navigation bar
    ui/         Reusable shadcn-style primitives (button, card, dialog, switch, ...)
  hooks/        Simulation clock, alarm watcher, theme, fullscreen, keyboard shortcuts
  lib/          Discharge curve model, simulation engine, formatting, export, SOP steps
  store/        Zustand store — single source of truth for test state
  types/        Shared domain types
```

## How the Simulation Works

1. **Pre-test (steps 1–6)** — operator verifies string health, rectifier output, float
   current, records the initial voltage, then switches the rectifier off.
2. **Discharge (steps 7–10)** — the dummy load energizes at 300A; the store's `tick()`
   loop coulomb-counts capacity used against the configured 3000Ah and maps the resulting
   state of charge to a voltage via the discharge curve. Warning/critical alarms fire once
   each as thresholds are crossed; the discharge stops automatically at cutoff voltage.
3. **Recovery (steps 11–13)** — dummy load is disconnected, the rectifier is re-energized,
   and a simple CC/CV-style taper model recharges the battery.
4. **Report (step 14)** — a PASS/FAIL report is generated from the recorded session data
   and can be exported as PDF, CSV, or Excel.

Simulation speed (1x–60x) scales how many simulated seconds elapse per real second, so a
full 10-hour discharge can be observed in minutes during training.
