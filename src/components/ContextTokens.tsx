import { displayToken } from "../lib/format";
import type { Step } from "../types";

interface ContextTokensProps {
  promptTokens: string[];
  committed: Step[];
  /** Pulse the box when a token has just landed. */
  flash: boolean;
}

function isSpecial(tok: string): boolean {
  return tok.startsWith("<|") && tok.endsWith("|>");
}

function Chip({ tok, kind }: { tok: string; kind: "prompt" | "gen" | "end" }) {
  const cls =
    kind === "gen"
      ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-200"
      : kind === "end"
        ? "bg-rose-500/15 text-rose-600 dark:text-rose-300"
        : isSpecial(tok)
          ? "bg-slate-200/70 text-slate-400 dark:bg-slate-700/50 dark:text-slate-500"
          : "bg-slate-200/70 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300";
  return (
    <span
      className={`rounded px-1 py-0.5 font-mono text-[11px] leading-none ${cls}`}
      title={JSON.stringify(tok)}
    >
      {displayToken(tok)}
    </span>
  );
}

/** The current context window: prompt tokens + everything generated so far. */
export default function ContextTokens({ promptTokens, committed, flash }: ContextTokensProps) {
  const total = promptTokens.length + committed.length;
  return (
    <div>
      <div className="mb-2 text-xs text-slate-500 dark:text-slate-400">
        prompt {promptTokens.length} + generated {committed.length} ={" "}
        <span className="font-mono">{total}</span> tokens
      </div>
      <div
        data-fly="input"
        className={`scroll-thin flex max-h-56 flex-wrap content-start gap-1 overflow-auto rounded-lg transition-shadow ${
          flash ? "ring-2 ring-indigo-400/60" : ""
        }`}
      >
        {promptTokens.map((t, i) => (
          <Chip key={`p${i}`} tok={t} kind="prompt" />
        ))}
        {committed.map((s, i) => (
          <Chip key={`g${i}`} tok={s.selected} kind={s.isEnd ? "end" : "gen"} />
        ))}
      </div>
    </div>
  );
}
