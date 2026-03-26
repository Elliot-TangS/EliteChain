"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { FlashcardSprint } from "@/types/immersive-content";
import { playFlip, playCorrect, playClick, playComplete } from "@/lib/game-sounds";

interface Props {
  data: FlashcardSprint;
  onComplete?: () => void;
}

export default function FlashcardSprintGame({ data, onComplete }: Props) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<Set<number>>(new Set());
  const [reviewing, setReviewing] = useState<Set<number>>(new Set());
  const [finished, setFinished] = useState(false);
  const completedRef = useRef(false);

  // Build the queue: initial cards + review cards appended
  const [queue, setQueue] = useState<number[]>(() =>
    data.cards.map((_, i) => i)
  );

  const card = data.cards[queue[currentIdx]];
  const total = queue.length;
  const progress = currentIdx / total;

  const handleFlip = () => {
    setFlipped(true);
    playFlip();
  };

  const handleRate = (know: boolean) => {
    const cardIdx = queue[currentIdx];

    if (know) {
      setMastered((prev) => new Set(prev).add(cardIdx));
      playCorrect();
    } else {
      setReviewing((prev) => new Set(prev).add(cardIdx));
      playClick();
      // Add to end of queue for spaced repetition
      setQueue((prev) => [...prev, cardIdx]);
    }

    setFlipped(false);

    if (currentIdx + 1 >= queue.length + (know ? 0 : 1)) {
      // All done
      setFinished(true);
      if (!completedRef.current) {
        completedRef.current = true;
        playComplete();
        setTimeout(() => onComplete?.(), 1200);
      }
    } else {
      // Use setTimeout to let flip animation reset
      setTimeout(() => setCurrentIdx((i) => i + 1), 200);
    }
  };

  // Check finish condition on queue/index change
  if (!finished && currentIdx >= queue.length && !completedRef.current) {
    setFinished(true);
    completedRef.current = true;
    playComplete();
    setTimeout(() => onComplete?.(), 1200);
  }

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-1">Flashcard Sprint</p>
      <p className="text-sm text-[var(--l-text2)] mb-4">{data.prompt}</p>

      {/* Progress bar */}
      <div className="w-full h-2 bg-[var(--l-game-card-hover)] rounded-full mb-5 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: "var(--l-accent2-solid)" }}
          animate={{ width: `${Math.min(progress * 100, 100)}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      {!finished && card ? (
        <>
          {/* Card */}
          <div
            className="relative w-full min-h-[160px] cursor-pointer mb-5"
            onClick={!flipped ? handleFlip : undefined}
          >
            <AnimatePresence mode="wait">
              {!flipped ? (
                <motion.div
                  key={`front-${currentIdx}`}
                  initial={{ rotateY: 90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: -90, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="bg-[var(--l-game-card)] rounded-xl border-2 p-6 flex flex-col items-center justify-center min-h-[160px]"
                  style={{ borderColor: "var(--l-accent2-border)" }}
                >
                  <p className="text-lg font-bold text-[var(--l-text)] text-center">
                    {card.front}
                  </p>
                  <p className="text-xs mt-3" style={{ color: "var(--l-accent2-text)" }}>Tap to reveal</p>
                </motion.div>
              ) : (
                <motion.div
                  key={`back-${currentIdx}`}
                  initial={{ rotateY: 90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: -90, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl border-2 p-6 flex items-center justify-center min-h-[160px]"
                  style={{ background: "var(--l-accent2-bg)", borderColor: "var(--l-accent2-solid)" }}
                >
                  <p className="text-sm text-[var(--l-text)] text-center leading-relaxed">
                    {card.back}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Rate buttons */}
          {flipped && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3"
            >
              <button
                onClick={() => handleRate(false)}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer"
                style={{ background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)" }}
              >
                Still learning
              </button>
              <button
                onClick={() => handleRate(true)}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer"
                style={{ background: "var(--l-correct-bg)", color: "var(--l-correct-text)" }}
              >
                Got it!
              </button>
            </motion.div>
          )}

          {/* Stats strip */}
          <div className="flex justify-center gap-6 mt-4 text-xs text-[var(--l-text2)]">
            <span>Mastered: {mastered.size}</span>
            <span>Reviewing: {reviewing.size}</span>
            <span>Remaining: {Math.max(0, queue.length - currentIdx - 1)}</span>
          </div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--l-game-card)] rounded-xl p-5 text-center"
          style={{ border: "1px solid var(--l-accent2-border)" }}
        >
          <p className="text-sm font-bold text-[var(--l-text)] mb-2">Sprint Complete</p>
          <div className="flex justify-center gap-8 mb-3">
            <div>
              <p className="text-2xl font-bold" style={{ color: "var(--l-correct-text)" }}>{mastered.size}</p>
              <p className="text-xs text-[var(--l-text2)]">Mastered</p>
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: "var(--l-wrong-text)" }}>{reviewing.size}</p>
              <p className="text-xs text-[var(--l-text2)]">Need review</p>
            </div>
          </div>
          <p className="text-xs text-[var(--l-text3)]">
            {mastered.size === data.cards.length
              ? "Perfect! You nailed every card."
              : "Keep reviewing — you will get there!"}
          </p>
        </motion.div>
      )}
    </div>
  );
}