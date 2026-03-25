"use client";

import React from "react";

interface KeyConceptCardProps {
  term: string;
  definition: string;
}

export default function KeyConceptCard({ term, definition }: KeyConceptCardProps) {
  return (
    <div
      className="my-6 border-l-4 rounded-r-xl p-5 transition-colors duration-300"
      style={{ background: "var(--l-concept-bg)", borderColor: "var(--l-concept-border)" }}
    >
      <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: "var(--l-concept-label)" }}>Key Concept</p>
      <h4 className="font-display font-bold text-lg mb-1.5" style={{ color: "var(--l-text)" }}>{term}</h4>
      <p className="text-[15px] leading-relaxed" style={{ color: "var(--l-text2)" }}>{definition}</p>
    </div>
  );
}
