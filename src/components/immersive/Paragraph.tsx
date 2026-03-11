"use client";

import React from "react";

interface ParagraphProps {
  text: string;
}

// Parses **bold** → orange bold, __underline__ → underline
function parseInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Split on **bold** and __underline__ patterns
  const regex = /(\*\*(.+?)\*\*)|(__(.+?)__)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Push text before this match
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (match[1]) {
      // **bold** match
      parts.push(
        <strong key={match.index} className="font-bold text-brand-coral-600">
          {match[2]}
        </strong>
      );
    } else if (match[3]) {
      // __underline__ match
      parts.push(
        <span key={match.index} className="underline decoration-2 underline-offset-2">
          {match[4]}
        </span>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Push remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export default function Paragraph({ text }: ParagraphProps) {
  return (
    <p className="text-[16px] leading-[1.85] text-gray-800 mb-5">
      {parseInlineFormatting(text)}
    </p>
  );
}

export { parseInlineFormatting };
