import type { Step } from "../types";

interface ResponsePanelProps {
  committed: Step[];
  done: boolean;
}

/**
 * The growing response. Each committed (non-end) token is its own span so the
 * newest one pops in as it's appended. A caret blinks until generation stops.
 */
export default function ResponsePanel({ committed, done }: ResponsePanelProps) {
  const tokens = committed.filter((s) => !s.isEnd);

  return (
    <div className="scroll-thin h-44 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50/80 p-3 font-mono text-[15px] leading-relaxed text-slate-800 sm:h-52 dark:bg-slate-900/50 dark:text-slate-100">
      {tokens.length === 0 ? (
        <span className="text-slate-400 dark:text-slate-500">
          Press{" "}
          <kbd className="rounded border border-slate-300 px-1 text-xs dark:border-slate-600">
            Step
          </kbd>{" "}
          or{" "}
          <kbd className="rounded border border-slate-300 px-1 text-xs dark:border-slate-600">
            Play
          </kbd>{" "}
          to generate…
        </span>
      ) : (
        tokens.map((s, i) => (
          <span key={i} className="tok-pop">
            {s.selected}
          </span>
        ))
      )}
      {!done && tokens.length > 0 && <span className="caret" aria-hidden />}
    </div>
  );
}
