// Small formatting helpers.

/**
 * Probability as a percentage string. Uses extra precision for tiny values so
 * the long tail of the distribution doesn't all read as "0.0%".
 */
export function pct(p: number): string {
  const v = p * 100;
  if (v >= 1) return `${v.toFixed(1)}%`;
  if (v >= 0.01) return `${v.toFixed(2)}%`;
  if (v > 0) return `${v.toFixed(3)}%`;
  return "0%";
}

/**
 * Make a token's whitespace visible for chip/bar display. The real text (with
 * actual spaces and newlines) is used when building the response — this is only
 * for showing an individual token piece clearly.
 */
export function displayToken(token: string): string {
  if (token === "") return "∅";
  return token
    .replace(/ /g, "␣")
    .replace(/\n/g, "⏎")
    .replace(/\t/g, "⇥");
}
