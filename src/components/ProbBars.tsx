import { weightColor } from "../lib/color";
import { displayToken, pct } from "../lib/format";
import type { TopKEntry } from "../types";

interface ProbBarsProps {
  entries: TopKEntry[];
  highlightTokenId: number;
  dark: boolean;
}

/**
 * Ranked horizontal probability bars — the heart of the visualization.
 * Bars are scaled to the largest probability shown; the greedily selected token
 * (the top one) is highlighted.
 */
export default function ProbBars({ entries, highlightTokenId, dark }: ProbBarsProps) {
  const maxProb = Math.max(1e-9, ...entries.map((e) => e.prob));

  return (
    <ol className="flex flex-col gap-1">
      {entries.map((e, i) => {
        const isPick = e.tokenId === highlightTokenId;
        const w = (e.prob / maxProb) * 100;
        return (
          <li
            key={e.tokenId}
            className={`flex items-center gap-2 rounded-md px-1.5 py-1 ${
              isPick ? "bg-indigo-500/10 ring-1 ring-indigo-400/60" : ""
            }`}
          >
            <span className="w-4 shrink-0 text-right font-mono text-[11px] tabular-nums text-slate-400">
              {i + 1}
            </span>
            {/* Fixed-width column so every bar starts at the same x → lengths are comparable. */}
            <span className="flex w-28 shrink-0 justify-start">
              <span
                data-fly={isPick ? "bar" : undefined}
                className={`max-w-full truncate rounded px-1.5 py-0.5 font-mono text-sm ${
                  isPick
                    ? "bg-indigo-500 text-white"
                    : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                }`}
                title={JSON.stringify(e.token)}
              >
                {displayToken(e.token)}
              </span>
            </span>
            <span className="relative h-5 flex-1 overflow-hidden rounded bg-slate-200/60 dark:bg-slate-800/60">
              <span
                className="absolute inset-y-0 left-0 rounded transition-all duration-200"
                style={{
                  width: `${w}%`,
                  background: isPick
                    ? "var(--color-accent)"
                    : weightColor(0.4 + 0.5 * (e.prob / maxProb), dark),
                }}
              />
            </span>
            <span className="w-16 shrink-0 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
              {pct(e.prob)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
