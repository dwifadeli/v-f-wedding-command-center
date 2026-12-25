"use client";

import * as React from "react";

type Theme = "light" | "dark" | "system";

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

const ThemeContext = React.createContext<{
  theme: Theme;
  setTheme: (next: Theme) => void;
}>({ theme: "light", setTheme: () => {} });

export function ThemeProvider({
  children,
  defaultTheme = "light",
  storageKey = "vf-wedding-theme",
}: ThemeProviderProps) {
  const [mounted, setMounted] = React.useState(false);
  const [theme, setTheme] = React.useState<Theme | null>(null);

  React.useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(storageKey) as Theme | null;
      if (stored) {
        setTheme(stored);
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setTheme("dark");
      } else {
        setTheme(defaultTheme);
      }
    } catch {
      setTheme(defaultTheme);
    }
  }, [defaultTheme, storageKey]);

  React.useEffect(() => {
    if (!mounted || !theme) return;
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    const resolved =
      theme === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : theme;
    root.classList.add(resolved);
  }, [mounted, theme]);

  const setThemeValue = (next: Theme) => {
    setTheme(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // storage may be disabled
    }
  };

  return (
    <ThemeContext.Provider value={{ theme: theme ?? defaultTheme, setTheme: setThemeValue }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return React.useContext(ThemeContext);
}

export default ThemeProvider;
