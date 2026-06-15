type Stage = "input" | "probs" | "select" | "stop";

interface LoopDiagramProps {
  /** Which stage to emphasize right now. */
  active: Stage;
  /** Changes each step so the active stage re-pulses. */
  pulseKey: number;
}

const STAGES: { id: Stage; label: string }[] = [
  { id: "input", label: "Input tokens" },
  { id: "probs", label: "Compute probabilities" },
  { id: "select", label: "Select token" },
  { id: "stop", label: "Stop or continue?" },
];

/** The loop, made visible: input → probs → select → stop → back to input. */
export default function LoopDiagram({ active, pulseKey }: LoopDiagramProps) {
  return (
    <div className="flex h-full flex-col justify-center gap-1.5">
      {STAGES.map((s, i) => {
        const on = s.id === active;
        return (
          <div key={s.id} className="flex flex-col items-center">
            <div
              key={`${s.id}-${on ? pulseKey : "off"}`}
              className={`w-full rounded-lg border px-3 py-2 text-center text-xs font-medium transition-colors ${
                on
                  ? "border-indigo-400 bg-indigo-500/10 text-indigo-700 pulse-once dark:text-indigo-200"
                  : "border-slate-300 bg-white/50 text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400"
              }`}
            >
              {s.label}
            </div>
            {i < STAGES.length - 1 && (
              <span className="text-slate-400 dark:text-slate-500" aria-hidden>
                ↓
              </span>
            )}
          </div>
        );
      })}
      <div className="mt-1 text-center text-[11px] text-slate-400 dark:text-slate-500" aria-hidden>
        ↻ loops back to “Input tokens”
      </div>
    </div>
  );
}
