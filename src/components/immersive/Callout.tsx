"use client";

import React from "react";
import { parseInlineFormatting } from "./Paragraph";

interface CalloutProps {
  style: "tip" | "warning" | "fun_fact";
  text: string;
}

const CALLOUT_VARS: Record<string, { emoji: string; label: string; bgVar: string; borderVar: string; labelVar: string; textVar: string }> = {
  tip: { emoji: "💡", label: "Tip", bgVar: "--l-tip-bg", borderVar: "--l-tip-border", labelVar: "--l-tip-label", textVar: "--l-tip-text" },
  warning: { emoji: "⚠️", label: "Heads Up", bgVar: "--l-warn-bg", borderVar: "--l-warn-border", labelVar: "--l-warn-label", textVar: "--l-warn-text" },
  fun_fact: { emoji: "🤯", label: "Fun Fact", bgVar: "--l-fun-bg", borderVar: "--l-fun-border", labelVar: "--l-fun-label", textVar: "--l-fun-text" },
};

export default function Callout({ style, text }: CalloutProps) {
  const cfg = CALLOUT_VARS[style];

  return (
    <div
      className="my-6 rounded-xl p-5 transition-colors duration-300"
      style={{ background: `var(${cfg.bgVar})`, border: `1px solid var(${cfg.borderVar})` }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{cfg.emoji}</span>
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: `var(${cfg.labelVar})` }}>
          {cfg.label}
        </span>
      </div>
      <p className="text-[15px] leading-relaxed" style={{ color: `var(${cfg.textVar})` }}>
        {parseInlineFormatting(text)}
      </p>
    </div>
  );
}
