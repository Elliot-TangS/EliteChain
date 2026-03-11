"use client";

import React from "react";

interface ImageBlockProps {
  description: string;
}

export default function ImageBlock({ description }: ImageBlockProps) {
  return (
    <div className="w-full my-8 h-56 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center">
      <span className="text-gray-400 text-sm font-medium text-center px-6">
        🖼️ {description}
      </span>
    </div>
  );
}
