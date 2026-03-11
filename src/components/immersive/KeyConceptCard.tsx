"use client";

import React from "react";

interface KeyConceptCardProps {
  term: string;
  definition: string;
}

export default function KeyConceptCard({ term, definition }: KeyConceptCardProps) {
  return (
    <div className="my-6 bg-orange-50/60 border-l-4 border-brand-coral-500 rounded-r-xl p-5 shadow-sm">
      <h4 className="font-display font-bold text-lg text-gray-900 mb-1.5">
        📌 {term}
      </h4>
      <p className="text-[15px] leading-relaxed text-gray-700">
        {definition}
      </p>
    </div>
  );
}
