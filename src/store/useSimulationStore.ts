import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AlarmLevel,
  AlarmState,
  EventLogEntry,
  HistorySample,
  SimulationSettings,
  TestPhase,
  TestReport,
} from "@/types";
import { computeDischargeState, computeRechargeState, estimateRemainingSeconds } from "@/lib/simulationEngine";
import { SOP_STEPS } from "@/lib/sopSteps";

export const DEFAULT_SETTINGS: SimulationSettings = {
  batteryCapacityAh: 3000,
  numStrings: 2,
  cellsPerString: 24,
  voltsPerCell: 2,
  dummyLoadCurrentA: 300,
  rectifierVoltage: 53.5,
  warningVoltage: 48,
  criticalVoltage: 46,
  cutoffVoltage: 42,
  simulationSpeed: 1,
  ambientTempC: 25,
};

const MAX_HISTORY_POINTS = 1200;
const CHECKPOINT_INTERVAL_SECONDS = 1800; // 30 simulated minutes

let idCounter = 0;
const nextId = () => `${Date.now()}-${idCounter++}`;

interface SimulationState {
  settings: SimulationSettings;
  operator: string;
  soundAlarmEnabled: boolean;

  phase: TestPhase;
  isPaused: boolean;
  wizardActive: boolean;
  wizardStepId: number;
  canConfirmStep: boolean;

  rectifierOn: boolean;
  dummyLoadOn: boolean;

  warningAlarmed: boolean;
  criticalAlarmed: boolean;

  batteryVoltage: number;
  stringAVoltage: number;
  stringBVoltage: number;
  currentTotal: number;
  stringACurrent: number;
  stringBCurrent: number;
  soc: number;
  usedAh: number;
  remainingAh: number;
  temperature: number;

  initialVoltageRecorded: number | null;
  minVoltageRecorded: number;

  dischargeElapsedSeconds: number;
  rechargeElapsedSeconds: number;
  totalElapsedSeconds: number;
  testStartWallClock: number | null;
  lastCheckpointSeconds: number;

  history: HistorySample[];
  eventLog: EventLogEntry[];
  alarms: AlarmState[];

  report: TestReport | null;

  // actions
  updateSettings: (partial: Partial<SimulationSettings>) => void;
  setOperator: (name: string) => void;
  toggleSound: () => void;

  startTest: () => void;
  pauseTest: () => void;
  resumeTest: () => void;
  resetTest: () => void;
  emergencyStop: () => void;

  setRectifierOn: (on: boolean) => void;
  setDummyLoadOn: (on: boolean) => void;
  setSimSpeed: (speed: SimulationSettings["simulationSpeed"]) => void;

  confirmWizardStep: () => void;

  tick: (realDeltaSeconds: number) => void;

  addEvent: (message: string, level?: AlarmLevel) => void;
  raiseAlarm: (level: AlarmLevel, message: string) => void;
  acknowledgeAlarm: (id: string) => void;
}

function freshLiveState() {
  return {
    phase: "idle" as TestPhase,
    isPaused: false,
    wizardActive: false,
    wizardStepId: 1,
    canConfirmStep: true,

    rectifierOn: true,
    dummyLoadOn: false,

    warningAlarmed: false,
    criticalAlarmed: false,

    batteryVoltage: 53.5,
    stringAVoltage: 53.5,
    stringBVoltage: 53.5,
    currentTotal: 0,
    stringACurrent: 0,
    stringBCurrent: 0,
    soc: 100,
    usedAh: 0,
    remainingAh: 3000,
    temperature: 25,

    initialVoltageRecorded: null,
    minVoltageRecorded: 53.5,

    dischargeElapsedSeconds: 0,
    rechargeElapsedSeconds: 0,
    totalElapsedSeconds: 0,
    testStartWallClock: null,
    lastCheckpointSeconds: 0,

    history: [] as HistorySample[],
    eventLog: [] as EventLogEntry[],
    alarms: [] as AlarmState[],

    report: null as TestReport | null,
  };
}

export const useSimulationStore = create<SimulationState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      operator: "Operator-1",
      soundAlarmEnabled: true,
      ...freshLiveState(),

      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),

      setOperator: (name) => set({ operator: name }),
      toggleSound: () => set((s) => ({ soundAlarmEnabled: !s.soundAlarmEnabled })),

      startTest: () => {
        const s = get();
        set({
          ...freshLiveState(),
          phase: "pretest",
          wizardActive: true,
          wizardStepId: 1,
          testStartWallClock: Date.now(),
          remainingAh: s.settings.batteryCapacityAh,
          batteryVoltage: s.settings.rectifierVoltage,
          stringAVoltage: s.settings.rectifierVoltage,
          stringBVoltage: s.settings.rectifierVoltage,
          minVoltageRecorded: s.settings.rectifierVoltage,
          temperature: s.settings.ambientTempC,
        });
        get().addEvent("Test Started", "info");
      },

      pauseTest: () => {
        if (get().phase === "idle" || get().phase === "completed") return;
        set({ isPaused: true });
        get().addEvent("Test Paused", "info");
      },

      resumeTest: () => {
        if (get().phase === "idle" || get().phase === "completed") return;
        set({ isPaused: false });
        get().addEvent("Test Resumed", "info");
      },

      resetTest: () => {
        set({ ...freshLiveState() });
      },

      emergencyStop: () => {
        set({
          phase: "emergency_stopped",
          isPaused: true,
          dummyLoadOn: false,
          wizardActive: false,
        });
        get().addEvent("EMERGENCY STOP ACTIVATED", "critical");
        get().raiseAlarm("critical", "Emergency stop activated by operator");
      },

      setRectifierOn: (on) => {
        set({ rectifierOn: on });
        get().addEvent(`Rectifier ${on ? "ON" : "OFF"}`, "info");
      },

      setDummyLoadOn: (on) => {
        const s = get();
        set({ dummyLoadOn: on });
        get().addEvent(`Dummy Load ${on ? "ON" : "OFF"}`, "info");
        if (on && !s.rectifierOn && s.phase !== "discharging" && s.phase !== "cutoff") {
          set({ phase: "discharging" });
        }
      },

      setSimSpeed: (speed) => set((s) => ({ settings: { ...s.settings, simulationSpeed: speed } })),

      confirmWizardStep: () => {
        const s = get();
        const step = s.wizardStepId;

        switch (step) {
          case 1:
            get().addEvent("Battery strings A & B verified healthy", "info");
            break;
          case 2:
            get().addEvent(`Rectifier output verified at -${s.settings.rectifierVoltage.toFixed(1)}V`, "info");
            break;
          case 3:
            get().addEvent("Float current verified normal", "info");
            break;
          case 4:
            set({ initialVoltageRecorded: s.batteryVoltage });
            get().addEvent(`Initial battery voltage recorded: ${s.batteryVoltage.toFixed(2)}V`, "info");
            break;
          case 5:
            get().setRectifierOn(false);
            break;
          case 6:
            get().addEvent("DC bus confirmed supplied by battery strings", "info");
            break;
          case 7:
            get().setDummyLoadOn(true);
            set({ phase: "discharging" });
            get().addEvent(`Discharge started at ${s.settings.dummyLoadCurrentA}A`, "info");
            break;
          case 8:
            // monitoring — only advances automatically when the warning threshold trips in tick()
            return;
          case 9:
            // monitoring — only advances automatically when cutoff is reached in tick()
            return;
          case 10:
            // only proceed once the discharge has actually been stopped at cutoff
            if (s.phase !== "cutoff") return;
            break;
          case 11:
            get().setDummyLoadOn(false);
            break;
          case 12:
            get().setRectifierOn(true);
            set({ phase: "recharging" });
            break;
          case 13:
            get().addEvent("Charging current verified within normal limits", "info");
            break;
          case 14: {
            const start = s.testStartWallClock ?? Date.now();
            const end = Date.now();
            const avgCurrent = s.dischargeElapsedSeconds > 0
              ? s.usedAh / (s.dischargeElapsedSeconds / 3600)
              : 0;
            const result: TestReport = {
              date: new Date(start).toLocaleDateString(),
              operator: s.operator,
              startTime: new Date(start).toLocaleTimeString(),
              endTime: new Date(end).toLocaleTimeString(),
              durationSeconds: s.totalElapsedSeconds,
              averageCurrent: avgCurrent,
              capacityUsedAh: s.usedAh,
              finalVoltage: s.batteryVoltage,
              minVoltage: s.minVoltageRecorded,
              result: s.minVoltageRecorded >= s.settings.cutoffVoltage - 1 ? "PASS" : "FAIL",
              settings: s.settings,
            };
            set({ report: result, phase: "completed", wizardActive: false });
            get().addEvent("Test Completed — Report Generated", "info");
            return;
          }
        }

        if (step < 14) {
          set({ wizardStepId: step + 1 });
        }
      },

      tick: (realDeltaSeconds) => {
        const s = get();
        if (s.isPaused) return;
        if (s.phase !== "discharging" && s.phase !== "recharging") return;

        const simDelta = realDeltaSeconds * s.settings.simulationSpeed;
        const totalElapsedSeconds = s.totalElapsedSeconds + simDelta;

        if (s.phase === "discharging") {
          const dischargeElapsedSeconds = s.dischargeElapsedSeconds + simDelta;
          const result = computeDischargeState(s.settings, dischargeElapsedSeconds, s.dummyLoadOn);
          const stringCurrent = s.dummyLoadOn ? s.settings.dummyLoadCurrentA / s.settings.numStrings : 0;
          const minVoltageRecorded = Math.min(s.minVoltageRecorded, result.voltage);

          const next: Partial<SimulationState> = {
            dischargeElapsedSeconds,
            totalElapsedSeconds,
            batteryVoltage: result.voltage,
            stringAVoltage: result.voltage,
            stringBVoltage: result.voltage,
            soc: result.soc,
            usedAh: result.usedAh,
            remainingAh: result.remainingAh,
            temperature: result.temperature,
            currentTotal: s.dummyLoadOn ? s.settings.dummyLoadCurrentA : 0,
            stringACurrent: stringCurrent,
            stringBCurrent: stringCurrent,
            minVoltageRecorded,
          };

          set(next);

          // 30-minute checkpoint logging
          if (dischargeElapsedSeconds - s.lastCheckpointSeconds >= CHECKPOINT_INTERVAL_SECONDS) {
            set({ lastCheckpointSeconds: dischargeElapsedSeconds });
            get().addEvent(
              `Checkpoint — Voltage ${result.voltage.toFixed(2)}V, SOC ${result.soc.toFixed(0)}%`,
              "info",
            );
          }

          // alarm thresholds & wizard auto-advance (each alarm fires exactly once per discharge via one-shot flags)
          if (result.voltage <= s.settings.cutoffVoltage) {
            set({ phase: "cutoff", wizardStepId: 10, canConfirmStep: true });
            get().addEvent("Critical Voltage — Cutoff reached, discharge stopped automatically", "critical");
            get().raiseAlarm("critical", `Cutoff voltage reached (${result.voltage.toFixed(2)}V) — test stopped`);
          } else if (result.voltage <= s.settings.criticalVoltage) {
            if (s.wizardStepId < 10) set({ wizardStepId: 10 });
            if (!s.criticalAlarmed) {
              set({ criticalAlarmed: true });
              get().addEvent("Critical Voltage", "critical");
              get().raiseAlarm("critical", `Battery voltage critical: ${result.voltage.toFixed(2)}V`);
            }
          } else if (result.voltage <= s.settings.warningVoltage) {
            if (s.wizardStepId < 9) set({ wizardStepId: 9 });
            if (!s.warningAlarmed) {
              set({ warningAlarmed: true });
              get().addEvent("Warning Voltage", "warning");
              get().raiseAlarm("warning", `Battery voltage low: ${result.voltage.toFixed(2)}V`);
            }
          }

          pushHistorySample(get, set);
        } else if (s.phase === "recharging") {
          const rechargeElapsedSeconds = s.rechargeElapsedSeconds + simDelta;
          const result = computeRechargeState(s.settings, s.soc, rechargeElapsedSeconds);
          const stringCurrent = result.chargeCurrent / s.settings.numStrings;

          set({
            rechargeElapsedSeconds,
            totalElapsedSeconds,
            batteryVoltage: result.voltage,
            stringAVoltage: result.voltage,
            stringBVoltage: result.voltage,
            soc: result.soc,
            currentTotal: result.chargeCurrent,
            stringACurrent: stringCurrent,
            stringBCurrent: stringCurrent,
          });

          pushHistorySample(get, set);

          if (result.soc >= 99.9) {
            get().addEvent("Battery fully recharged — charging current normalized", "info");
          }
        }
      },

      addEvent: (message, level = "info") => {
        const s = get();
        const entry: EventLogEntry = {
          id: nextId(),
          simTime: s.totalElapsedSeconds,
          timestamp: Date.now(),
          message,
          level,
        };
        set({ eventLog: [...s.eventLog, entry] });
      },

      raiseAlarm: (level, message) => {
        const s = get();
        const alarm: AlarmState = {
          id: nextId(),
          level,
          message,
          timestamp: Date.now(),
          acknowledged: false,
        };
        set({ alarms: [...s.alarms, alarm] });
      },

      acknowledgeAlarm: (id) => {
        set((s) => ({
          alarms: s.alarms.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)),
        }));
      },
    }),
    {
      name: "battery-discharge-sim-settings",
      partialize: (s) => ({ settings: s.settings, operator: s.operator, soundAlarmEnabled: s.soundAlarmEnabled }),
    },
  ),
);

function pushHistorySample(
  get: () => SimulationState,
  set: (partial: Partial<SimulationState>) => void,
) {
  const s = get();
  const sample: HistorySample = {
    simTime: s.totalElapsedSeconds,
    voltage: s.batteryVoltage,
    soc: s.soc,
    currentTotal: s.currentTotal,
    stringACurrent: s.stringACurrent,
    stringBCurrent: s.stringBCurrent,
    temperature: s.temperature,
  };
  const history = [...s.history, sample];
  if (history.length > MAX_HISTORY_POINTS) history.shift();
  set({ history });
}

if (import.meta.env.DEV) {
  // Exposes the store for manual QA in the browser console during development only.
  (window as unknown as { __simStore?: typeof useSimulationStore }).__simStore = useSimulationStore;
}

export function getRemainingTimeSeconds(): number {
  const s = useSimulationStore.getState();
  if (s.phase !== "discharging") return 0;
  return estimateRemainingSeconds(s.settings, s.soc);
}

export { SOP_STEPS };
