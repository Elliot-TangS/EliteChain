"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { GLASS, glassStyle } from "@/lib/motion-variants";

interface VariantQuestion {
  difficulty: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface WrongAnswer {
  id: string;
  question_text: string;
  question_type: string;
  correct_answer: string;
  user_answer: string;
  explanation: string;
  variant_questions: VariantQuestion[] | null;
  variant_status: string;
  review_count: number;
  section_id: string;
}

interface ReviewCardProps {
  item: WrongAnswer;
  onReviewComplete: (id: string) => void;
}

export default function ReviewCard({ item, onReviewComplete }: ReviewCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [variants, setVariants] = useState<VariantQuestion[] | null>(item.variant_questions);
  const [loadingVariants, setLoadingVariants] = useState(false);
  const [currentVariant, setCurrentVariant] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  const handleGenerateVariants = async () => {
    setLoadingVariants(true);
    try {
      const res = await fetch("/api/review/generate-variants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wrongAnswerId: item.id }),
      });
      const data = await res.json();
      if (data.variants) {
        setVariants(Array.isArray(data.variants) ? data.variants : []);
      }
    } catch { /* ignore */ }
    setLoadingVariants(false);
  };

  const handleVariantAnswer = (answerIdx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(answerIdx);
    setShowResult(true);

    const isCorrect = variants && variants[currentVariant]?.correct === answerIdx;

    // Report completion
    fetch("/api/review/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wrongAnswerId: item.id, correct: isCorrect }),
    }).catch(() => {});

    setTimeout(() => {
      if (variants && currentVariant < variants.length - 1) {
        setCurrentVariant((v) => v + 1);
        setSelectedAnswer(null);
        setShowResult(false);
      } else {
        onReviewComplete(item.id);
      }
    }, 2000);
  };

  const DIFF_COLORS: Record<string, string> = {
    easier: "bg-emerald-50 text-emerald-600",
    same: "bg-amber-50 text-amber-600",
    harder: "bg-red-50 text-red-600",
  };

  return (
    <div className={`${GLASS} overflow-hidden`} style={glassStyle}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-start gap-3 text-left transition-colors cursor-pointer hover:brightness-[0.98]"
        style={{ background: "var(--a-bg-card)" }}
      >
        <span className="text-red-400 mt-0.5">&#10060;</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium line-clamp-2" style={{ color: "var(--a-text)" }}>{item.question_text}</p>
          <p className="text-xs mt-1" style={{ color: "var(--a-text2)" }}>
            Your answer: <span className="text-red-500">{item.user_answer}</span>
            {" | "}
            Correct: <span className="text-emerald-500">{item.correct_answer}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {item.variant_status === "mastered" && (
            <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-medium">Mastered</span>
          )}
          {expanded ? <ChevronUp className="w-4 h-4" style={{ color: "var(--a-text2)" }} /> : <ChevronDown className="w-4 h-4" style={{ color: "var(--a-text2)" }} />}
        </div>
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-3" style={{ borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "var(--a-border)" }}>
              {/* Explanation */}
              <div className="rounded-lg p-3 mb-3" style={{ background: "var(--a-bg-el)", borderLeft: "3px solid var(--a-border-strong)" }}>
                <p className="text-xs font-medium mb-1" style={{ color: "var(--a-text2)" }}>Explanation</p>
                <p className="text-sm" style={{ color: "var(--a-text)" }}>{item.explanation}</p>
              </div>

              {/* Variant practice */}
              {!variants ? (
                <button
                  onClick={handleGenerateVariants}
                  disabled={loadingVariants}
                  className="flex items-center gap-2 text-sm font-medium text-indigo-500 hover:text-indigo-600 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loadingVariants ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating practice questions...
                    </>
                  ) : (
                    "Practice similar questions"
                  )}
                </button>
              ) : variants.length > 0 ? (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <p className="text-xs font-medium" style={{ color: "var(--a-text2)" }}>
                      Practice {currentVariant + 1}/{variants.length}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${DIFF_COLORS[variants[currentVariant].difficulty] || "bg-gray-50 text-gray-600"}`}>
                      {variants[currentVariant].difficulty}
                    </span>
                  </div>
                  <p className="text-sm font-medium mb-3" style={{ color: "var(--a-text)" }}>{variants[currentVariant].question}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {variants[currentVariant].options.map((opt, i) => {
                      let btnClass = "";
                      let btnStyle: React.CSSProperties = { background: "var(--a-bg-el)", color: "var(--a-text)" };
                      if (showResult && i === variants[currentVariant].correct) {
                        btnClass = "bg-emerald-50 text-emerald-700 ring-2 ring-emerald-400";
                        btnStyle = {};
                      } else if (showResult && i === selectedAnswer && i !== variants[currentVariant].correct) {
                        btnClass = "bg-red-50 text-red-700 ring-2 ring-red-400";
                        btnStyle = {};
                      }
                      return (
                        <button
                          key={i}
                          onClick={() => handleVariantAnswer(i)}
                          disabled={selectedAnswer !== null}
                          className={`p-3 rounded-lg text-sm font-medium transition-all cursor-pointer disabled:cursor-default ${btnClass}`}
                          style={btnStyle}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {showResult && (
                    <p className="text-xs mt-2" style={{ color: "var(--a-text2)" }}>{variants[currentVariant].explanation}</p>
                  )}
                </div>
              ) : (
                <p className="text-xs" style={{ color: "var(--a-text2)" }}>No variant questions available.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
