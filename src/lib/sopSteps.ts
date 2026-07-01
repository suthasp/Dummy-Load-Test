export interface SopStepDef {
  id: number;
  title: string;
  instruction: string;
  safetyNote: string;
  confirmLabel: string;
  /** true while this step is a passive "monitoring" step that auto-advances on a condition */
  monitoring?: boolean;
}

export const SOP_STEPS: SopStepDef[] = [
  {
    id: 1,
    title: "Verify Battery Strings Healthy",
    instruction:
      "Inspect Battery String A and Battery String B. Confirm no ground faults, no blown fuses, and all cell links are intact.",
    safetyNote: "Do not proceed if any string shows a fault indication. Resolve faults before continuing.",
    confirmLabel: "Strings Verified Healthy",
  },
  {
    id: 2,
    title: "Verify Rectifier Output",
    instruction: "Confirm rectifier output reads -53.5 VDC on the DC bus before proceeding.",
    safetyNote: "An out-of-tolerance rectifier voltage indicates a charger fault — do not begin the test.",
    confirmLabel: "Rectifier Voltage Verified",
  },
  {
    id: 3,
    title: "Verify Float Current",
    instruction: "Confirm both battery strings are in float and drawing normal float (trickle) current, not discharging.",
    safetyNote: "Abnormal float current may indicate a weak string. Investigate before discharge testing.",
    confirmLabel: "Float Current Verified",
  },
  {
    id: 4,
    title: "Record Initial Battery Voltage",
    instruction: "Record the baseline battery voltage prior to discharge. This value will be used in the final report.",
    safetyNote: "Ensure the reading is stable (not fluctuating) before recording.",
    confirmLabel: "Record Initial Voltage",
  },
  {
    id: 5,
    title: "Turn OFF Rectifier",
    instruction: "Switch the rectifier OFF. The battery strings will now be the sole source of DC bus power.",
    safetyNote: "Confirm dummy load is OFF before removing the rectifier to avoid an uncontrolled voltage dip.",
    confirmLabel: "Turn Rectifier OFF",
  },
  {
    id: 6,
    title: "Confirm Battery Supplies DC Bus",
    instruction: "Verify the DC bus voltage is now being held by the battery strings alone, with the rectifier de-energized.",
    safetyNote: "If bus voltage collapses, abort and re-energize the rectifier immediately.",
    confirmLabel: "DC Bus Confirmed on Battery",
  },
  {
    id: 7,
    title: "Turn ON Dummy Load (300A)",
    instruction: "Energize the dummy load bank to draw the full 300A test current from the battery strings.",
    safetyNote: "Confirm load bank ventilation/cooling is active before energizing — 300A generates significant heat.",
    confirmLabel: "Energize Dummy Load",
  },
  {
    id: 8,
    title: "Monitor Voltage (Every 30 Minutes)",
    instruction:
      "The discharge is in progress. Battery voltage, current, and SOC are logged automatically every simulated 30 minutes.",
    safetyNote: "Continuously observe string current sharing and temperature for anomalies.",
    confirmLabel: "Continue Monitoring",
    monitoring: true,
  },
  {
    id: 9,
    title: "Voltage Warning Threshold",
    instruction: "A warning is automatically raised when battery voltage drops below the configured warning threshold.",
    safetyNote: "Increase monitoring frequency once the warning threshold is reached.",
    confirmLabel: "Acknowledge & Continue Monitoring",
    monitoring: true,
  },
  {
    id: 10,
    title: "Automatic Stop at Cutoff Voltage",
    instruction: "The discharge will stop automatically when the battery reaches the configured cutoff voltage.",
    safetyNote: "Do not allow the battery to discharge below cutoff voltage — this risks permanent cell damage.",
    confirmLabel: "Proceed to Load Disconnect",
    monitoring: true,
  },
  {
    id: 11,
    title: "Disconnect Dummy Load",
    instruction: "De-energize the dummy load bank now that cutoff voltage has been reached.",
    safetyNote: "Verify current has dropped to zero before physically disconnecting any load cabling.",
    confirmLabel: "Disconnect Dummy Load",
  },
  {
    id: 12,
    title: "Turn ON Rectifier",
    instruction: "Re-energize the rectifier to begin recharging the battery strings.",
    safetyNote: "Confirm rectifier output ramps smoothly back to -53.5 VDC without overshoot.",
    confirmLabel: "Turn Rectifier ON",
  },
  {
    id: 13,
    title: "Verify Charging Current",
    instruction: "Confirm charge current is within normal bulk-charge limits and tapering as the battery recovers.",
    safetyNote: "Excessive charge current may indicate a cell fault — monitor closely during recovery.",
    confirmLabel: "Charging Current Verified",
  },
  {
    id: 14,
    title: "Generate Test Report",
    instruction: "Generate the final Battery Discharge Test Report with PASS/FAIL determination for sign-off.",
    safetyNote: "Archive the report per site procedure before closing out the work order.",
    confirmLabel: "Generate Report",
  },
];
