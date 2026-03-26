"use client";

import React from "react";

interface AnalogyBlockProps {
  text: string;
  interestTag: string;
}

const INTEREST_EMOJIS: Record<string, string> = {
  soccer: "⚽", basketball: "🏀", gaming: "🎮", music: "🎵",
  movies: "🎬", cooking: "🍳", tech: "💻", social: "📱",
  travel: "✈️", business: "💰", art: "🎨", fiction: "📚",
  science: "🔬", fitness: "🏋️", animals: "🐾",
};

export default function AnalogyBlock({ text, interestTag }: AnalogyBlockProps) {
  const emoji = INTEREST_EMOJIS[interestTag] || "💡";

  return (
    <div className="my-6 relative pl-12 py-4 pr-4">
      <div
        className="absolute left-0 top-4 text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1"
        style={{ background: "var(--l-analogy-badge-bg)", color: "var(--l-analogy-badge-text)", border: "1px solid var(--l-analogy-border)" }}
      >
        {emoji}
      </div>
      <span className="relative group cursor-default">
        <span className="text-[16px] leading-[1.85] pb-0.5" style={{ color: "var(--l-prose)", borderBottom: "2px dashed var(--l-analogy-border)" }}>
          {text}
        </span>
        <div
          className="absolute hidden group-hover:block bottom-full left-0 mb-2 w-64 text-xs p-3 rounded-lg shadow-xl z-50 pointer-events-none"
          style={{ background: "var(--l-bg-card-solid)", border: "1px solid var(--l-border-strong)", color: "var(--l-text2)" }}
        >
          <span className="font-bold text-violet-400 block mb-1">Analogy</span>
          Generated based on your interest in {interestTag} to make this concept click.
        </div>
      </span>
    </div>
  );
}
