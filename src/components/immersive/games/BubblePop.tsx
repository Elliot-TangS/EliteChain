"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playPop, playClick, playCorrect, playWrong } from "@/lib/game-sounds";
import type { BubblePop as BubblePopData } from "@/types/immersive-content";

interface Props {
  data: BubblePopData;
  onComplete?: () => void;
}

// Deterministic pseudo-random sizes/positions from index
function bubbleStyle(i: number, total: number) {
  const sizes = [76, 84, 92, 80, 88, 72, 96, 78];
  const size = sizes[i % sizes.length];
  // Spread bubbles in a grid-like layout with jitter
  const cols = Math.min(total, 4);
  const col = i % cols;
  const row = Math.floor(i / cols);
  const jx = ((i * 37) % 20) - 10;
  const jy = ((i * 53) % 16) - 8;
  return { size, col, row, jx, jy, cols };
}

export default function BubblePop({ data, onComplete }: Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [popped, setPopped] = useState<Set<number>>(new Set());
  const completedRef = useRef(false);

  const correctIndices = useMemo(
    () => new Set(data.bubbles.map((b, i) => (b.is_correct ? i : -1)).filter((i) => i >= 0)),
    [data.bubbles]
  );

  const toggle = (i: number) => {
    if (submitted) return;
    playClick();
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const handleSubmit = () => {
    setSubmitted(true);

    // Check if all correct were selected
    const allCorrectSelected = [...correctIndices].every((i) => selected.has(i)) && [...selected].every((i) => correctIndices.has(i));
    allCorrectSelected ? playCorrect() : playWrong();

    // Animate correct selected → pop
    const correctSelected = [...selected].filter((i) => correctIndices.has(i));
    correctSelected.forEach((i, idx) => {
      setTimeout(() => { playPop(); setPopped((prev) => new Set(prev).add(i)); }, idx * 150);
    });
  };

  useEffect(() => {
    if (submitted && !completedRef.current) {
      completedRef.current = true;
      setTimeout(() => onComplete?.(), 1500);
    }
  }, [submitted, onComplete]);

  const getStatus = (i: number) => {
    if (!submitted) return selected.has(i) ? "selected" : "idle";
    const isCorrect = correctIndices.has(i);
    const wasSelected = selected.has(i);
    if (wasSelected && isCorrect) return "correct";
    if (wasSelected && !isCorrect) return "wrong";
    if (!wasSelected && isCorrect) return "missed";
    return "neutral";
  };

  const statusStyles: Record<string, React.CSSProperties> = {
    idle: { background: "var(--l-game-card)", borderColor: "var(--l-game-card-border)", color: "var(--l-text3)" },
    selected: { background: "var(--l-selected-bg)", borderColor: "var(--l-selected-border)", color: "var(--l-selected-text)" },
    correct: { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" },
    wrong: { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" },
    missed: { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" },
    neutral: { background: "var(--l-game-bg)", borderColor: "var(--l-game-card-border)", color: "var(--l-text3)" },
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        🫧 {data.prompt}
      </p>

      <div className="flex flex-wrap justify-center gap-3 mb-5">
        <AnimatePresence>
          {data.bubbles.map((bubble, i) => {
            const st = getStatus(i);
            const isPop = popped.has(i);
            const { size } = bubbleStyle(i, data.bubbles.length);

            if (isPop) {
              return (
                <motion.div
                  key={i}
                  initial={{ scale: 1, opacity: 1 }}
                  animate={{ scale: 1.4, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center justify-center rounded-full"
                  style={{ width: size, height: size, background: "var(--l-correct-bg)" }}
                />
              );
            }

            return (
              <motion.button
                key={i}
                onClick={() => toggle(i)}
                disabled={submitted}
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: 1,
                  opacity: 1,
                  y: submitted ? 0 : [0, -4, 0],
                }}
                transition={{
                  scale: { delay: i * 0.05 },
                  y: { repeat: Infinity, duration: 2 + (i % 3) * 0.5, ease: "easeInOut" },
                }}
                whileHover={!submitted ? { scale: 1.08 } : undefined}
                whileTap={!submitted ? { scale: 0.95 } : undefined}
                className={`rounded-full border-2 flex items-center justify-center p-2 font-semibold text-xs leading-tight text-center transition-colors cursor-pointer ${st === "selected" ? "shadow-md" : ""} ${st === "missed" ? "animate-pulse" : ""}`}
                style={{ width: size, height: size, ...statusStyles[st] }}
              >
                {bubble.text}
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--l-text2)]">
          {submitted
            ? `${[...selected].filter((i) => correctIndices.has(i)).length}/${correctIndices.size} correct`
            : `${selected.size} selected`}
        </span>
        {!submitted && (
          <button
            onClick={handleSubmit}
            disabled={selected.size === 0}
            className="px-5 py-2 rounded-full font-bold text-sm transition-colors disabled:opacity-40 cursor-pointer"
            style={{ background: "var(--l-accent-solid)", color: "var(--l-btn-primary-text)" }}
          >
            Submit
          </button>
        )}
      </div>
    </div>
  );
}
