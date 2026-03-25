"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

type Theme = "dark" | "light";

interface AppThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const AppThemeContext = createContext<AppThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function useAppTheme() {
  return useContext(AppThemeContext);
}

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const stored = localStorage.getItem("app-theme") as Theme | null;
    if (stored === "light" || stored === "dark") {
      setTheme(stored);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("app-theme", next);
      return next;
    });
  }, []);

  return (
    <AppThemeContext.Provider value={{ theme, toggleTheme }}>
      <div data-app-theme={theme} className="contents">
        {children}
      </div>
    </AppThemeContext.Provider>
  );
}
