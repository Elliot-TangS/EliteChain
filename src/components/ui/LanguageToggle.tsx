"use client";

import React from "react";
import { useT } from "@/lib/i18n";

export default function LanguageToggle() {
  const { locale, setLocale } = useT();

  return (
    <div className="flex items-center gap-1 p-1 rounded-full" style={{ background: "var(--a-bg-input)", border: "1px solid var(--a-border)" }}>
      <button
        type="button"
        onClick={() => setLocale("en")}
        className="px-3 py-1 rounded-full text-xs font-medium transition-all"
        style={locale === "en" ? { background: "var(--a-bg-card)", color: "var(--a-text)", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" } : { color: "var(--a-text2)" }}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("zh")}
        className="px-3 py-1 rounded-full text-xs font-medium transition-all"
        style={locale === "zh" ? { background: "var(--a-bg-card)", color: "var(--a-text)", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" } : { color: "var(--a-text2)" }}
      >
        中
      </button>
    </div>
  );
}
