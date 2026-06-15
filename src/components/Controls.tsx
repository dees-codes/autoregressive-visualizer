import Btn from "./Btn";

interface ControlsProps {
  isPlaying: boolean;
  done: boolean;
  stepDisabled: boolean;
  position: number;
  total: number;
  speedLabel: string;
  onStep: () => void;
  onTogglePlay: () => void;
  onFaster: () => void;
  onRestart: () => void;
}

export default function Controls({
  isPlaying,
  done,
  stepDisabled,
  position,
  total,
  speedLabel,
  onStep,
  onTogglePlay,
  onFaster,
  onRestart,
}: ControlsProps) {
  const progress = total > 0 ? (position / total) * 100 : 0;

  return (
    <div className="card my-4 flex flex-wrap items-center gap-3 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Btn onClick={onStep} disabled={stepDisabled}>
          Step ›
        </Btn>
        <Btn variant="solid" onClick={onTogglePlay}>
          {isPlaying ? "⏸ Pause" : done ? "↻ Replay" : "▶ Play"}
        </Btn>
        <Btn onClick={onFaster} title="Cycle playback speed">
          Faster · {speedLabel}
        </Btn>
        <Btn onClick={onRestart}>↺ Restart</Btn>
      </div>

      <div className="ml-auto flex min-w-[180px] flex-1 items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          token {position} / {total}
        </span>
      </div>
    </div>
  );
}
