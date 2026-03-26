"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playClick, playComplete } from "@/lib/game-sounds";
import type { MicroStory as MicroStoryData } from "@/types/immersive-content";

interface MicroStoryProps {
  data: MicroStoryData;
  onComplete?: () => void;
}

export default function MicroStory({ data, onComplete }: MicroStoryProps) {
  const [revealed, setRevealed] = useState(false);

  const handleReveal = () => {
    if (revealed) return;
    playClick();
    setRevealed(true);
    playComplete();
    onComplete?.();
  };

  return (
    <div
      className="my-8 rounded-2xl p-6 transition-colors duration-300"
      style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}
    >
      <p className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        📖 Story Time
      </p>

      <div
        className="rounded-xl p-5 mb-4"
        style={{ background: "var(--l-game-card)", border: "1px solid var(--l-game-card-border)" }}
      >
        <p className="text-[15px] leading-relaxed italic" style={{ color: "var(--l-text)" }}>
          &ldquo;{data.narrative}&rdquo;
        </p>
      </div>

      {!revealed ? (
        <button
          onClick={handleReveal}
          className="w-full py-3 rounded-xl font-bold text-sm transition-all shadow-md hover:shadow-lg"
          style={{ background: "var(--l-concept-accent)", color: "var(--l-btn-primary-text)" }}
        >
          What happened next? →
        </button>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div
              className="rounded-xl p-5 mb-3"
              style={{ background: "var(--l-correct-bg)", border: "1px solid var(--l-correct-border)" }}
            >
              <p className="text-sm font-medium" style={{ color: "var(--l-correct-text)" }}>
                {data.transition}
              </p>
            </div>
            <p className="text-center text-sm font-bold" style={{ color: "var(--l-correct-text)" }}>
              Now let&apos;s dive deeper ↓
            </p>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
