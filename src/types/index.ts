// Domain types for the Battery Discharge Test Simulator

export type TestPhase =
  | "idle"
  | "pretest"
  | "discharging"
  | "paused"
  | "warning"
  | "critical"
  | "cutoff"
  | "recharging"
  | "completed"
  | "emergency_stopped";

export type AlarmLevel = "info" | "warning" | "critical";

export interface AlarmState {
  id: string;
  level: AlarmLevel;
  message: string;
  timestamp: number;
  acknowledged: boolean;
}

export interface EventLogEntry {
  id: string;
  simTime: number; // seconds elapsed in simulated test time
  timestamp: number; // wall clock ms
  message: string;
  level: AlarmLevel;
}

export interface SimulationSettings {
  batteryCapacityAh: number; // total capacity, e.g. 3000
  numStrings: number; // e.g. 2
  cellsPerString: number; // e.g. 24
  voltsPerCell: number; // e.g. 2
  dummyLoadCurrentA: number; // e.g. 300
  rectifierVoltage: number; // e.g. 53.5 (magnitude)
  warningVoltage: number; // e.g. 48
  criticalVoltage: number; // e.g. 46
  cutoffVoltage: number; // e.g. 42
  simulationSpeed: 1 | 5 | 10 | 60;
  ambientTempC: number;
}

export interface HistorySample {
  simTime: number; // seconds
  voltage: number;
  soc: number;
  currentTotal: number;
  stringACurrent: number;
  stringBCurrent: number;
  temperature: number;
}

export interface TestReport {
  date: string;
  operator: string;
  startTime: string;
  endTime: string;
  durationSeconds: number;
  averageCurrent: number;
  capacityUsedAh: number;
  finalVoltage: number;
  minVoltage: number;
  result: "PASS" | "FAIL";
  settings: SimulationSettings;
}

export interface SopStep {
  id: number;
  title: string;
  instruction: string;
  safetyNote?: string;
  autoCheck?: (ctx: SopStepContext) => boolean;
  action?: (ctx: SopStepContext) => void;
}

export interface SopStepContext {
  rectifierOn: boolean;
  dummyLoadOn: boolean;
  batteryVoltage: number;
  rectifierVoltage: number;
  soc: number;
  phase: TestPhase;
}
