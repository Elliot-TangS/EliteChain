"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { playClick } from "@/lib/game-sounds";
import type { QuickPoll as QuickPollData } from "@/types/immersive-content";

interface QuickPollProps {
  data: QuickPollData;
  onComplete?: () => void;
}

const POLL_COLORS = ["#E21B3C", "#1368CE", "#D89E00", "#26890C", "#8B5CF6", "#EC4899"];

export default function QuickPoll({ data, onComplete }: QuickPollProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleVote = (index: number) => {
    if (showResults) return;
    playClick();
    setSelected(index);
    // Small delay, then reveal results
    setTimeout(() => {
      setShowResults(true);
      onComplete?.();
    }, 400);
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-1 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        💬 Quick Poll
      </p>
      <p className="text-[15px] font-medium mb-5 italic" style={{ color: "var(--l-text2)" }}>
        No right or wrong — see what others think
      </p>
      <h4 className="text-lg font-bold mb-5" style={{ color: "var(--l-text)" }}>{data.question}</h4>

      {!showResults ? (
        <div className="space-y-3">
          {data.options.map((option, i) => (
            <button
              key={i}
              onClick={() => handleVote(i)}
              className={`w-full p-4 rounded-xl border-2 flex items-center gap-3 text-left transition-all ${
                selected === i
                  ? "shadow-sm scale-[1.01]"
                  : "border-[var(--l-game-card-border)] bg-[var(--l-game-card)] hover:bg-[var(--l-game-card-hover)]"
              }`}
              style={selected === i ? { borderColor: "var(--l-selected-border)", background: "var(--l-selected-bg)" } : undefined}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{ backgroundColor: POLL_COLORS[i % POLL_COLORS.length] }}
              >
                {String.fromCharCode(65 + i)}
              </div>
              <span className="font-bold text-[15px]" style={{ color: "var(--l-text)" }}>{option}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: "var(--l-text2)" }}>
            📊 What other learners chose:
          </p>
          {data.community_results.map((result, i) => {
            const isUserChoice = data.options[selected!] === result.option;
            return (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm font-bold w-24 shrink-0 truncate" style={{ color: "var(--l-text)" }}>
                  {result.option}
                </span>
                <div className="flex-1 rounded-full h-8 overflow-hidden relative" style={{ background: "var(--l-game-bg)" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.percentage}%` }}
                    transition={{ duration: 0.8, delay: i * 0.15, ease: "easeOut" }}
                    className="h-full rounded-full flex items-center justify-end pr-3"
                    style={{ backgroundColor: POLL_COLORS[i % POLL_COLORS.length] + "CC" }}
                  >
                    <span className="text-white text-xs font-bold">{result.percentage}%</span>
                  </motion.div>
                </div>
                {isUserChoice && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full shrink-0" style={{ color: "var(--l-selected-text)", background: "var(--l-selected-bg)" }}>
                    You
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
