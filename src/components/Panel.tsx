import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  subtitle?: string;
  /** Optional content rendered at the right of the header (badge, count…). */
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Titled surface card used for every labeled region of the screen. */
export default function Panel({ title, subtitle, right, children, className }: PanelProps) {
  return (
    <section className={`card flex flex-col p-4 ${className ?? ""}`}>
      <header className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-pink-600 dark:text-pink-400">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs leading-snug text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </header>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}
