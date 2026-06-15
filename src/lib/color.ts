// Color helpers for the probability bars.

function clamp(x: number, lo: number, hi: number): number {
  return x < lo ? lo : x > hi ? hi : x;
}

/**
 * Sequential intensity color for a probability weight in [0,1].
 * Interpolates from the surface color toward the indigo accent, so a stronger
 * bar reads as "more probable". Theme-aware.
 */
export function weightColor(w: number, dark = false): string {
  const t = clamp(w, 0, 1);
  const base = dark ? [17, 24, 39] : [255, 255, 255];
  const accent = [99, 102, 241]; // indigo-500
  const rgb = base.map((b, i) => Math.round(b + (accent[i] - b) * t));
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}
