# Snapshot generation (offline)

The app never runs a model in the browser. Because greedy decoding is
deterministic, each preset prompt always produces the same token sequence and
the same per-step probabilities — so we run the model **once, offline**, record
everything, and ship the recording as a static JSON file the app replays.

## What it does

`export_snapshots.py` loads a small instruct model, and for each preset prompt
greedily generates a response one token at a time. At every step it records:

- `topk` — the top-K next-token probabilities (token + probability), taken from
  the model's true softmax over the **entire** vocabulary, and
- `selected` — the greedily chosen token (always the top one).

The result is written to [`../public/snapshots.json`](../public/snapshots.json).

## Run it

```bash
cd model
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python export_snapshots.py --model Qwen/Qwen2.5-0.5B-Instruct --out ../public/snapshots.json
```

The first run downloads the model (~1 GB) to the Hugging Face cache. After the
JSON is generated you can delete the venv and the model cache — neither is
needed to build or deploy the site.

## Honesty

Every probability in `snapshots.json` comes from this real model run. Nothing is
hand-edited or fabricated. The model used is recorded in the JSON (`model`
field) and credited in the app footer.

The default model is **Qwen2.5-0.5B-Instruct**, a Qwen-3-0.6B-class small
instruct model whose ChatML token format matches the DeepLearning.AI course
visualizations this project is modeled on. Pass `--model Qwen/Qwen3-0.6B
--no-think` to use Qwen3-0.6B instead.
