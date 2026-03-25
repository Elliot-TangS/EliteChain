"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

type Theme = "dark" | "light";

interface LearnThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const LearnThemeContext = createContext<LearnThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
});

export function useLearnTheme() {
  return useContext(LearnThemeContext);
}

export function LearnThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const stored = localStorage.getItem("learn-theme") as Theme | null;
    if (stored === "light" || stored === "dark") {
      setTheme(stored);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("learn-theme", next);
      return next;
    });
  }, []);

  return (
    <LearnThemeContext.Provider value={{ theme, toggleTheme }}>
      <div data-learn-theme={theme} className="contents">
        {children}
      </div>
    </LearnThemeContext.Provider>
  );
}
