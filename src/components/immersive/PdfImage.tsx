"use client";

import React from "react";

interface PdfImageProps {
  page: number;
  caption: string;
  pageImages?: Record<number, string>; // page number → URL mapping
}

export default function PdfImage({ page, caption, pageImages }: PdfImageProps) {
  const imageUrl = pageImages?.[page];

  if (!imageUrl) {
    // Fallback: show placeholder with page reference
    return (
      <div
        className="my-8 rounded-2xl border-2 border-dashed p-6 text-center"
        style={{ background: "var(--l-bg-card)", borderColor: "var(--l-border)" }}
      >
        <span className="text-sm font-medium" style={{ color: "var(--l-text3)" }}>
          🖼️ Image from page {page}: {caption}
        </span>
      </div>
    );
  }

  return (
    <figure className="my-8">
      <div
        className="rounded-2xl overflow-hidden border shadow-sm"
        style={{ borderColor: "var(--l-border)", background: "var(--l-bg-card-solid)" }}
      >
        <img
          src={imageUrl}
          alt={caption}
          className="w-full h-auto"
          loading="lazy"
        />
      </div>
      {caption && (
        <figcaption className="text-center text-xs mt-3 font-medium italic" style={{ color: "var(--l-text2)" }}>
          📖 {caption}
        </figcaption>
      )}
    </figure>
  );
}
