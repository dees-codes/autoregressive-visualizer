interface FooterProps {
  model: string;
}

export default function Footer({ model }: FooterProps) {
  return (
    <footer className="mt-8 border-t border-slate-200/70 pt-5 text-xs leading-relaxed text-slate-500 dark:border-slate-700/60 dark:text-slate-400">
      <p>
        <strong className="font-semibold text-slate-600 dark:text-slate-300">
          How to read this:
        </strong>{" "}
        Selection is <em>greedy</em> — the single highest-probability token is always
        chosen, so generation is deterministic and each prompt always produces the same
        reply. Every probability shown is the model's real softmax output, recorded
        offline from{" "}
        <span className="font-mono">{model}</span> and replayed here; no model runs in
        your browser. Prompts are presets (snapshots), not live input.
      </p>
      <p className="mt-2">
        This is a teaching visualization of the output loop only — no sampling
        (temperature / top-k / top-p), and no model internals. Modeled on the{" "}
        <a
          className="underline decoration-dotted underline-offset-2 hover:text-indigo-500"
          href="https://www.deeplearning.ai/"
          target="_blank"
          rel="noreferrer"
        >
          DeepLearning.AI
        </a>{" "}
        course visualizations. Model:{" "}
        <a
          className="underline decoration-dotted underline-offset-2 hover:text-indigo-500"
          href="https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct"
          target="_blank"
          rel="noreferrer"
        >
          Qwen2.5-0.5B-Instruct
        </a>{" "}
        by Alibaba Cloud.
      </p>
    </footer>
  );
}
