// Data contract for the snapshot JSON produced by model/export_snapshots.py.
// The app is purely a player for this recorded data — see model/README.md.

/** One candidate next token and its true (full-vocabulary) probability. */
export interface TopKEntry {
  tokenId: number;
  /** Decoded text piece; may include a leading space or be a newline. */
  token: string;
  /** Model's softmax probability over the entire vocabulary. */
  prob: number;
}

/** One step of the autoregressive loop = one generated position. */
export interface Step {
  /** Top-K candidates for this position, highest probability first. */
  topk: TopKEntry[];
  /** The greedily selected token (always topk[0]). */
  selected: string;
  selectedTokenId: number;
  /** True if the selected token is an end-of-text / end-of-turn marker. */
  isEnd: boolean;
}

/** Everything recorded for a single preset prompt. */
export interface PromptSnapshot {
  id: string;
  /** Human-readable user prompt (what the picker shows). */
  prompt: string;
  /** The chat-templated prompt as token pieces (the initial context). */
  promptTokens: string[];
  steps: Step[];
  /** True if generation stopped on an end token (vs. hitting the length cap). */
  endedNaturally: boolean;
  maxNewTokens: number;
}

/** Top-level shape of public/snapshots.json. */
export interface SnapshotsFile {
  /** HF model id the snapshots were generated from. */
  model: string;
  /** Selection strategy used — always "greedy" for v1. */
  selection: string;
  /** K recorded per step. */
  k: number;
  snapshots: PromptSnapshot[];
}
