"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playClick } from "@/lib/game-sounds";
import type { SliderGuess as SliderGuessData } from "@/types/immersive-content";

interface SliderGuessProps {
  data: SliderGuessData;
  onComplete?: () => void;
}

export default function SliderGuess({ data, onComplete }: SliderGuessProps) {
  const [value, setValue] = useState(Math.round((data.min + data.max) / 2));
  const [locked, setLocked] = useState(false);

  const diff = Math.abs(value - data.correct);
  const isClose = diff <= data.tolerance;

  const getFeedback = () => {
    if (diff <= data.tolerance * 0.5) return { emoji: "🎯", text: "Incredible guess!", color: "var(--l-correct-text)" };
    if (diff <= data.tolerance) return { emoji: "✨", text: "So close!", color: "var(--l-correct-text)" };
    if (diff <= (data.max - data.min) * 0.15) return { emoji: "👍", text: "Not bad!", color: "var(--l-text2)" };
    return { emoji: "😄", text: "That's why we're learning this!", color: "var(--l-text3)" };
  };

  const feedback = getFeedback();

  const correctPercent = ((data.correct - data.min) / (data.max - data.min)) * 100;
  const userPercent = ((value - data.min) / (data.max - data.min)) * 100;

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-2 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        🤔 Guess the number
      </p>
      <h4 className="text-lg font-bold mb-6" style={{ color: "var(--l-text)" }}>{data.question}</h4>

      {/* Slider */}
      <div className="relative mb-4">
        <input
          type="range"
          min={data.min}
          max={data.max}
          value={value}
          onChange={(e) => !locked && setValue(Number(e.target.value))}
          disabled={locked}
          className="w-full h-2 rounded-full appearance-none cursor-pointer disabled:cursor-not-allowed"
          style={{ background: "var(--l-game-card)", accentColor: "var(--l-correct-text)" }}
        />

        {/* Labels */}
        <div className="flex justify-between text-xs font-medium mt-1" style={{ color: "var(--l-text2)" }}>
          <span>{data.min}{data.unit}</span>
          <span>{data.max}{data.unit}</span>
        </div>

        {/* User value display */}
        <div className="text-center mt-3">
          <span className="text-3xl font-bold" style={{ color: "var(--l-text)" }}>{value}</span>
          <span className="text-lg ml-1" style={{ color: "var(--l-text2)" }}>{data.unit}</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!locked ? (
          <motion.button
            key="lock"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => { playClick(); setLocked(true); onComplete?.(); }}
            className="w-full py-3 rounded-xl font-bold text-sm text-white shadow-md transition-all"
            style={{ background: "var(--l-correct-text)" }}
          >
            Lock in my guess 🔒
          </motion.button>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Result comparison */}
            <div className="rounded-xl p-5 space-y-3" style={{ background: "var(--l-game-card)", border: "1px solid var(--l-game-card-border)" }}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: "var(--l-text2)" }}>Your guess:</span>
                <span className="text-lg font-bold" style={{ color: "var(--l-text)" }}>{value}{data.unit}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: "var(--l-text2)" }}>Actual answer:</span>
                <span className="text-lg font-bold" style={{ color: "var(--l-text)" }}>{data.correct}{data.unit}</span>
              </div>

              {/* Visual bar */}
              <div className="relative w-full h-4 rounded-full overflow-visible mt-2" style={{ background: "var(--l-game-card)" }}>
                {/* Correct marker */}
                <motion.div
                  initial={{ left: `${userPercent}%` }}
                  animate={{ left: `${correctPercent}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow"
                  style={{ marginLeft: "-8px", background: "var(--l-correct-text)" }}
                />
                {/* User marker (stays) */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow"
                  style={{ left: `${userPercent}%`, marginLeft: "-6px", background: "var(--l-wrong-text)" }}
                />
              </div>

              <p className="text-center text-lg font-bold mt-2" style={{ color: feedback.color }}>
                {feedback.emoji} {feedback.text}
              </p>
            </div>

            {/* Fun fact */}
            <div className="rounded-xl p-4" style={{ background: "var(--l-correct-bg)", border: "1px solid var(--l-correct-border)" }}>
              <p className="text-sm font-medium" style={{ color: "var(--l-correct-text)" }}>
                💡 {data.fun_fact}
              </p>
            </div>

            {isClose && (
              <motion.p
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-center text-sm font-bold" style={{ color: "var(--l-correct-text)" }}
              >
                🏆 Only 23% of learners got this close!
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
