# The Autoregressive Loop — Next-Token Probability Visualizer

A single-screen, interactive visualization of how a language model generates
text: it writes a reply **one token at a time**, and at every step you see the
**probability distribution over the next token** and the **greedy selection** of
the top one. The autoregressive loop, made visible.

> Compute probabilities for the next token → select the most likely one → append
> it → feed it back → repeat. That loop is the whole of text generation, and this
> app shows it running.

## What you see

- **Generation** — the preset prompt and the response filling in token by token.
- **The loop** — a small diagram of `input → compute probabilities → select → stop?`
  with the active stage highlighted each step.
- **Input tokens** — the growing context window (prompt + generated tokens).
- **Compute probabilities** — a ranked bar chart of the top candidate next
  tokens with their real probabilities; the greedily selected one is highlighted.
- **Select token** — the chosen token (always the highest-probability one).
- **Stop or continue?** — the loop's exit test (end token, or length cap).

Controls: **Step**, **Play / Pause**, **Faster** (cycles speed), **Restart**.
Keyboard: `Space` play/pause, `→` step, `R` restart.

## Honesty (please read)

- **All probabilities are real.** Every number is the model's true softmax over
  its entire vocabulary, recorded from an actual model run — nothing is
  fabricated. See [`model/`](model/).
- **Selection is greedy** (argmax), so generation is deterministic: a prompt
  always produces the same reply. There is no sampling — no temperature, top-k,
  or top-p. (Those belong to a different visualization and are deliberately out
  of scope here.)
- **Prompts are presets, replayed from snapshots.** No model runs in the
  browser. Because greedy decoding is deterministic, a recording is faithful.

The model is **Qwen2.5-0.5B-Instruct** (a Qwen-3-0.6B-class small instruct
model). Inspired by the DeepLearning.AI course visualizations.

## How it works

Greedy decoding is deterministic, so each prompt's output is fixed. Rather than
run a model in the browser, we run it **once, offline**, record the per-step
probabilities, and ship the recording as a static JSON file
([`public/snapshots.json`](public/snapshots.json)). The app is just a player for
that data — Step/Play/Restart walk through the recorded steps.

```
model/export_snapshots.py   →   public/snapshots.json   →   React replay UI
   (real model, offline)            (static asset)            (this app)
```

## Develop

Requires **Node 20.19+** (Vite 7). An [`.nvmrc`](.nvmrc) is included — `nvm use`.

```bash
nvm use            # Node 20
npm install
npm run dev        # http://localhost:5173
npm run build      # static build → dist/
npm run typecheck
```

## Regenerate the snapshots (optional)

Only needed to change the prompts or model. Requires Python; details in
[`model/README.md`](model/README.md).

```bash
cd model
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python export_snapshots.py --prompts prompts.json --out ../public/snapshots.json
```

## Deploy

Static site, no backend, no env vars. On Vercel: framework **Vite**, build
`npm run build`, output `dist/` (see [`vercel.json`](vercel.json)).

## Scope (v1)

In scope: the output loop and next-token probabilities, greedy selection,
preset prompts. **Out of scope:** sampling controls, live/type-any-prompt
generation, and model internals (attention, embeddings, MLP). Those are possible
later, separate visualizations.
