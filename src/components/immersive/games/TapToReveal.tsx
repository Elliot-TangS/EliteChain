"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import type { TapToReveal as TapToRevealData } from "@/types/immersive-content";

interface TapToRevealProps {
  data: TapToRevealData;
  onComplete?: () => void;
}

export default function TapToReveal({ data, onComplete }: TapToRevealProps) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const [completed, setCompleted] = useState(false);

  const toggleCard = (index: number) => {
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const allFlipped = flipped.size === data.cards.length;

  // Fire onComplete outside of render cycle
  useEffect(() => {
    if (allFlipped && !completed) {
      setCompleted(true);
      onComplete?.();
    }
  }, [allFlipped, completed, onComplete]);

  return (
    <div className="my-8 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100 p-6">
      <p className="text-sm font-bold text-gray-700 mb-5 flex items-center gap-2">
        📌 {data.prompt}
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
        {data.cards.map((card, i) => {
          const isFlipped = flipped.has(i);
          return (
            <div
              key={i}
              onClick={() => toggleCard(i)}
              className="cursor-pointer"
              style={{ perspective: "1000px" }}
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                style={{ transformStyle: "preserve-3d" }}
                className="relative w-full h-32 md:h-36"
              >
                {/* Front */}
                <div
                  className="absolute inset-0 bg-white rounded-xl border-2 border-gray-200 flex flex-col items-center justify-center gap-2 shadow-sm hover:shadow-md hover:border-brand-coral-300 transition-all"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <span className="text-3xl">{card.emoji}</span>
                  <span className="text-sm font-bold text-gray-800 text-center px-2">{card.front}</span>
                  <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Tap to flip</span>
                </div>

                {/* Back */}
                <div
                  className="absolute inset-0 bg-emerald-50 rounded-xl border-2 border-emerald-200 flex flex-col items-center justify-center p-3 shadow-sm"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                  <span className="text-xs font-bold text-emerald-700 mb-1">✅</span>
                  <p className="text-sm text-emerald-900 text-center leading-snug font-medium">{card.back}</p>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between text-xs font-medium text-gray-500">
        <span>
          {flipped.size}/{data.cards.length} revealed
        </span>
        <div className="flex gap-1.5">
          {data.cards.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                flipped.has(i) ? "bg-emerald-500" : "bg-gray-200"
              }`}
            />
          ))}
        </div>
      </div>

      {allFlipped && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-sm font-bold text-emerald-600 mt-4"
        >
          🎉 All cards revealed! Keep reading ↓
        </motion.p>
      )}
    </div>
  );
}
