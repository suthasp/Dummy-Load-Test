import { voltageForSoc } from "./dischargeCurve";
import type { SimulationSettings } from "@/types";

export interface DischargeState {
  soc: number;
  voltage: number;
  usedAh: number;
  remainingAh: number;
  temperature: number;
}

/**
 * Computes battery state at a given elapsed discharge time using coulomb counting
 * against the configured capacity, then maps SOC -> voltage via the discharge curve.
 */
export function computeDischargeState(
  settings: SimulationSettings,
  elapsedSeconds: number,
  dummyLoadOn: boolean,
): DischargeState {
  const elapsedHours = elapsedSeconds / 3600;
  const usedAh = dummyLoadOn ? settings.dummyLoadCurrentA * elapsedHours : 0;
  const remainingAh = Math.max(0, settings.batteryCapacityAh - usedAh);
  const soc = (remainingAh / settings.batteryCapacityAh) * 100;
  const voltage = voltageForSoc(soc);

  // Mild thermal rise proportional to depth of discharge under load, settling near end.
  const dod = 100 - soc;
  const temperature = settings.ambientTempC + dod * 0.06 + (dummyLoadOn ? 1.2 : 0);

  return { soc, voltage, usedAh, remainingAh, temperature };
}

/**
 * Estimates remaining runtime in seconds at the present discharge rate (simple Peukert-free model).
 */
export function estimateRemainingSeconds(settings: SimulationSettings, soc: number): number {
  const remainingAh = (soc / 100) * settings.batteryCapacityAh;
  const cutoffSoc = socForVoltage(settings.cutoffVoltage);
  const cutoffAh = (cutoffSoc / 100) * settings.batteryCapacityAh;
  const usableAh = Math.max(0, remainingAh - cutoffAh);
  const hours = usableAh / settings.dummyLoadCurrentA;
  return Math.max(0, hours * 3600);
}

/** Inverse lookup: approximate SOC for a target voltage via binary search on the curve. */
export function socForVoltage(targetVoltage: number): number {
  let lo = 0;
  let hi = 100;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const v = voltageForSoc(mid);
    if (v < targetVoltage) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Models recharge after dummy load is removed and rectifier is back on: voltage recovers
 * toward float voltage and charge current tapers (CC/CV-ish) as SOC approaches 100%.
 */
export function computeRechargeState(
  settings: SimulationSettings,
  startSoc: number,
  elapsedSeconds: number,
): { soc: number; voltage: number; chargeCurrent: number } {
  const elapsedHours = elapsedSeconds / 3600;
  // Bulk charge ~0.1C taper as it approaches full.
  const chargeRateA = settings.batteryCapacityAh * 0.1;
  const remainingToFullAh = ((100 - startSoc) / 100) * settings.batteryCapacityAh;
  const chargedAh = Math.min(remainingToFullAh, chargeRateA * elapsedHours);
  const soc = Math.min(100, startSoc + (chargedAh / settings.batteryCapacityAh) * 100);
  const voltage = voltageForSoc(soc);
  const taper = 1 - soc / 100;
  const chargeCurrent = Math.max(5, chargeRateA * Math.max(0.05, taper));
  return { soc, voltage, chargeCurrent };
}
