"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playClick, playCorrect, playComplete } from "@/lib/game-sounds";
import type { ExplainBack as ExplainBackData } from "@/types/immersive-content";

interface ExplainBackProps {
  data: ExplainBackData;
  onComplete?: () => void;
}

export default function ExplainBack({ data, onComplete }: ExplainBackProps) {
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [matchedPoints, setMatchedPoints] = useState<boolean[]>([]);

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const meetsMinWords = wordCount >= (data.min_words || 20);

  const handleSubmit = () => {
    if (!meetsMinWords) return;
    playClick();

    // Client-side scoring: check which key points are mentioned
    const lower = text.toLowerCase();
    const matched = data.expected_key_points.map((point) => {
      const keywords = point.toLowerCase().split(/[\s/]+/).filter((w) => w.length > 3);
      return keywords.some((kw) => lower.includes(kw));
    });
    setMatchedPoints(matched);

    const pointScore = matched.filter(Boolean).length * (data.scoring?.per_key_point || 25);
    const clarityBonus = wordCount > (data.min_words || 20) * 1.5 ? (data.scoring?.clarity_bonus || 10) : 0;
    const analogyBonus = /like|similar|imagine|think of|as if/i.test(text) ? (data.scoring?.analogy_bonus || 15) : 0;
    const total = Math.min(100, pointScore + clarityBonus + analogyBonus);

    setScore(total);
    setSubmitted(true);
    total >= 50 ? playCorrect() : playClick();
    setTimeout(() => { playComplete(); onComplete?.(); }, 600);
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        💬 Explain in Your Own Words
      </p>

      <div className="rounded-xl p-4 mb-4" style={{ background: "var(--l-game-card)", border: "1px solid var(--l-game-card-border)" }}>
        <p className="text-[15px] font-medium" style={{ color: "var(--l-text)" }}>{data.prompt}</p>
      </div>

      {!submitted ? (
        <>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your explanation here..."
            rows={5}
            className="w-full rounded-xl p-4 text-sm resize-none outline-none transition-colors mb-3"
            style={{
              background: "var(--l-game-card)",
              color: "var(--l-text)",
              border: "2px solid var(--l-game-card-border)",
            }}
          />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs" style={{ color: meetsMinWords ? "var(--l-correct-text)" : "var(--l-text3)" }}>
              {wordCount} words {!meetsMinWords && `(min ${data.min_words || 20})`}
            </span>
          </div>
          <button
            onClick={handleSubmit}
            disabled={!meetsMinWords}
            className="w-full py-3 rounded-xl font-bold text-sm transition-all"
            style={{
              background: meetsMinWords ? "var(--l-concept-accent)" : "var(--l-game-card)",
              color: meetsMinWords ? "var(--l-btn-primary-text)" : "var(--l-text4)",
              border: meetsMinWords ? undefined : "1px solid var(--l-game-card-border)",
            }}
          >
            Submit Explanation ✓
          </button>
        </>
      ) : (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-center mb-4">
              <p className="text-3xl font-bold mb-1" style={{ color: "var(--l-text)" }}>{score}/100</p>
              <p className="text-sm" style={{ color: "var(--l-text2)" }}>
                {score >= 75 ? "Excellent explanation!" : score >= 50 ? "Good understanding!" : "Keep studying this concept"}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold mb-2" style={{ color: "var(--l-text2)" }}>Key points covered:</p>
              {data.expected_key_points.map((point, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-lg p-2 text-xs"
                  style={{
                    background: matchedPoints[i] ? "var(--l-correct-bg)" : "var(--l-game-card)",
                    border: `1px solid ${matchedPoints[i] ? "var(--l-correct-border)" : "var(--l-game-card-border)"}`,
                  }}
                >
                  <span>{matchedPoints[i] ? "✓" : "○"}</span>
                  <span style={{ color: "var(--l-text)" }}>{point}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
