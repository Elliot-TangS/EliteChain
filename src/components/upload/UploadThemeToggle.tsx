"use client";

import { Sun, Moon } from "lucide-react";
import { useAppTheme } from "@/lib/app-theme";

export default function UploadThemeToggle() {
  const { theme, toggleTheme } = useAppTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-xl transition-colors"
      style={{ color: "var(--a-text2)", background: "var(--a-bg-el)" }}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
