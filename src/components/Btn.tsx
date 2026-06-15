import type { ButtonHTMLAttributes, ReactNode } from "react";

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "solid" | "outline";
  children: ReactNode;
}

/** Small consistent control button. */
export default function Btn({ variant = "outline", className, children, ...rest }: BtnProps) {
  const base =
    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  const styles =
    variant === "solid"
      ? "bg-indigo-500 text-white hover:bg-indigo-600 disabled:hover:bg-indigo-500"
      : "border border-slate-300 bg-white/70 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-700/70";
  return (
    <button className={`${base} ${styles} ${className ?? ""}`} {...rest}>
      {children}
    </button>
  );
}
