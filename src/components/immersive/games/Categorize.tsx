"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playClick, playCorrect, playWrong, playComplete } from "@/lib/game-sounds";
import type { Categorize as CategorizeData } from "@/types/immersive-content";

interface CategorizeProps {
  data: CategorizeData;
  onComplete?: () => void;
}

export default function Categorize({ data, onComplete }: CategorizeProps) {
  const [assignments, setAssignments] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [activeBucket, setActiveBucket] = useState<number | null>(null);

  const assignItem = useCallback((itemIndex: number, bucketIndex: number) => {
    if (submitted) return;
    playClick();
    setAssignments((prev) => ({ ...prev, [itemIndex]: bucketIndex }));
  }, [submitted]);

  const handleSubmit = () => {
    if (Object.keys(assignments).length < data.items.length) return;
    setSubmitted(true);
    const allCorrect = data.items.every((item, i) => assignments[i] === item.correct_bucket);
    allCorrect ? playCorrect() : playWrong();
    setTimeout(() => { playComplete(); onComplete?.(); }, 600);
  };

  const correctCount = submitted
    ? data.items.filter((item, i) => assignments[i] === item.correct_bucket).length
    : 0;

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        🗂️ {data.instruction}
      </p>

      {/* Buckets */}
      <div className="grid gap-3 mb-5" style={{ gridTemplateColumns: `repeat(${data.buckets.length}, 1fr)` }}>
        {data.buckets.map((bucket, bi) => (
          <button
            key={bi}
            onClick={() => !submitted && setActiveBucket(activeBucket === bi ? null : bi)}
            className={`rounded-xl p-3 text-center font-bold text-sm transition-all min-h-[60px] ${
              activeBucket === bi && !submitted ? "ring-2 ring-offset-1" : ""
            }`}
            style={{
              background: activeBucket === bi ? "var(--l-concept-accent)" : "var(--l-game-card)",
              color: activeBucket === bi ? "var(--l-btn-primary-text)" : "var(--l-text)",
              border: `2px solid ${activeBucket === bi ? "var(--l-concept-accent)" : "var(--l-game-card-border)"}`,
            }}
          >
            {bucket}
            <span className="block text-xs font-normal mt-1" style={{ color: activeBucket === bi ? "var(--l-btn-primary-text)" : "var(--l-text3)", opacity: activeBucket === bi ? 0.7 : 1 }}>
              {data.items.filter((_, i) => assignments[i] === bi).length} items
            </span>
          </button>
        ))}
      </div>

      {activeBucket !== null && !submitted && (
        <p className="text-xs text-center mb-3" style={{ color: "var(--l-text3)" }}>
          Tap items below to add them to &ldquo;{data.buckets[activeBucket]}&rdquo;
        </p>
      )}

      {/* Items */}
      <div className="space-y-2 mb-5">
        {data.items.map((item, i) => {
          const assigned = assignments[i];
          let itemStyle: React.CSSProperties = {
            background: "var(--l-game-card)",
            borderColor: "var(--l-game-card-border)",
          };

          if (submitted) {
            const isCorrect = assigned === item.correct_bucket;
            itemStyle = isCorrect
              ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)" }
              : { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)" };
          } else if (assigned !== undefined) {
            itemStyle = { background: "var(--l-concept-bg)", borderColor: "var(--l-concept-accent)" };
          }

          return (
            <motion.button
              key={i}
              layout
              onClick={() => activeBucket !== null && assignItem(i, activeBucket)}
              disabled={submitted || activeBucket === null}
              className="w-full p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between"
              style={itemStyle}
            >
              <span className="text-sm font-medium" style={{ color: "var(--l-text)" }}>{item.text}</span>
              <span className="text-xs font-bold shrink-0 ml-2" style={{ color: "var(--l-text3)" }}>
                {assigned !== undefined && !submitted && `→ ${data.buckets[assigned]}`}
                {submitted && (assigned === item.correct_bucket
                  ? <span style={{ color: "var(--l-correct-text)" }}>✓</span>
                  : <span style={{ color: "var(--l-wrong-text)" }}>✗ → {data.buckets[item.correct_bucket]}</span>
                )}
              </span>
            </motion.button>
          );
        })}
      </div>

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={Object.keys(assignments).length < data.items.length}
          className="w-full py-3 rounded-xl font-bold text-sm transition-all"
          style={{
            background: Object.keys(assignments).length >= data.items.length ? "var(--l-concept-accent)" : "var(--l-game-card)",
            color: Object.keys(assignments).length >= data.items.length ? "var(--l-btn-primary-text)" : "var(--l-text4)",
            border: Object.keys(assignments).length >= data.items.length ? undefined : "1px solid var(--l-game-card-border)",
          }}
        >
          Check Answers ✓
        </button>
      ) : (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
            <p className="text-sm font-bold" style={{ color: correctCount === data.items.length ? "var(--l-correct-text)" : "var(--l-wrong-text)" }}>
              {correctCount}/{data.items.length} correct {correctCount === data.items.length ? "— Perfect!" : ""}
            </p>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
