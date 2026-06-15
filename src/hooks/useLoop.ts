import { useCallback, useEffect, useMemo, useState } from "react";
import type { PromptSnapshot, Step } from "../types";

/**
 * One step of generation walks through the four stages of the loop:
 *   compute  — the next-token probabilities appear
 *   select   — the greedy (top) token is picked and flies to the Select box
 *   stop     — the loop's exit test (end token? length cap?)
 *   append   — the token flies into the context and is committed to the response
 * Between steps we rest at `idle` (Compute/Select panels empty).
 *
 * Manual "Step" advances ONE stage per click (idle→compute→select→stop); once at
 * `stop`, the token automatically pauses, then lands in the context (append) and
 * the panels clear. "Play" auto-advances every stage.
 */
export type Phase = "idle" | "compute" | "select" | "stop" | "append";

/** Playback speeds — "Faster" cycles through these (animation time divisor). */
export const SPEEDS = [
  { label: "1×", mult: 1 },
  { label: "2×", mult: 1.7 },
  { label: "4×", mult: 3 },
] as const;

/** How long the flying token takes to travel between two stations. */
const FLIGHT_MS = 750;

const PHASE_MS: Record<Exclude<Phase, "idle">, number> = {
  compute: 900,
  select: 1050, // flight + a brief settle
  stop: 1650, // flight + a ~1s pause before appending
  append: 1050,
};
const IDLE_GAP_MS = 220;

const NEXT: Record<Exclude<Phase, "idle">, Phase> = {
  compute: "select",
  select: "stop",
  stop: "append",
  append: "idle",
};

export interface UseLoop {
  phase: Phase;
  isPlaying: boolean;
  /** Tokens committed to the response so far (0..total). */
  position: number;
  total: number;
  done: boolean;
  /** The step currently being processed (null while idle). */
  activeStep: Step | null;
  /** Steps already committed to the response. */
  committed: Step[];
  speedLabel: string;
  /** Flying-token travel time (scaled by speed). */
  flightMs: number;
  /** True while the loop is auto-finishing a step (Step is disabled). */
  busy: boolean;
  step: () => void;
  togglePlay: () => void;
  faster: () => void;
  restart: () => void;
}

export function useLoop(snapshot: PromptSnapshot | null): UseLoop {
  const total = snapshot?.steps.length ?? 0;
  const [position, setPosition] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [running, setRunning] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const mult = SPEEDS[speedIndex].mult;

  // Reset when the active prompt changes (during render, so the new prompt never
  // paints a frame using the previous prompt's state).
  const [trackedId, setTrackedId] = useState(snapshot?.id);
  if (snapshot?.id !== trackedId) {
    setTrackedId(snapshot?.id);
    setPosition(0);
    setPhase("idle");
    setRunning(false);
  }

  const done = total > 0 && position >= total && phase === "idle";

  // Drive the per-token phase sequence. `stop` and `append` always auto-advance
  // (the token pauses at "Stop or continue?", then lands in the context); the
  // earlier stages only auto-advance while playing — otherwise they wait for a
  // manual Step click.
  useEffect(() => {
    if (phase === "idle") return;
    const auto = phase === "stop" || phase === "append" || running;
    if (!auto) return;
    const id = window.setTimeout(() => {
      if (phase === "append") {
        setPosition((p) => Math.min(p + 1, total));
        setPhase("idle");
      } else {
        setPhase(NEXT[phase]);
      }
    }, PHASE_MS[phase] / mult);
    return () => window.clearTimeout(id);
  }, [phase, running, mult, total]);

  // While playing, kick off the next step from idle (or stop at the end).
  useEffect(() => {
    if (phase !== "idle" || !running) return;
    if (position >= total) {
      setRunning(false);
      return;
    }
    const id = window.setTimeout(() => setPhase("compute"), IDLE_GAP_MS / mult);
    return () => window.clearTimeout(id);
  }, [phase, running, position, total, mult]);

  const step = useCallback(() => {
    if (done || running) return;
    if (phase === "idle") {
      if (position >= total) return;
      setPhase("compute");
    } else if (phase === "compute") {
      setPhase("select");
    } else if (phase === "select") {
      setPhase("stop"); // stop → append → idle auto-completes from here
    }
    // stop / append: auto-finishing — ignore clicks
  }, [done, running, phase, position, total]);

  const togglePlay = useCallback(() => {
    if (running) {
      setRunning(false);
      return;
    }
    if (total > 0 && position >= total) setPosition(0); // replay from the start
    setRunning(true);
  }, [running, position, total]);

  const faster = useCallback(() => setSpeedIndex((i) => (i + 1) % SPEEDS.length), []);

  const restart = useCallback(() => {
    setRunning(false);
    setPosition(0);
    setPhase("idle");
  }, []);

  const activeStep =
    snapshot && phase !== "idle" ? snapshot.steps[position] ?? null : null;
  const committed = useMemo(
    () => (snapshot ? snapshot.steps.slice(0, position) : []),
    [snapshot, position],
  );

  return {
    phase,
    isPlaying: running,
    position,
    total,
    done,
    activeStep,
    committed,
    speedLabel: SPEEDS[speedIndex].label,
    flightMs: FLIGHT_MS / mult,
    busy: phase === "stop" || phase === "append",
    step,
    togglePlay,
    faster,
    restart,
  };
}
