"use client";

import React from "react";
import { parseInlineFormatting } from "./Paragraph";

interface CalloutProps {
  style: "tip" | "warning" | "fun_fact";
  text: string;
}

const CALLOUT_CONFIG = {
  tip: {
    emoji: "💡",
    label: "Tip",
    bg: "bg-blue-50",
    border: "border-blue-200",
    labelColor: "text-blue-700",
    textColor: "text-blue-900",
  },
  warning: {
    emoji: "⚠️",
    label: "Heads Up",
    bg: "bg-amber-50",
    border: "border-amber-200",
    labelColor: "text-amber-700",
    textColor: "text-amber-900",
  },
  fun_fact: {
    emoji: "🤯",
    label: "Fun Fact",
    bg: "bg-purple-50",
    border: "border-purple-200",
    labelColor: "text-purple-700",
    textColor: "text-purple-900",
  },
};

export default function Callout({ style, text }: CalloutProps) {
  const cfg = CALLOUT_CONFIG[style];

  return (
    <div className={`my-6 ${cfg.bg} ${cfg.border} border rounded-xl p-5`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{cfg.emoji}</span>
        <span className={`text-xs font-bold uppercase tracking-wider ${cfg.labelColor}`}>
          {cfg.label}
        </span>
      </div>
      <p className={`text-[15px] leading-relaxed ${cfg.textColor}`}>
        {parseInlineFormatting(text)}
      </p>
    </div>
  );
}
