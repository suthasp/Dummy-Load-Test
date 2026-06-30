import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Settings as SettingsIcon } from "lucide-react";
import { useSimulationStore, DEFAULT_SETTINGS } from "@/store/useSimulationStore";
import type { SimulationSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

type FormValues = SimulationSettings & { operator: string };

const FIELDS: Array<{ key: keyof SimulationSettings; label: string; step?: string; suffix?: string }> = [
  { key: "batteryCapacityAh", label: "Battery Capacity", suffix: "Ah" },
  { key: "numStrings", label: "Number of Strings" },
  { key: "cellsPerString", label: "Cells per String" },
  { key: "voltsPerCell", label: "Volts per Cell", step: "0.1", suffix: "V" },
  { key: "dummyLoadCurrentA", label: "Dummy Load Current", suffix: "A" },
  { key: "rectifierVoltage", label: "Rectifier Voltage", step: "0.1", suffix: "V" },
  { key: "warningVoltage", label: "Warning Voltage", step: "0.1", suffix: "V" },
  { key: "criticalVoltage", label: "Critical Voltage", step: "0.1", suffix: "V" },
  { key: "cutoffVoltage", label: "Cutoff Voltage", step: "0.1", suffix: "V" },
  { key: "ambientTempC", label: "Ambient Temperature", suffix: "°C" },
];

export function SettingsDialog() {
  const settings = useSimulationStore((s) => s.settings);
  const operator = useSimulationStore((s) => s.operator);
  const updateSettings = useSimulationStore((s) => s.updateSettings);
  const setOperator = useSimulationStore((s) => s.setOperator);
  const phase = useSimulationStore((s) => s.phase);

  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: { ...settings, operator },
  });

  useEffect(() => {
    reset({ ...settings, operator });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, operator]);

  const locked = phase !== "idle";

  const onSubmit = (values: FormValues) => {
    const { operator: op, ...rest } = values;
    const numeric = Object.fromEntries(
      Object.entries(rest).map(([k, v]) => [k, k === "simulationSpeed" ? Number(v) : Number(v)]),
    ) as unknown as SimulationSettings;
    updateSettings(numeric);
    setOperator(op);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="navGhost" size="icon" title="Simulation Settings">
          <SettingsIcon className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Simulation Settings</DialogTitle>
          <DialogDescription>
            {locked
              ? "Settings are locked while a test is in progress. Reset the test to edit."
              : "Configure the battery, load, and alarm parameters used by the simulator."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4 max-h-[60vh] overflow-y-auto scrollbar-thin">
          <div>
            <Label htmlFor="operator">Operator Name</Label>
            <Input id="operator" className="mt-1" disabled={locked} {...register("operator")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {FIELDS.map((f) => (
              <div key={f.key}>
                <Label htmlFor={f.key}>
                  {f.label} {f.suffix && <span className="text-slate-600">({f.suffix})</span>}
                </Label>
                <Input
                  id={f.key}
                  type="number"
                  step={f.step ?? "1"}
                  className="mt-1"
                  disabled={locked}
                  {...register(f.key, { valueAsNumber: true })}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between pt-2">
            <Button
              type="button"
              variant="subtle"
              disabled={locked}
              onClick={() => reset({ ...DEFAULT_SETTINGS, operator })}
            >
              Restore Defaults
            </Button>
            <Button type="submit" disabled={locked}>
              Save Settings
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
