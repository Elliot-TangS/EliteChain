"use client";

import React from "react";

interface ParagraphProps {
  text: string;
}

function parseInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*(.+?)\*\*)|(__(.+?)__)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    if (match[1]) {
      parts.push(<strong key={match.index} className="font-semibold" style={{ color: "var(--l-bold)" }}>{match[2]}</strong>);
    } else if (match[3]) {
      parts.push(<span key={match.index} className="underline decoration-2 underline-offset-2 decoration-indigo-400/40">{match[4]}</span>);
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export default function Paragraph({ text }: ParagraphProps) {
  return (
    <p className="text-[16px] leading-[1.85] mb-5" style={{ color: "var(--l-prose)" }}>
      {parseInlineFormatting(text)}
    </p>
  );
}

export { parseInlineFormatting };
