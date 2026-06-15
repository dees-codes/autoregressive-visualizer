import { useLayoutEffect, useRef } from "react";
import { displayToken } from "../lib/format";
import type { Phase } from "../hooks/useLoop";

interface FlyingTokenProps {
  phase: Phase;
  token: string | null;
  /** Time the token takes to travel between stations. */
  travelMs: number;
}

/** Center point of a [data-fly] anchor, in viewport coords. */
function centerOf(name: string): { x: number; y: number } | null {
  const r = document.querySelector(`[data-fly="${name}"]`)?.getBoundingClientRect();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}

/**
 * The selected token, animated through the loop's stages as a fixed overlay:
 * it starts on its bar in "Compute probabilities", then flies to "Select token",
 * to "Stop or continue?", and finally into "Input tokens" where it is committed.
 *
 * The flight is driven by a forced reflow (not requestAnimationFrame) so the
 * transition fires reliably even when the tab isn't actively painting. Travel
 * takes a fraction of the phase so the token visibly "parks" at each station.
 */
export default function FlyingToken({ phase, token, travelMs }: FlyingTokenProps) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = phase === "select" || phase === "stop" || phase === "append";

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const place = (p: { x: number; y: number } | null, animate: boolean) => {
      if (!p) return;
      el.style.transition =
        animate && !reduce ? `transform ${travelMs}ms cubic-bezier(.4,.65,.3,1)` : "none";
      el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    };

    el.style.opacity = "1";
    if (phase === "select") {
      place(centerOf("bar"), false); // start on the winning bar
      void el.offsetWidth; // force reflow so the next change transitions
      place(centerOf("select"), true); // fly to the Select box
    } else if (phase === "stop") {
      place(centerOf("stop"), true);
    } else if (phase === "append") {
      place(centerOf("input"), true);
    }
  }, [phase, travelMs]);

  if (!visible || !token) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-50 rounded-md bg-indigo-500 px-2 py-1 font-mono text-sm text-white shadow-lg ring-2 ring-indigo-300/70"
      style={{ transition: "none", opacity: 0, willChange: "transform" }}
    >
      {displayToken(token)}
    </div>
  );
}
