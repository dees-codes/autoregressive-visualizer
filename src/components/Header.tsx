import Btn from "./Btn";

interface HeaderProps {
  model: string;
  dark: boolean;
  onToggleTheme: () => void;
}

export default function Header({ model, dark, onToggleTheme }: HeaderProps) {
  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          The Autoregressive Loop
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          A language model writes a reply one token at a time. At each step it scores
          every possible next token, picks the most likely one, appends it, and repeats.
          Watch the loop — and the probabilities that drive it.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 font-medium text-indigo-600 dark:text-indigo-300">
            greedy selection
          </span>
          <span className="rounded-full bg-pink-500/10 px-2 py-0.5 font-medium text-pink-600 dark:text-pink-300">
            snapshot replay · not live
          </span>
          <span className="rounded-full bg-slate-500/10 px-2 py-0.5 font-mono text-slate-600 dark:text-slate-300">
            {model}
          </span>
        </div>
      </div>
      <Btn onClick={onToggleTheme} aria-label="Toggle dark mode">
        {dark ? "☀︎ Light" : "☾ Dark"}
      </Btn>
    </header>
  );
}
