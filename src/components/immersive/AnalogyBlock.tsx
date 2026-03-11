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
      {/* Interest tag badge */}
      <div className="absolute left-0 top-4 bg-brand-coral-100 text-brand-coral-700 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
        {emoji}
      </div>

      {/* Dashed underline text */}
      <span className="relative group cursor-default">
        <span className="text-[16px] leading-[1.85] text-gray-800 border-b-2 border-dashed border-brand-coral-400 pb-0.5">
          {text}
        </span>

        {/* Tooltip */}
        <div className="absolute hidden group-hover:block bottom-full left-0 mb-2 w-64 bg-gray-900 text-white text-xs p-3 rounded-lg shadow-xl z-50 pointer-events-none">
          <span className="font-bold text-brand-coral-400 block mb-1">🤖 AI Analogy</span>
          Generated based on your interest in {interestTag} to make this concept click.
        </div>
      </span>
    </div>
  );
}
