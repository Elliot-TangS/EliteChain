"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playCorrect, playWrong, playClick } from "@/lib/game-sounds";
import type { SpotTheError as SpotTheErrorData } from "@/types/immersive-content";

interface SpotTheErrorProps {
  data: SpotTheErrorData;
  onComplete?: () => void;
}

export default function SpotTheError({ data, onComplete }: SpotTheErrorProps) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [submitted, setSubmitted] = useState(false);

  const toggleSelect = (index: number) => {
    if (submitted) return;
    playClick();
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const handleSubmit = () => {
    if (selected.size === 0) return;
    setSubmitted(true);
    const errorIndices = new Set(data.statements.map((s, i) => (!s.is_correct ? i : -1)).filter((i) => i >= 0));
    const allFound = [...errorIndices].every((i) => selected.has(i)) && [...selected].every((i) => errorIndices.has(i));
    allFound ? playCorrect() : playWrong();
    onComplete?.();
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        🔍 {data.prompt}
      </p>

      <div className="space-y-3 mb-5">
        {data.statements.map((stmt, i) => {
          const isSelected = selected.has(i);
          let borderClass = "";
          let borderStyle: React.CSSProperties = { borderColor: "var(--l-game-card-border)", background: "var(--l-game-card)" };
          let iconEl = null;

          if (submitted) {
            if (!stmt.is_correct) {
              // This IS an error — should be selected
              borderStyle = isSelected
                ? { borderColor: "var(--l-correct-border)", background: "var(--l-correct-bg)" }
                : { borderColor: "var(--l-wrong-border)", background: "var(--l-wrong-bg)" };
              iconEl = isSelected ? (
                <span className="font-bold text-sm" style={{ color: "var(--l-correct-text)" }}>✓ Found it!</span>
              ) : (
                <span className="font-bold text-sm" style={{ color: "var(--l-wrong-text)" }}>← Missed this one</span>
              );
            } else {
              // This is correct — should NOT be selected
              borderStyle = isSelected
                ? { borderColor: "var(--l-wrong-border)", background: "var(--l-wrong-bg)" }
                : { borderColor: "var(--l-correct-border)", background: "var(--l-correct-bg)" };
              iconEl = isSelected ? (
                <span className="font-bold text-sm" style={{ color: "var(--l-wrong-text)" }}>✗ This one is actually correct</span>
              ) : (
                <span className="font-bold text-sm" style={{ color: "var(--l-correct-text)" }}>✓ Correct</span>
              );
            }
          } else if (isSelected) {
            borderStyle = { borderColor: "var(--l-wrong-border)", background: "var(--l-wrong-bg)" };
            borderClass = "shadow-sm";
          }

          return (
            <div key={i}>
              <button
                onClick={() => toggleSelect(i)}
                disabled={submitted}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${borderClass} ${
                  !submitted ? "cursor-pointer" : ""
                }`}
                style={borderStyle}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[15px] font-medium flex-1" style={{ color: "var(--l-text)" }}>{stmt.text}</p>
                  <div className="shrink-0">
                    {!submitted && isSelected && (
                      <span className="text-lg" style={{ color: "var(--l-wrong-text)" }}>✋</span>
                    )}
                    {iconEl}
                  </div>
                </div>
              </button>

              {/* Show explanation after submit */}
              <AnimatePresence>
                {submitted && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="pl-4 mt-1 mb-2 overflow-hidden"
                  >
                    <p className="text-xs italic py-1 pl-3" style={{ color: "var(--l-text2)", borderLeft: "2px solid var(--l-game-card-border)" }}>
                      {stmt.explanation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={selected.size === 0}
          className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
            selected.size > 0
              ? "shadow-md"
              : "cursor-not-allowed"
          }`}
          style={{ background: selected.size > 0 ? "var(--l-wrong-text)" : "var(--l-game-card)", color: selected.size > 0 ? "var(--l-btn-primary-text)" : "var(--l-text4)", border: selected.size > 0 ? undefined : "1px solid var(--l-game-card-border)" }}
        >
          Submit ({selected.size} selected) ✓
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm font-bold mt-2" style={{ color: "var(--l-correct-text)" }}
        >
          Keep reading to learn more ↓
        </motion.div>
      )}
    </div>
  );
}
