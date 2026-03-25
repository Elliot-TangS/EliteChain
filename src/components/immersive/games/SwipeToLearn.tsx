"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { playCorrect, playWrong, playStreak } from "@/lib/game-sounds";
import type { SwipeToLearn as SwipeToLearnData } from "@/types/immersive-content";

interface Props {
  data: SwipeToLearnData;
  onComplete?: () => void;
}

export default function SwipeToLearn({ data, onComplete }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [streak, setStreak] = useState(0);
  const [results, setResults] = useState<("correct" | "wrong")[]>([]);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [completed, setCompleted] = useState(false);
  const completedRef = useRef(false);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const leftOpacity = useTransform(x, [-200, -50, 0], [1, 0.5, 0]);
  const rightOpacity = useTransform(x, [0, 50, 200], [0, 0.5, 1]);

  const card = data.cards[currentIndex];
  const total = data.cards.length;
  const done = currentIndex >= total;

  useEffect(() => {
    if (done && !completedRef.current) {
      completedRef.current = true;
      setCompleted(true);
      onComplete?.();
    }
  }, [done, onComplete]);

  const handleSwipe = (direction: "left" | "right") => {
    if (feedback || done) return;

    const isCorrect = direction === card.correct_side;
    setFeedback(isCorrect ? "correct" : "wrong");
    setResults((prev) => [...prev, isCorrect ? "correct" : "wrong"]);
    if (isCorrect) {
      streak >= 2 ? playStreak() : playCorrect();
    } else {
      playWrong();
    }
    setStreak(isCorrect ? (s) => s + 1 : 0);

    if (isCorrect) {
      // Fly away
      animate(x, direction === "left" ? -400 : 400, {
        duration: 0.3,
        onComplete: advance,
      });
    } else {
      // Shake back
      animate(x, 0, { type: "spring", stiffness: 500, damping: 20 });
      setTimeout(advance, 1200);
    }
  };

  const advance = () => {
    x.set(0);
    setFeedback(null);
    setCurrentIndex((i) => i + 1);
  };

  const correctCount = results.filter((r) => r === "correct").length;

  if (done) {
    return (
      <div className="my-8 bg-[var(--l-game-bg)] rounded-2xl border border-[var(--l-game-border)] p-6 text-center">
        <p className="text-2xl font-bold mb-2" style={{ color: "var(--l-correct-text)" }}>
          {correctCount === total ? "Perfect!" : "Nice work!"}
        </p>
        <p className="text-sm" style={{ color: "var(--l-correct-text)" }}>
          {correctCount}/{total} correct
        </p>
        <div className="flex justify-center gap-1.5 mt-3">
          {results.map((r, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full"
              style={{ background: r === "correct" ? "var(--l-correct-text)" : "var(--l-wrong-text)" }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-2 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        👆 {data.prompt}
      </p>

      {/* Category labels */}
      <div className="flex justify-between text-sm font-bold mb-4 px-2">
        <span className="flex items-center gap-1" style={{ color: "var(--l-wrong-text)" }}>
          <motion.span style={{ opacity: leftOpacity }}>←</motion.span> {data.left_label}
        </span>
        <span className="flex items-center gap-1" style={{ color: "var(--l-accent-text)" }}>
          {data.right_label} <motion.span style={{ opacity: rightOpacity }}>→</motion.span>
        </span>
      </div>

      {/* Card */}
      <div className="relative h-44 flex items-center justify-center mb-4">
        {/* Feedback flash */}
        {feedback === "correct" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            className="absolute inset-0 rounded-xl"
            style={{ background: "var(--l-correct-text)" }}
          />
        )}
        {feedback === "wrong" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            className="absolute inset-0 rounded-xl"
            style={{ background: "var(--l-wrong-text)" }}
          />
        )}

        <motion.div
          style={{ x, rotate }}
          drag={!feedback ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.8}
          onDragEnd={(_, info) => {
            if (info.offset.x > 80) handleSwipe("right");
            else if (info.offset.x < -80) handleSwipe("left");
            else animate(x, 0, { type: "spring", stiffness: 400, damping: 25 });
          }}
          className="relative z-10 bg-[var(--l-game-card)] rounded-xl border-2 border-[var(--l-game-card-border)] shadow-md px-8 py-10 max-w-xs w-full text-center cursor-grab active:cursor-grabbing select-none"
        >
          <p className="text-base font-semibold text-[var(--l-text)] leading-relaxed">
            &ldquo;{card.text}&rdquo;
          </p>
          {feedback === "wrong" && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs font-bold mt-3" style={{ color: "var(--l-wrong-text)" }}
            >
              Correct: {card.correct_side === "left" ? data.left_label : data.right_label}
            </motion.p>
          )}
        </motion.div>
      </div>

      {/* Button fallbacks for mobile */}
      <div className="flex justify-center gap-4 mb-4">
        <button
          onClick={() => handleSwipe("left")}
          disabled={!!feedback}
          className="px-5 py-2 rounded-full font-bold text-sm transition-colors disabled:opacity-40 cursor-pointer"
          style={{ background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)" }}
        >
          ← {data.left_label}
        </button>
        <button
          onClick={() => handleSwipe("right")}
          disabled={!!feedback}
          className="px-5 py-2 rounded-full font-bold text-sm transition-colors disabled:opacity-40 cursor-pointer"
          style={{ background: "var(--l-accent-bg)", color: "var(--l-accent-text)" }}
        >
          {data.right_label} →
        </button>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between text-xs font-medium text-[var(--l-text2)]">
        <span>{currentIndex}/{total} sorted</span>
        {streak > 1 && <span className="font-bold" style={{ color: "var(--l-accent2-text)" }}>🔥 {streak} streak</span>}
        <div className="flex gap-1">
          {results.map((r, i) => (
            <div key={i} className="w-2 h-2 rounded-full" style={{ background: r === "correct" ? "var(--l-correct-text)" : "var(--l-wrong-text)" }} />
          ))}
          {Array.from({ length: total - results.length }).map((_, i) => (
            <div key={`e-${i}`} className="w-2 h-2 rounded-full bg-[var(--l-game-card-hover)]" />
          ))}
        </div>
      </div>
    </div>
  );
}
