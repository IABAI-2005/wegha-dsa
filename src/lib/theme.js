import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "dsa-lab-theme";
const DARK = "dark";
const LIGHT = "light";

function readStoredTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === LIGHT ? LIGHT : DARK;
  } catch {
    // Storage can be blocked (private mode, hardened browser). The app still
    // works; the preference simply resets on the next visit.
    return DARK;
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // See readStoredTheme: persistence is best-effort, never fatal.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === DARK ? LIGHT : DARK));
  }, []);

  return { theme, setTheme, toggleTheme, isDark: theme === DARK };
}
