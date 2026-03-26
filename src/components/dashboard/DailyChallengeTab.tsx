"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, Clock, Trophy } from "lucide-react";
import { GLASS, glassStyle, fadeInUp, staggerContainer, viewportOnce } from "@/lib/motion-variants";

interface ChallengeQuestion {
  id: string;
  question_text: string;
  correct_answer: string;
  explanation: string;
  section_id: string;
  options?: string[];
}

export default function DailyChallengeTab() {
  const [questions, setQuestions] = useState<ChallengeQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [streakDays, setStreakDays] = useState<string[]>([]);
  const [history, setHistory] = useState<{ date: string; xp: number; quizzes: number }[]>([]);

  const loadChallenge = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch due review items as daily challenge questions
      const res = await fetch("/api/review/due?limit=5");
      const data = await res.json();
      const items = (data.items || []).slice(0, 5);

      // Convert wrong_answers to challenge format
      const qs: ChallengeQuestion[] = items.map((item: {
        id: string;
        question_text: string;
        correct_answer: string;
        explanation: string;
        section_id: string;
        user_answer: string;
      }) => ({
        id: item.id,
        question_text: item.question_text,
        correct_answer: item.correct_answer,
        explanation: item.explanation,
        section_id: item.section_id,
        // Generate simple options from correct + wrong answer
        options: shuffleArray([item.correct_answer, item.user_answer || "None of the above", "Not sure", "All of the above"]),
      }));

      setQuestions(qs);

      // Load streak calendar
      const streakRes = await fetch("/api/stats/overview");
      const streakData = await streakRes.json();
      if (streakData.heatmap) {
        const hm = streakData.heatmap as { date: string; xp: number; quizzes?: number }[];
        setStreakDays(hm.filter((d) => d.xp > 0).map((d) => d.date));
        // Build history from last 14 active days
        setHistory(
          hm
            .filter((d) => d.xp > 0)
            .slice(-14)
            .reverse()
            .map((d) => ({ date: d.date, xp: d.xp, quizzes: d.quizzes ?? 0 }))
        );
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { loadChallenge(); }, [loadChallenge]);

  const handleAnswer = (answer: string) => {
    if (showResult) return;
    setSelectedAnswer(answer);
    setShowResult(true);

    const isCorrect = answer === questions[currentIdx].correct_answer;
    if (isCorrect) setScore((s) => s + 1);

    // Report review completion
    fetch("/api/review/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wrongAnswerId: questions[currentIdx].id, correct: isCorrect }),
    }).catch(() => {});

    setTimeout(() => {
      if (currentIdx < questions.length - 1) {
        setCurrentIdx((i) => i + 1);
        setSelectedAnswer(null);
        setShowResult(false);
      } else {
        setCompleted(true);
      }
    }, 1500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--a-text2)" }} />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <motion.div
        className={`${GLASS} p-12 text-center`}
        style={glassStyle}
        initial="hidden" animate="visible" variants={fadeInUp}
      >
        <p className="text-4xl mb-3">&#127919;</p>
        <p className="font-semibold mb-1" style={{ color: "var(--a-text)" }}>No challenge available</p>
        <p className="text-sm" style={{ color: "var(--a-text2)" }}>Complete some quizzes first to unlock daily challenges.</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="max-w-xl mx-auto"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {/* Calendar strip */}
      <motion.div
        className={`${GLASS} p-4 mb-6`}
        style={glassStyle}
        variants={fadeInUp}
      >
        <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--a-text)" }}>This Month</h3>
        <div className="flex flex-wrap gap-1.5">
          {generateMonthDays().map((day, i) => {
            const isActive = streakDays.includes(day);
            const isToday = day === new Date().toISOString().split("T")[0];
            return (
              <div
                key={i}
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-medium ${
                  isToday ? "ring-2 ring-indigo-400" : ""
                } ${isActive ? "bg-indigo-500 text-white" : ""}`}
                style={!isActive ? { background: "var(--a-bg-el)", color: "var(--a-text2)" } : undefined}
              >
                {new Date(day).getDate()}
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Challenge */}
      {completed ? (
        <motion.div
          className={`${GLASS} p-8 text-center`}
          style={glassStyle}
          variants={fadeInUp}
        >
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="font-display font-bold text-xl mb-1" style={{ color: "var(--a-text)" }}>Challenge Complete!</h3>
          <p className="text-sm mb-4" style={{ color: "var(--a-text2)" }}>
            You scored {score}/{questions.length} today.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium" style={{ background: "color-mix(in srgb, #6366F1 8%, var(--a-bg-card))", color: "#6366F1" }}>
            +{score * 15} XP earned
          </div>
        </motion.div>
      ) : (
        <motion.div
          className={`${GLASS} p-6`}
          style={{ ...glassStyle, borderTop: "2px solid #6366F1" }}
          variants={fadeInUp}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium" style={{ color: "var(--a-text2)" }}>
              Question {currentIdx + 1} of {questions.length}
            </span>
            <span className="text-xs font-medium text-indigo-500">{score} correct</span>
          </div>

          <p className="font-medium mb-4" style={{ color: "var(--a-text)" }}>{questions[currentIdx].question_text}</p>

          <div className="space-y-2">
            {(questions[currentIdx].options || []).map((opt, i) => {
              const isCorrectShown = showResult && opt === questions[currentIdx].correct_answer;
              const isWrongShown = showResult && opt === selectedAnswer && opt !== questions[currentIdx].correct_answer;
              let cls = "";
              let optStyle: React.CSSProperties = glassStyle;
              if (isCorrectShown) {
                cls = "bg-emerald-50 text-emerald-700 ring-2 ring-emerald-400";
                optStyle = {};
              } else if (isWrongShown) {
                cls = "bg-red-50 text-red-700 ring-2 ring-red-400";
                optStyle = {};
              }
              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt)}
                  disabled={showResult}
                  className={`w-full p-3 ${GLASS} text-sm font-medium text-left cursor-pointer disabled:cursor-default ${cls}`}
                  style={optStyle}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {showResult && (
            <p className="text-xs mt-3" style={{ color: "var(--a-text2)" }}>{questions[currentIdx].explanation}</p>
          )}

          {/* Progress dots */}
          <div className="flex items-center justify-center gap-1.5 mt-6">
            {questions.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full ${
                  i < currentIdx ? "bg-indigo-400" : i === currentIdx ? "bg-indigo-600" : ""
                }`}
                style={i >= currentIdx && i !== currentIdx ? { background: "var(--a-progress-track)" } : undefined}
              />
            ))}
          </div>
        </motion.div>
      )}

      {/* History */}
      {history.length > 0 && (
        <motion.div
          className={`${GLASS} p-4 mt-6`}
          style={glassStyle}
          variants={fadeInUp}
        >
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--a-text)" }}>
            <Clock className="w-4 h-4" style={{ color: "var(--a-text2)" }} />
            Recent Activity
          </h3>
          <div className="space-y-2">
            {history.map((h) => (
              <div key={h.date} className="flex items-center justify-between py-2 last:border-0" style={{ borderBottomWidth: 1, borderBottomStyle: "solid", borderBottomColor: "var(--a-border)" }}>
                <div className="flex items-center gap-2">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-sm" style={{ color: "var(--a-text)" }}>{formatDate(h.date)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-indigo-500 font-medium">+{h.xp} XP</span>
                  {h.quizzes > 0 && (
                    <span className="text-xs" style={{ color: "var(--a-text2)" }}>{h.quizzes} quiz{h.quizzes > 1 ? "zes" : ""}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === today.toISOString().split("T")[0]) return "Today";
  if (dateStr === yesterday.toISOString().split("T")[0]) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function generateMonthDays(): string[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: string[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(new Date(year, month, d).toISOString().split("T")[0]);
  }
  return days;
}
