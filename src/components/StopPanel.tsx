import type { Step } from "../types";

interface StopPanelProps {
  /** The step being processed (null while idle). */
  step: Step | null;
  position: number;
  maxNewTokens: number;
  contextLength: number;
  done: boolean;
  endedNaturally: boolean;
  /** Highlight while the loop is at the stop-test stage. */
  active: boolean;
}

function Check({ label, value, hot }: { label: string; value: string; hot?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700">
      <span className="text-xs text-slate-500 dark:text-slate-400">{label}</span>
      <span
        className={`font-mono text-xs tabular-nums ${
          hot ? "font-semibold text-rose-600 dark:text-rose-300" : "text-slate-600 dark:text-slate-300"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

/** The loop's exit test: stop on an end token or at the length cap. */
export default function StopPanel({
  step,
  position,
  maxNewTokens,
  contextLength,
  done,
  endedNaturally,
  active,
}: StopPanelProps) {
  const endTokenNext = !!step?.isEnd;
  const atCap = position >= maxNewTokens;

  const verdict = done
    ? endedNaturally
      ? "STOP — hit end token"
      : "STOP — reached max length"
    : endTokenNext
      ? "STOP — end token"
      : "CONTINUE";
  const willStop = done || endTokenNext;

  return (
    <div
      data-fly="stop"
      className={`flex flex-col gap-2 rounded-lg transition-shadow ${
        active ? "ring-2 ring-indigo-400/60" : ""
      }`}
    >
      <div
        className={`rounded-lg px-3 py-2 text-center text-sm font-semibold ${
          willStop
            ? "bg-rose-500/10 text-rose-600 dark:text-rose-300"
            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
        }`}
      >
        {willStop ? "⏹ " : "↻ "}
        {verdict}
      </div>
      <Check
        label="End token reached?"
        value={done && endedNaturally ? "yes" : endTokenNext ? "yes" : "no"}
        hot={willStop}
      />
      <Check label="Generated / max" value={`${position} / ${maxNewTokens}`} hot={atCap} />
      <Check label="Context length" value={`${contextLength}`} />
    </div>
  );
}
