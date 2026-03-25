"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { playFlip, playComplete } from "@/lib/game-sounds";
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
      else { next.add(index); playFlip(); }
      return next;
    });
  };

  const allFlipped = flipped.size === data.cards.length;

  useEffect(() => {
    if (allFlipped && !completed) {
      setCompleted(true);
      playComplete();
      onComplete?.();
    }
  }, [allFlipped, completed, onComplete]);

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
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
                  className="absolute inset-0 rounded-xl border flex flex-col items-center justify-center gap-2 hover:border-[var(--l-border-strong)] transition-all"
                  style={{ backfaceVisibility: "hidden", background: "var(--l-game-card)", borderColor: "var(--l-game-card-border)" }}
                >
                  <span className="text-3xl">{card.emoji}</span>
                  <span className="text-sm font-bold text-center px-2" style={{ color: "var(--l-text)" }}>{card.front}</span>
                  <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--l-text4)" }}>Tap to flip</span>
                </div>

                {/* Back */}
                <div
                  className="absolute inset-0 rounded-xl border flex flex-col items-center justify-center p-3"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)" }}
                >
                  <span className="text-xs font-bold mb-1" style={{ color: "var(--l-correct-text)" }}>✅</span>
                  <p className="text-sm text-center leading-snug font-medium" style={{ color: "var(--l-correct-text)" }}>{card.back}</p>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--l-text3)" }}>
        <span>{flipped.size}/{data.cards.length} revealed</span>
        <div className="flex gap-1.5">
          {data.cards.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors`}
              style={{ background: flipped.has(i) ? "var(--l-correct-text)" : "var(--l-game-card)" }}
            />
          ))}
        </div>
      </div>

      {allFlipped && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-sm font-bold mt-4" style={{ color: "var(--l-correct-text)" }}
        >
          🎉 All cards revealed! Keep reading ↓
        </motion.p>
      )}
    </div>
  );
}
