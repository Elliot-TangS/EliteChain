"use client";

import React from "react";

interface ImageBlockProps {
  description: string;
}

export default function ImageBlock({ description }: ImageBlockProps) {
  return (
    <div
      className="w-full my-8 h-56 rounded-2xl border-2 border-dashed flex items-center justify-center"
      style={{ background: "var(--l-bg-card)", borderColor: "var(--l-border)" }}
    >
      <span className="text-sm font-medium text-center px-6" style={{ color: "var(--l-text3)" }}>
        🖼️ {description}
      </span>
    </div>
  );
}
