"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import type { ChallengeAFriend } from "@/types/immersive-content";
import { playCorrect, playWrong, playComplete } from "@/lib/game-sounds";

interface Props {
  data: ChallengeAFriend;
  onComplete?: () => void;
}

export default function ChallengeAFriendGame({ data, onComplete }: Props) {
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [finished, setFinished] = useState(false);
  const [copied, setCopied] = useState(false);
  const completedRef = useRef(false);

  const total = data.questions.length;
  const question = data.questions[currentQ];

  useEffect(() => {
    if (finished && !completedRef.current) {
      completedRef.current = true;
      playComplete();
      setTimeout(() => onComplete?.(), 1200);
    }
  }, [finished, onComplete]);

  const handleSelect = (optionIdx: number) => {
    if (showResult) return;
    setSelectedOption(optionIdx);
    setShowResult(true);

    const isCorrect = optionIdx === question.correct;
    if (isCorrect) {
      setScore((s) => s + 1);
      playCorrect();
    } else {
      playWrong();
    }

    setTimeout(() => {
      if (currentQ < total - 1) {
        setCurrentQ((q) => q + 1);
        setSelectedOption(null);
        setShowResult(false);
      } else {
        setFinished(true);
      }
    }, 1000);
  };

  const handleShare = async () => {
    const text = `I scored ${score}/${total} on "${data.prompt}" -- Can you beat my score?`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: do nothing
    }
  };

  const progress = finished ? 1 : currentQ / total;

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-4">
        {data.prompt}
      </p>

      {/* Progress bar */}
      <div className="w-full h-2 bg-[var(--l-game-card-hover)] rounded-full mb-5 overflow-hidden">
        <motion.div
          className="h-full rounded-full" style={{ background: "var(--l-accent-solid)" }}
          animate={{ width: `${progress * 100}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      {!finished ? (
        <div>
          {/* Question counter */}
          <p className="text-xs font-medium text-[var(--l-text2)] mb-2">
            Question {currentQ + 1} of {total}
          </p>

          {/* Question text */}
          <motion.p
            key={currentQ}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-sm font-semibold text-[var(--l-text)] mb-4"
          >
            {question.question}
          </motion.p>

          {/* Options */}
          <div className="space-y-2">
            {question.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === question.correct;
              const showCorrect = showResult && isCorrectOption;
              const showWrong = showResult && isSelected && !isCorrectOption;

              return (
                <motion.button
                  key={`${currentQ}-${idx}`}
                  onClick={() => handleSelect(idx)}
                  disabled={showResult}
                  whileHover={!showResult ? { scale: 1.01 } : {}}
                  whileTap={!showResult ? { scale: 0.99 } : {}}
                  className={`w-full p-3 rounded-xl border-2 text-sm font-semibold text-left transition-all cursor-pointer ${
                    showCorrect
                      ? ""
                      : showWrong
                      ? ""
                      : isSelected
                      ? ""
                      : "bg-[var(--l-game-card)] border-[var(--l-game-card-border)] hover:border-[var(--l-accent-border)]"
                  }`}
                  style={
                    showCorrect
                      ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                      : showWrong
                      ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                      : isSelected
                      ? { background: "var(--l-accent-bg)", borderColor: "var(--l-accent-border)", color: "var(--l-accent-text)" }
                      : { color: "var(--l-text2)" }
                  }
                >
                  {option}
                </motion.button>
              );
            })}
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="bg-[var(--l-game-card)] rounded-xl p-5 text-center" style={{ border: "1px solid var(--l-accent-border)" }}
        >
          <p className="text-sm font-bold text-[var(--l-text)] mb-2">
            Challenge Complete
          </p>

          <p className="text-3xl font-bold mb-1" style={{ color: "var(--l-accent-solid)" }}>
            {score}/{total}
          </p>
          <p className="text-xs text-[var(--l-text2)] mb-4">
            {score === total
              ? "Perfect score!"
              : score >= total * 0.7
              ? "Great job!"
              : "Keep learning!"}
          </p>

          <motion.button
            onClick={handleShare}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3 rounded-xl font-bold text-sm shadow-md cursor-pointer transition-colors"
            style={{ background: "var(--l-accent-solid)", color: "var(--l-btn-primary-text)" }}
          >
            {copied ? "Copied to clipboard!" : "Share Challenge"}
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}
