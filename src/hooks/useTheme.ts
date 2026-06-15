import { useCallback, useState } from "react";

/** Light/dark toggle backed by the `.dark` class on <html> and localStorage. */
export function useTheme(): [boolean, () => void] {
  const [dark, setDark] = useState(
    () => document.documentElement.classList.contains("dark"),
  );
  const toggle = useCallback(() => {
    setDark((d) => {
      const next = !d;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  }, []);
  return [dark, toggle];
}
