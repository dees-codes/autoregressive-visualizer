#!/usr/bin/env python3
"""
export_snapshots.py — generate the snapshot JSON the visualizer replays.

For each preset prompt this script runs a *real* language model and greedily
decodes a response one token at a time. At every step it records:

  - the top-K next-token probabilities (token string + probability), and
  - the token that greedy selection picks (always the highest-probability one).

The probabilities are the model's true softmax over the *entire* vocabulary
(top-K are just the largest of those true probabilities) — nothing here is
fabricated. The output is a single static JSON file the React app replays;
no model ever runs in the browser.

Usage:
    python export_snapshots.py \
        --model Qwen/Qwen2.5-0.5B-Instruct \
        --out ../public/snapshots.json \
        --k 12 --max-new-tokens 48

Greedy decoding is deterministic, so re-running with the same model and prompts
reproduces the same file exactly.
"""

from __future__ import annotations

import argparse
import json
import sys
from typing import List

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

# Default preset prompts. Curate these to ones that greedily decode into clean,
# readable English replies — that is what makes the "watch it generate" framing
# compelling. (See README.)
DEFAULT_PROMPTS = [
    {"id": "weather", "prompt": "Hi, how's the weather in Sterling?"},
    {"id": "capital", "prompt": "What is the capital of France?"},
    {"id": "who", "prompt": "Who are you?"},
    {"id": "primes", "prompt": "List the first five prime numbers."},
    {"id": "haiku", "prompt": "Write a haiku about the ocean."},
    {"id": "llm", "prompt": "In one sentence, what is a large language model?"},
]


def byte_level_piece(tokenizer, token_id: int) -> str:
    """
    Human-readable text for a single token id, with whitespace preserved.

    `decode([id])` is the most faithful single-token rendering for byte-level
    BPE tokenizers (Qwen/GPT-2 family): it turns the internal Ġ/Ċ markers back
    into real spaces and newlines, so concatenating the pieces reconstructs the
    response text exactly. Special tokens are kept (skip_special_tokens=False)
    so end markers like <|im_end|> remain visible in the data.
    """
    return tokenizer.decode([token_id], skip_special_tokens=False)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--model", default="Qwen/Qwen2.5-0.5B-Instruct",
                    help="HF model id (a small instruct model is recommended).")
    ap.add_argument("--out", default="../public/snapshots.json",
                    help="Output JSON path.")
    ap.add_argument("--k", type=int, default=12,
                    help="How many top tokens to record per step.")
    ap.add_argument("--max-new-tokens", type=int, default=48,
                    help="Hard cap on generated tokens per prompt.")
    ap.add_argument("--prompts", default=None,
                    help="Optional JSON file: [{\"id\":..,\"prompt\":..}, ...]")
    ap.add_argument("--no-think", action="store_true",
                    help="For Qwen3-style models, disable the <think> block.")
    args = ap.parse_args()

    if args.prompts:
        with open(args.prompts, "r", encoding="utf-8") as f:
            prompts = json.load(f)
    else:
        prompts = DEFAULT_PROMPTS

    print(f"Loading {args.model} (CPU, float32, greedy) ...", file=sys.stderr)
    tokenizer = AutoTokenizer.from_pretrained(args.model)
    model = AutoModelForCausalLM.from_pretrained(args.model, torch_dtype=torch.float32)
    model.eval()
    torch.set_grad_enabled(False)

    # Tokens that should terminate generation.
    eos_ids = set()
    if tokenizer.eos_token_id is not None:
        eos_ids.add(int(tokenizer.eos_token_id))
    for tok in ("<|im_end|>", "<|endoftext|>"):
        tid = tokenizer.convert_tokens_to_ids(tok)
        if tid is not None and tid >= 0:
            eos_ids.add(int(tid))
    print(f"EOS ids: {sorted(eos_ids)}", file=sys.stderr)

    template_kwargs = {}
    if args.no_think:
        # Qwen3 supports this kwarg; harmless to pass only when requested.
        template_kwargs["enable_thinking"] = False

    out_snapshots: List[dict] = []

    for spec in prompts:
        pid, prompt = spec["id"], spec["prompt"]
        messages = [{"role": "user", "content": prompt}]
        templated = tokenizer.apply_chat_template(
            messages, tokenize=False, add_generation_prompt=True, **template_kwargs
        )
        enc = tokenizer(templated, return_tensors="pt")
        input_ids = enc["input_ids"]  # (1, T)

        prompt_token_ids = input_ids[0].tolist()
        prompt_tokens = [byte_level_piece(tokenizer, t) for t in prompt_token_ids]

        steps = []
        ended_naturally = False

        for _ in range(args.max_new_tokens):
            logits = model(input_ids).logits[:, -1, :]      # (1, vocab)
            probs = torch.softmax(logits.float(), dim=-1)[0]  # true full-vocab distribution
            topv, topi = torch.topk(probs, args.k)

            # Greedy = the single highest-probability token = topi[0].
            sel_id = int(topi[0].item())
            is_end = sel_id in eos_ids

            topk = [
                {
                    "tokenId": int(topi[j].item()),
                    "token": byte_level_piece(tokenizer, int(topi[j].item())),
                    "prob": float(topv[j].item()),
                }
                for j in range(topv.shape[0])
            ]

            steps.append({
                "topk": topk,
                "selected": byte_level_piece(tokenizer, sel_id),
                "selectedTokenId": sel_id,
                "isEnd": is_end,
            })

            # Append the greedily-chosen token and continue.
            input_ids = torch.cat(
                [input_ids, torch.tensor([[sel_id]], dtype=input_ids.dtype)], dim=1
            )
            if is_end:
                ended_naturally = True
                break

        response_text = "".join(
            s["selected"] for s in steps if not s["isEnd"]
        )
        print(f"[{pid}] {prompt!r}\n   -> {response_text!r}  "
              f"({len(steps)} steps, ended_naturally={ended_naturally})",
              file=sys.stderr)

        out_snapshots.append({
            "id": pid,
            "prompt": prompt,
            "promptTokens": prompt_tokens,
            "steps": steps,
            "endedNaturally": ended_naturally,
            "maxNewTokens": args.max_new_tokens,
        })

    payload = {
        "model": args.model,
        "selection": "greedy",
        "k": args.k,
        "snapshots": out_snapshots,
    }

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"\nWrote {args.out} "
          f"({len(out_snapshots)} prompts, K={args.k}).", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
