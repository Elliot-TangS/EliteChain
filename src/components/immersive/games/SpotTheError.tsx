"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
    onComplete?.();
  };

  return (
    <div className="my-8 bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl border border-rose-100 p-6">
      <p className="text-sm font-bold text-gray-700 mb-5 flex items-center gap-2">
        🔍 {data.prompt}
      </p>

      <div className="space-y-3 mb-5">
        {data.statements.map((stmt, i) => {
          const isSelected = selected.has(i);
          let borderClass = "border-gray-200 bg-white";
          let iconEl = null;

          if (submitted) {
            if (!stmt.is_correct) {
              // This IS an error — should be selected
              borderClass = isSelected
                ? "border-emerald-400 bg-emerald-50"
                : "border-red-300 bg-red-50";
              iconEl = isSelected ? (
                <span className="text-emerald-600 font-bold text-sm">✓ Found it!</span>
              ) : (
                <span className="text-red-500 font-bold text-sm">← Missed this one</span>
              );
            } else {
              // This is correct — should NOT be selected
              borderClass = isSelected
                ? "border-red-400 bg-red-50"
                : "border-emerald-300 bg-emerald-50";
              iconEl = isSelected ? (
                <span className="text-red-500 font-bold text-sm">✗ This one is actually correct</span>
              ) : (
                <span className="text-emerald-600 font-bold text-sm">✓ Correct</span>
              );
            }
          } else if (isSelected) {
            borderClass = "border-rose-400 bg-rose-50 shadow-sm";
          }

          return (
            <div key={i}>
              <button
                onClick={() => toggleSelect(i)}
                disabled={submitted}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${borderClass} ${
                  !submitted ? "hover:border-rose-300 cursor-pointer" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[15px] font-medium text-gray-800 flex-1">{stmt.text}</p>
                  <div className="shrink-0">
                    {!submitted && isSelected && (
                      <span className="text-rose-500 text-lg">✋</span>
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
                    <p className="text-xs text-gray-600 italic py-1 border-l-2 border-gray-200 pl-3">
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
              ? "bg-rose-600 text-white hover:bg-rose-700 shadow-md"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          Submit ({selected.size} selected) ✓
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm font-bold text-emerald-600 mt-2"
        >
          Keep reading to learn more ↓
        </motion.div>
      )}
    </div>
  );
}
