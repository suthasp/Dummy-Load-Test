import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, ClipboardCheck, ShieldAlert, Loader2, CheckCircle2 } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { SOP_STEPS } from "@/lib/sopSteps";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SopWizard() {
  const [collapsed, setCollapsed] = useState(false);
  const wizardActive = useSimulationStore((s) => s.wizardActive);
  const wizardStepId = useSimulationStore((s) => s.wizardStepId);
  const phase = useSimulationStore((s) => s.phase);
  const confirmWizardStep = useSimulationStore((s) => s.confirmWizardStep);

  if (!wizardActive) return null;

  const step = SOP_STEPS.find((s) => s.id === wizardStepId)!;
  const isMonitoring = step.monitoring ?? false;
  const waitingOnCutoff = step.id === 10 && phase !== "cutoff";
  const canConfirm = !isMonitoring || (step.id === 10 && phase === "cutoff");

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30">
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="border-t border-slate-800 bg-panel/95 backdrop-blur-md px-6 py-4">
              <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-2 mb-3">
                  {SOP_STEPS.map((s) => (
                    <div
                      key={s.id}
                      className={cn(
                        "h-1.5 flex-1 rounded-full transition-colors",
                        s.id < wizardStepId
                          ? "bg-scada-green-500"
                          : s.id === wizardStepId
                            ? "bg-scada-blue-500"
                            : "bg-slate-800",
                      )}
                      title={`${s.id}. ${s.title}`}
                    />
                  ))}
                </div>

                <div className="flex items-start justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      SOP STEP {step.id} OF {SOP_STEPS.length}
                      {isMonitoring && (
                        <span className="flex items-center gap-1 text-scada-blue-400">
                          <Loader2 className="h-3 w-3 animate-spin" /> Monitoring
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-slate-100">{step.title}</h3>
                    <p className="text-sm text-slate-400 mt-1">{step.instruction}</p>
                    <div className="mt-2 flex items-start gap-1.5 text-xs text-scada-yellow-400/90">
                      <ShieldAlert className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                      <span>{step.safetyNote}</span>
                    </div>
                    {waitingOnCutoff && (
                      <p className="text-xs text-slate-500 mt-2 italic">
                        Waiting for battery voltage to reach cutoff ({useSimulationStore.getState().settings.cutoffVoltage}V)…
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <Button onClick={confirmWizardStep} disabled={!canConfirm} variant={canConfirm ? "default" : "subtle"}>
                      <CheckCircle2 className="h-4 w-4" /> {step.confirmLabel}
                    </Button>
                    <button
                      onClick={() => setCollapsed(true)}
                      className="text-[11px] text-slate-500 hover:text-slate-300 flex items-center gap-1"
                    >
                      Collapse <ChevronDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          className="w-full border-t border-slate-800 bg-panel/95 backdrop-blur-md px-6 py-2 flex items-center justify-center gap-2 text-xs text-slate-400 hover:text-slate-200"
        >
          <ChevronUp className="h-3.5 w-3.5" /> SOP Step {step.id}/{SOP_STEPS.length}: {step.title}
        </button>
      )}
    </div>
  );
}
