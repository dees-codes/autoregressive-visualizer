import { displayToken, pct } from "../lib/format";
import type { Phase } from "../hooks/useLoop";
import type { Step } from "../types";

interface SelectionPanelProps {
  /** The step being processed (null while idle). */
  step: Step | null;
  phase: Phase;
}

/** The greedily selected token for the current step (or empty while idle). */
export default function SelectionPanel({ step, phase }: SelectionPanelProps) {
  const top = step?.topk[0];
  // Show the landed token once it has settled into this box; show the empty-state
  // text only before anything is selected. During the "select" flight the box is
  // left clear — the flying token overlay is sitting on it.
  const showToken = phase === "stop" || phase === "append";
  const showPlaceholder = phase === "idle" || phase === "compute";

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Greedy selection always takes the single highest-probability token — no
        sampling, so it's deterministic.
      </p>
      <div
        data-fly="select"
        className="flex min-h-[44px] min-w-0 items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 dark:border-slate-700"
      >
        {showToken && step && top ? (
          <>
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-400">
              #{top.tokenId}
            </span>
            <span className="max-w-[8rem] truncate rounded-md bg-indigo-500 px-2 py-1 font-mono text-sm text-white">
              {displayToken(step.selected)}
            </span>
            <span className="shrink-0 font-mono text-sm tabular-nums text-slate-600 dark:text-slate-300">
              {pct(top.prob)}
            </span>
          </>
        ) : showPlaceholder ? (
          <span className="text-sm text-slate-400">No token selected</span>
        ) : null}
      </div>
    </div>
  );
}
