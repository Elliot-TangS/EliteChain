"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { DailyChallenge } from "@/types/immersive-content";
import { playCorrect, playWrong } from "@/lib/game-sounds";

interface DailyChallengeGameProps {
  data: DailyChallenge;
  onComplete?: () => void;
}

const DIFFICULTY_CONFIG = {
  easy: { label: "Easy", style: { background: "var(--l-correct-bg)", color: "var(--l-correct-text)", borderColor: "var(--l-correct-border)" } },
  medium: { label: "Medium", style: { background: "var(--l-warn-bg)", color: "var(--l-warn-label)", borderColor: "var(--l-warn-border)" } },
  hard: { label: "Hard", style: { background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)", borderColor: "var(--l-wrong-border)" } },
};

export default function DailyChallengeGame({ data, onComplete }: DailyChallengeGameProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  const difficulty = DIFFICULTY_CONFIG[data.difficulty];

  const handleSelect = (index: number) => {
    if (answered) return;
    setSelected(index);
    setAnswered(true);
    index === data.correct ? playCorrect() : playWrong();
    setTimeout(() => {
      onComplete?.();
    }, 1200);
  };

  const isCorrect = selected === data.correct;

  return (
    <div className="my-8 bg-[var(--l-game-bg)] rounded-2xl border border-[var(--l-game-border)] p-6 relative overflow-hidden">
      {/* Star decorations — pure CSS shapes */}
      <div className="absolute top-3 right-3 w-4 h-4 rotate-45" style={{ background: "var(--l-accent-text)", opacity: 0.4 }} />
      <div className="absolute top-6 right-8 w-2.5 h-2.5 rotate-45" style={{ background: "var(--l-accent-text)", opacity: 0.3 }} />
      <div className="absolute bottom-4 left-4 w-3 h-3 rotate-45" style={{ background: "var(--l-accent-text)", opacity: 0.3 }} />
      <div className="absolute top-10 left-6 w-2 h-2 rotate-45" style={{ background: "var(--l-accent-text)", opacity: 0.4 }} />

      {/* Banner */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          {/* Streak decoration — stacked CSS diamonds */}
          <div className="flex items-center gap-0.5">
            <div className="w-2 h-2 rotate-45" style={{ background: "var(--l-accent-text)" }} />
            <div className="w-2.5 h-2.5 rotate-45" style={{ background: "var(--l-accent-solid)" }} />
            <div className="w-2 h-2 rotate-45" style={{ background: "var(--l-accent-text)" }} />
          </div>
          <span className="text-sm font-bold">Daily Challenge</span>
        </div>
        <span
          className="text-xs font-bold px-2.5 py-0.5 rounded-full border"
          style={difficulty.style}
        >
          {difficulty.label}
        </span>
      </div>

      <p className="text-[13px] text-[var(--l-text2)] mb-3 italic">{data.prompt}</p>
      <h4 className="text-lg font-bold text-[var(--l-text)] mb-5">{data.question}</h4>

      {/* Options */}
      <div className="space-y-3">
        {data.options.map((option, i) => {
          let optionStyle = "border-[var(--l-game-card-border)] bg-[var(--l-game-card)] hover:border-[var(--l-border-strong)] hover:bg-[var(--l-game-card-hover)]";
          let optionColorStyle: React.CSSProperties = {};

          if (answered) {
            if (i === data.correct) {
              optionStyle = "";
              optionColorStyle = { borderColor: "var(--l-correct-border)", background: "var(--l-correct-bg)" };
            } else if (i === selected && i !== data.correct) {
              optionStyle = "";
              optionColorStyle = { borderColor: "var(--l-wrong-border)", background: "var(--l-wrong-bg)" };
            } else {
              optionStyle = "border-[var(--l-game-card-border)] bg-[var(--l-game-card)] opacity-50";
            }
          }

          const shouldShake = answered && i === selected && i !== data.correct;

          return (
            <motion.button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={answered}
              animate={shouldShake ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : {}}
              transition={shouldShake ? { duration: 0.5, ease: "easeInOut" } : {}}
              style={optionColorStyle}
              className={`w-full p-4 rounded-xl border-2 flex items-center gap-3 text-left transition-all cursor-pointer ${optionStyle} ${
                answered ? "cursor-default" : ""
              }`}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0" style={{ background: "var(--l-accent-bg)", color: "var(--l-accent-text)" }}>
                {String.fromCharCode(65 + i)}
              </div>
              <span className="font-medium text-[var(--l-text)] text-[15px]">{option}</span>
              {answered && i === data.correct && (
                <span className="ml-auto font-bold text-sm shrink-0" style={{ color: "var(--l-correct-text)" }}>Correct</span>
              )}
              {answered && i === selected && i !== data.correct && (
                <span className="ml-auto font-bold text-sm shrink-0" style={{ color: "var(--l-wrong-text)" }}>Wrong</span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Explanation */}
      {answered && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="overflow-hidden"
        >
          <div className="mt-5 p-4 rounded-xl bg-[var(--l-game-card)] border border-[var(--l-game-card-border)]">
            <p className="text-sm font-bold mb-1">
              {isCorrect ? "Nice work!" : "Not quite — here's why:"}
            </p>
            <p className="text-[14px] text-[var(--l-text2)] leading-relaxed">{data.explanation}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
