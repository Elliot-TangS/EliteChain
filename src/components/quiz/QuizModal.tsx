"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import type { QuizSet, QuizQuestion } from "@/types/immersive-content";

interface QuizModalProps {
  quiz: QuizSet;
  onClose: () => void;
}

const KAHOOT_COLORS = ["#E21B3C", "#1368CE", "#D89E00", "#26890C"];
const KAHOOT_ICONS = ["▲", "◆", "●", "■"];

interface QuizResult {
  questionIndex: number;
  correct: boolean;
  timeTaken: number;
  pointsEarned: number;
}

export default function QuizModal({ quiz, onClose }: QuizModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<"playing" | "correct" | "wrong" | "results">("playing");
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [startTime, setStartTime] = useState(Date.now());

  const currentQ = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;

  // Initialize timer for current question
  useEffect(() => {
    if (status !== "playing") return;
    const limit = currentQ.type === "multiple_choice" ? currentQ.time_limit : 20;
    setTimeLeft(limit);
    setStartTime(Date.now());
  }, [currentIndex, status, currentQ]);

  // Countdown timer
  useEffect(() => {
    if (status !== "playing" || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          // Time's up — count as wrong
          handleAnswer(-1);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, timeLeft]);

  const handleAnswer = useCallback((answerIndex: number) => {
    if (status !== "playing") return;

    const timeTaken = (Date.now() - startTime) / 1000;
    let isCorrect = false;

    if (currentQ.type === "multiple_choice") {
      isCorrect = answerIndex === currentQ.correct;
    } else if (currentQ.type === "true_false") {
      isCorrect = (answerIndex === 0) === currentQ.correct; // 0 = True, 1 = False
    }

    setSelectedAnswer(answerIndex);

    let pointsEarned = 0;
    if (isCorrect) {
      pointsEarned = currentQ.points;
      // Speed bonus
      if (timeTaken < 5) pointsEarned += 20;
      // Streak bonus
      pointsEarned += streak * 10;

      setTotalPoints((p) => p + pointsEarned);
      setStreak((s) => {
        const newStreak = s + 1;
        setMaxStreak((m) => Math.max(m, newStreak));
        return newStreak;
      });
      setStatus("correct");
    } else {
      setStreak(0);
      setStatus("wrong");
    }

    setResults((prev) => [
      ...prev,
      { questionIndex: currentIndex, correct: isCorrect, timeTaken, pointsEarned },
    ]);

    // Auto-advance after feedback
    setTimeout(() => {
      if (currentIndex < totalQuestions - 1) {
        setCurrentIndex((i) => i + 1);
        setStatus("playing");
        setSelectedAnswer(null);
      } else {
        setStatus("results");
        // Confetti on results
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.4 } });
      }
    }, isCorrect ? 1500 : 2500);
  }, [status, startTime, currentQ, streak, currentIndex, totalQuestions]);

  const handleRetry = () => {
    setCurrentIndex(0);
    setStatus("playing");
    setTotalPoints(0);
    setStreak(0);
    setMaxStreak(0);
    setResults([]);
    setSelectedAnswer(null);
  };

  // Timer percentage for the bar
  const maxTime = currentQ.type === "multiple_choice" ? currentQ.time_limit : 20;
  const timerPercent = (timeLeft / maxTime) * 100;

  // ====================== RESULTS SCREEN ======================
  if (status === "results") {
    const correctCount = results.filter((r) => r.correct).length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    const fastestTime = Math.min(...results.filter((r) => r.correct).map((r) => r.timeTaken), 999);

    return (
      <div className="fixed inset-0 z-[100] bg-gradient-to-b from-[#1a1127] to-[#2d1b4e] flex items-center justify-center font-sans">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-lg mx-4 text-center"
        >
          <h2 className="text-3xl font-bold text-white mb-2">🏆 Quiz Complete!</h2>

          {/* Score circle */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="w-32 h-32 mx-auto my-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex flex-col items-center justify-center shadow-xl"
          >
            <span className="text-4xl font-bold text-white">{correctCount}/{totalQuestions}</span>
            <span className="text-sm font-medium text-white/80">{percentage}%</span>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-white/10 backdrop-blur rounded-xl p-3">
              <p className="text-2xl font-bold text-amber-400">⭐ {totalPoints}</p>
              <p className="text-xs text-white/60">Total Points</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-3">
              <p className="text-2xl font-bold text-orange-400">🔥 {maxStreak}</p>
              <p className="text-xs text-white/60">Best Streak</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-3">
              <p className="text-2xl font-bold text-cyan-400">⏱️ {fastestTime < 999 ? `${fastestTime.toFixed(1)}s` : "-"}</p>
              <p className="text-xs text-white/60">Fastest Answer</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-3">
              <p className="text-2xl font-bold text-emerald-400">📊 {percentage}%</p>
              <p className="text-xs text-white/60">Accuracy</p>
            </div>
          </div>

          {/* Per-question review */}
          <div className="bg-white/5 rounded-xl p-4 mb-6 text-left max-h-40 overflow-y-auto">
            {results.map((r, i) => {
              const q = quiz.questions[i];
              return (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <span className={`text-sm ${r.correct ? "text-emerald-400" : "text-red-400"}`}>
                    {r.correct ? "✅" : "❌"}
                  </span>
                  <span className="text-sm text-white/80 flex-1 truncate">
                    Q{i + 1}: {q.question.slice(0, 50)}...
                  </span>
                  <span className="text-xs text-white/50">
                    {r.correct ? `+${r.pointsEarned}` : "+0"} · {r.timeTaken.toFixed(1)}s
                  </span>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleRetry}
              className="px-6 py-3 rounded-full bg-white/10 text-white font-bold hover:bg-white/20 transition-all"
            >
              🔄 Retry
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-brand-coral-500 to-orange-500 text-white font-bold hover:shadow-lg transition-all"
            >
              Continue ➡️
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ====================== PLAYING / FEEDBACK SCREEN ======================
  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-b from-[#1a1127] to-[#2d1b4e] flex flex-col font-sans">
      {/* Top bar */}
      <div className="p-4 flex items-center justify-between">
        <span className="text-white/60 text-sm font-bold">
          Q{currentIndex + 1} / {totalQuestions}
        </span>
        <div className="flex items-center gap-4">
          <span className="text-amber-400 font-bold text-sm">🏆 {totalPoints}</span>
          {streak > 0 && (
            <motion.span
              key={streak}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              className="text-orange-400 font-bold text-sm"
            >
              🔥 {streak}
            </motion.span>
          )}
        </div>
      </div>

      {/* Timer bar */}
      <div className="w-full h-2 bg-white/10 px-4">
        <motion.div
          className={`h-full rounded-full ${timerPercent > 30 ? "bg-brand-coral-500" : "bg-red-500"}`}
          animate={{ width: `${timerPercent}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <div className="text-center py-1">
        <span className={`text-sm font-bold ${timeLeft <= 5 ? "text-red-400 animate-pulse" : "text-white/50"}`}>
          ⏱️ {timeLeft}s
        </span>
      </div>

      {/* Question area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <AnimatePresence mode="wait">
          {status === "playing" && (
            <motion.div
              key={`q-${currentIndex}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-xl"
            >
              {/* Question */}
              <div className="bg-white/10 backdrop-blur rounded-2xl p-6 mb-8">
                <h3 className="text-xl md:text-2xl font-bold text-white text-center leading-snug">
                  {currentQ.question}
                </h3>
              </div>

              {/* Options */}
              {currentQ.type === "multiple_choice" && (
                <div className="grid grid-cols-2 gap-3">
                  {currentQ.options.map((option, i) => (
                    <button
                      key={i}
                      onClick={() => handleAnswer(i)}
                      className="p-5 rounded-xl text-white font-bold text-[15px] text-left flex items-center gap-3 hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all shadow-lg"
                      style={{ backgroundColor: KAHOOT_COLORS[i] }}
                    >
                      <span className="text-xl opacity-60">{KAHOOT_ICONS[i]}</span>
                      <span className="flex-1">{option}</span>
                    </button>
                  ))}
                </div>
              )}

              {currentQ.type === "true_false" && (
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleAnswer(0)}
                    className="p-6 rounded-xl text-white font-bold text-xl text-center hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all shadow-lg"
                    style={{ backgroundColor: KAHOOT_COLORS[2] }}
                  >
                    ✅ True
                  </button>
                  <button
                    onClick={() => handleAnswer(1)}
                    className="p-6 rounded-xl text-white font-bold text-xl text-center hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all shadow-lg"
                    style={{ backgroundColor: KAHOOT_COLORS[0] }}
                  >
                    ❌ False
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Correct feedback */}
          {status === "correct" && (
            <motion.div
              key="correct"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="text-6xl mb-4"
              >
                ✅
              </motion.div>
              <h3 className="text-3xl font-bold text-emerald-400 mb-2">Nice!</h3>
              <p className="text-amber-400 font-bold text-lg mb-3">
                +{results[results.length - 1]?.pointsEarned || 0} points
                {streak > 1 && <span className="ml-2">🔥 {streak} streak!</span>}
              </p>
              <p className="text-white/60 text-sm max-w-md mx-auto">
                {currentQ.explanation}
              </p>
            </motion.div>
          )}

          {/* Wrong feedback */}
          {status === "wrong" && (
            <motion.div
              key="wrong"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="text-6xl mb-4"
              >
                ❌
              </motion.div>
              <h3 className="text-3xl font-bold text-red-400 mb-3">Almost!</h3>
              {currentQ.type === "multiple_choice" && (
                <p className="text-white/80 font-bold mb-2">
                  Correct answer: {currentQ.options[currentQ.correct]}
                </p>
              )}
              {currentQ.type === "true_false" && (
                <p className="text-white/80 font-bold mb-2">
                  Correct answer: {currentQ.correct ? "True" : "False"}
                </p>
              )}
              <p className="text-white/60 text-sm max-w-md mx-auto">
                {currentQ.explanation}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
