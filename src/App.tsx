import { useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Panel from "./components/Panel";
import PresetPicker from "./components/PresetPicker";
import ResponsePanel from "./components/ResponsePanel";
import LoopDiagram from "./components/LoopDiagram";
import Controls from "./components/Controls";
import ContextTokens from "./components/ContextTokens";
import ProbBars from "./components/ProbBars";
import SelectionPanel from "./components/SelectionPanel";
import StopPanel from "./components/StopPanel";
import FlyingToken from "./components/FlyingToken";
import { useLoop, type Phase } from "./hooks/useLoop";
import { useTheme } from "./hooks/useTheme";
import type { SnapshotsFile } from "./types";

const DATA_URL = `${import.meta.env.BASE_URL}snapshots.json`;

const STAGE_BY_PHASE: Record<Phase, "input" | "probs" | "select" | "stop"> = {
  idle: "input",
  compute: "probs",
  select: "select",
  stop: "stop",
  append: "input",
};
const PHASE_ORDER: Record<Phase, number> = {
  idle: 0,
  compute: 1,
  select: 2,
  stop: 3,
  append: 4,
};

export default function App() {
  const [dark, toggleTheme] = useTheme();
  const [data, setData] = useState<SnapshotsFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    fetch(DATA_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<SnapshotsFile>;
      })
      .then((d) => {
        setData(d);
        setActiveId(d.snapshots[0]?.id ?? "");
      })
      .catch((e) => setError(String(e)));
  }, []);

  const snapshot = useMemo(
    () => data?.snapshots.find((s) => s.id === activeId) ?? null,
    [data, activeId],
  );

  const loop = useLoop(snapshot);
  const { phase, activeStep, committed, position, total, done, busy } = loop;
  const topRef = useRef<HTMLDivElement>(null);

  // Bring the Generation box to the top of the screen when generation begins
  // (first Step or Play), scrolling past the prompt picker.
  const scrollToGeneration = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const handleStep = () => {
    if (position === 0 && phase === "idle") scrollToGeneration();
    loop.step();
  };
  const handlePlay = () => {
    if (!loop.isPlaying) scrollToGeneration();
    loop.togglePlay();
  };

  // Keyboard shortcuts: Space = play/pause, → = step, R = restart.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === " ") {
        e.preventDefault();
        handlePlay();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleStep();
      } else if (e.key.toLowerCase() === "r") {
        loop.restart();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const model = data?.model ?? "…";
  const probsVisible = phase !== "idle";

  return (
    <div className="app-bg min-h-full">
      <FlyingToken
        phase={phase}
        token={activeStep?.selected ?? null}
        travelMs={loop.flightMs}
      />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Header model={model} dark={dark} onToggleTheme={toggleTheme} />

        {error && (
          <div className="card mb-4 p-4 text-sm text-rose-600 dark:text-rose-300">
            Couldn’t load snapshots: {error}
          </div>
        )}

        {data && snapshot ? (
          <>
            <PresetPicker
              snapshots={data.snapshots}
              activeId={activeId}
              onSelect={setActiveId}
            />

            {/* Top region — generation + the loop diagram. */}
            <div
              ref={topRef}
              className="scroll-mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_minmax(190px,210px)]"
            >
              <Panel title="Generation">
                <div className="flex flex-col gap-3">
                  <div>
                    <div className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      Prompt · user
                    </div>
                    <div className="rounded-lg bg-slate-100/80 px-3 py-2 text-[15px] text-slate-800 dark:bg-slate-800/60 dark:text-slate-100">
                      {snapshot.prompt}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      Response · assistant
                    </div>
                    <ResponsePanel committed={committed} done={done} />
                  </div>
                </div>
              </Panel>

              <Panel title="The loop">
                <LoopDiagram
                  active={STAGE_BY_PHASE[phase]}
                  pulseKey={position * 10 + PHASE_ORDER[phase]}
                />
              </Panel>
            </div>

            <Controls
              isPlaying={loop.isPlaying}
              done={done}
              stepDisabled={busy || done || loop.isPlaying}
              position={position}
              total={total}
              speedLabel={loop.speedLabel}
              onStep={handleStep}
              onTogglePlay={handlePlay}
              onFaster={loop.faster}
              onRestart={loop.restart}
            />

            {/* Bottom region — the four stages of one step. */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,2.2fr)_minmax(0,2.7fr)]">
              <Panel title="Input tokens" subtitle="The context window so far">
                <ContextTokens
                  promptTokens={snapshot.promptTokens}
                  committed={committed}
                  flash={phase === "append"}
                />
              </Panel>

              <Panel
                title="Compute probabilities"
                subtitle={`Top ${data.k} of the full vocabulary, this step`}
              >
                {probsVisible && activeStep ? (
                  <ProbBars
                    key={position}
                    entries={activeStep.topk}
                    highlightTokenId={activeStep.selectedTokenId}
                    dark={dark}
                  />
                ) : (
                  <p className="py-6 text-center text-sm text-slate-400">
                    {done
                      ? "Done — press Restart to replay."
                      : "Press Step or Play to compute the next-token distribution."}
                  </p>
                )}
              </Panel>

              <Panel title="Select token" subtitle="Greedy = argmax">
                <SelectionPanel step={activeStep} phase={phase} />
              </Panel>

              <Panel title="Stop or continue?" subtitle="The loop's exit test">
                <StopPanel
                  step={activeStep}
                  position={position}
                  maxNewTokens={snapshot.maxNewTokens}
                  contextLength={snapshot.promptTokens.length + position}
                  done={done}
                  endedNaturally={snapshot.endedNaturally}
                  active={phase === "stop"}
                />
              </Panel>
            </div>
          </>
        ) : (
          !error && (
            <div className="card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading snapshots…
            </div>
          )
        )}

        <Footer model={model} />
      </div>
    </div>
  );
}
