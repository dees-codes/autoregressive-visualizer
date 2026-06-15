import type { PromptSnapshot } from "../types";

interface PresetPickerProps {
  snapshots: PromptSnapshot[];
  activeId: string;
  onSelect: (id: string) => void;
}

/** Choose which preset prompt to generate. This is the user's main control. */
export default function PresetPicker({ snapshots, activeId, onSelect }: PresetPickerProps) {
  return (
    <div className="mb-4">
      <div className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-pink-600 dark:text-pink-400">
        Choose a prompt
      </div>
      <div className="flex flex-wrap gap-2">
        {snapshots.map((s) => {
          const active = s.id === activeId;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              aria-pressed={active}
              className={`rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                active
                  ? "border-indigo-400 bg-indigo-500/10 text-indigo-700 ring-1 ring-indigo-400/50 dark:text-indigo-200"
                  : "border-slate-300 bg-white/60 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-700/60"
              }`}
            >
              {s.prompt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
