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
      <div className="my-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 p-6 text-center">
        <span className="text-gray-400 text-sm font-medium">
          🖼️ Image from page {page}: {caption}
        </span>
      </div>
    );
  }

  return (
    <figure className="my-8">
      <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-white">
        <img
          src={imageUrl}
          alt={caption}
          className="w-full h-auto"
          loading="lazy"
        />
      </div>
      {caption && (
        <figcaption className="text-center text-xs text-gray-500 mt-3 font-medium italic">
          📖 {caption}
        </figcaption>
      )}
    </figure>
  );
}
