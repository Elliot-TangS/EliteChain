"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playCorrect, playWrong, playComplete, playStreak } from "@/lib/game-sounds";
import type { SpeedRound as SpeedRoundData } from "@/types/immersive-content";

interface SpeedRoundProps {
  data: SpeedRoundData;
  onComplete?: () => void;
}

export default function SpeedRound({ data, onComplete }: SpeedRoundProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(boolean | "timeout")[]>([]);
  const [timeLeft, setTimeLeft] = useState(data.time_per_question);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const current = data.questions[currentIndex];
  const isActive = !finished && currentIndex < data.questions.length;

  const advance = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (currentIndex + 1 >= data.questions.length) {
      setFinished(true);
      playComplete();
      onComplete?.();
    } else {
      setCurrentIndex((i) => i + 1);
      setTimeLeft(data.time_per_question);
    }
  }, [currentIndex, data.questions.length, data.time_per_question, onComplete]);

  // Timer
  useEffect(() => {
    if (!isActive) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setAnswers((a) => [...a, "timeout"]);
          setStreak(0);
          playWrong();
          setTimeout(advance, 400);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [currentIndex, isActive, advance]);

  const handleAnswer = (answer: boolean) => {
    if (!isActive || timeLeft === 0) return;
    if (timerRef.current) clearInterval(timerRef.current);
    const isCorrect = answer === current.answer;
    if (isCorrect) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      newStreak >= 3 ? playStreak() : playCorrect();
    } else {
      setStreak(0);
      playWrong();
    }
    setAnswers((a) => [...a, isCorrect]);
    setTimeout(advance, 600);
  };

  const correctCount = answers.filter((a) => a === true).length;
  const timerPct = (timeLeft / data.time_per_question) * 100;

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-bold flex items-center gap-2" style={{ color: "var(--l-text)" }}>
          ⚡ Speed Round
        </p>
        {isActive && (
          <span className="text-xs font-bold px-2 py-1 rounded-lg" style={{ background: "var(--l-game-card)", color: "var(--l-text2)" }}>
            {currentIndex + 1}/{data.questions.length}
          </span>
        )}
      </div>

      {isActive && (
        <>
          {/* Timer bar */}
          <div className="w-full h-1.5 rounded-full mb-5 overflow-hidden" style={{ background: "var(--l-game-card)" }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: timerPct > 30 ? "var(--l-concept-accent)" : "var(--l-wrong-text)", width: `${timerPct}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Streak indicator */}
          {streak >= 2 && (
            <motion.p
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center text-xs font-bold mb-3"
              style={{ color: "var(--l-concept-accent)" }}
            >
              🔥 {streak} streak!
            </motion.p>
          )}

          {/* Question */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25 }}
            >
              <div className="rounded-xl p-5 mb-5 text-center" style={{ background: "var(--l-game-card)", border: "1px solid var(--l-game-card-border)" }}>
                <p className="text-[15px] font-medium" style={{ color: "var(--l-text)" }}>{current.statement}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleAnswer(true)}
                  className="py-4 rounded-xl font-bold text-sm transition-all hover:shadow-md"
                  style={{ background: "var(--l-correct-bg)", color: "var(--l-correct-text)", border: "2px solid var(--l-correct-border)" }}
                >
                  ✓ True
                </button>
                <button
                  onClick={() => handleAnswer(false)}
                  className="py-4 rounded-xl font-bold text-sm transition-all hover:shadow-md"
                  style={{ background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)", border: "2px solid var(--l-wrong-border)" }}
                >
                  ✗ False
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </>
      )}

      {/* Results */}
      {finished && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-4">
            <p className="text-2xl font-bold mb-1" style={{ color: "var(--l-text)" }}>
              {correctCount}/{data.questions.length}
            </p>
            <p className="text-sm" style={{ color: "var(--l-text2)" }}>
              {correctCount === data.questions.length ? "Perfect speed round!" : "Good effort!"}
            </p>
          </div>

          <div className="space-y-2">
            {data.questions.map((q, i) => {
              const result = answers[i];
              const isCorrect = result === true;
              return (
                <div
                  key={i}
                  className="rounded-lg p-3 text-xs"
                  style={{
                    background: result === "timeout" ? "var(--l-game-card)" : isCorrect ? "var(--l-correct-bg)" : "var(--l-wrong-bg)",
                    border: `1px solid ${result === "timeout" ? "var(--l-game-card-border)" : isCorrect ? "var(--l-correct-border)" : "var(--l-wrong-border)"}`,
                  }}
                >
                  <p className="font-medium mb-1" style={{ color: "var(--l-text)" }}>{q.statement}</p>
                  <p style={{ color: "var(--l-text3)" }}>
                    {result === "timeout" ? "⏰ Timed out" : isCorrect ? "✓ Correct" : "✗ Wrong"} — {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
