"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Loader2, Layers, Swords } from "lucide-react";
import ReviewCard from "./ReviewCard";
import { GLASS, glassStyle, glassHoverStyle, fadeInUp, staggerContainer, viewportOnce } from "@/lib/motion-variants";

interface WrongAnswer {
  id: string;
  question_text: string;
  question_type: string;
  correct_answer: string;
  user_answer: string;
  explanation: string;
  variant_questions: null;
  variant_status: string;
  review_count: number;
  section_id: string;
}

export default function ReviewTab() {
  const [items, setItems] = useState<WrongAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "mastered">("all");

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/review/due?limit=50");
      const data = await res.json();
      setItems(data.items || []);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { loadItems(); }, [loadItems]);

  const handleReviewComplete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const filtered = items.filter((item) => {
    if (filter === "pending") return item.variant_status === "pending" || item.variant_status === "reviewed";
    if (filter === "mastered") return item.variant_status === "mastered";
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--a-text2)" }} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <motion.div
        className={`${GLASS} p-12 text-center`}
        style={glassStyle}
        initial="hidden" animate="visible" variants={fadeInUp}
      >
        <p className="text-4xl mb-3">&#127881;</p>
        <p className="font-semibold mb-1" style={{ color: "var(--a-text)" }}>No items to review</p>
        <p className="text-sm" style={{ color: "var(--a-text2)" }}>Complete some quizzes first. Wrong answers will appear here for review.</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {/* Filter bar */}
      <motion.div className="flex items-center gap-2 mb-4" variants={fadeInUp}>
        {(["all", "pending", "mastered"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${GLASS} ${
              filter === f ? "bg-indigo-500 text-white" : "hover:opacity-80"
            }`}
            style={
              filter === f
                ? undefined
                : { ...glassStyle, color: "var(--a-text2)" }
            }
          >
            {f === "all" ? `All (${items.length})` : f === "pending" ? "Needs Review" : "Mastered"}
          </button>
        ))}
      </motion.div>

      {/* Review cards */}
      <motion.div className="space-y-3" variants={fadeInUp}>
        {filtered.map((item) => (
          <ReviewCard key={item.id} item={item} onReviewComplete={handleReviewComplete} />
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-center py-8" style={{ color: "var(--a-text2)" }}>No items match this filter.</p>
        )}
      </motion.div>

      {/* Quick review modes */}
      {items.length > 0 && (
        <motion.div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3" variants={fadeInUp}>
          <motion.button
            className={`flex items-center gap-3 p-4 ${GLASS} text-left`}
            style={glassStyle}
            whileHover={{ y: -3 }}
            onMouseEnter={(e) => { Object.assign(e.currentTarget.style, glassHoverStyle); }}
            onMouseLeave={(e) => { Object.assign(e.currentTarget.style, glassStyle); }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "color-mix(in srgb, #6366F1 8%, var(--a-bg-card))" }}>
              <Layers className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--a-text)" }}>Flashcard Mode</p>
              <p className="text-xs" style={{ color: "var(--a-text2)" }}>Swipe through {items.length} cards</p>
            </div>
          </motion.button>
          <motion.button
            className={`flex items-center gap-3 p-4 ${GLASS} text-left`}
            style={glassStyle}
            whileHover={{ y: -3 }}
            onMouseEnter={(e) => { Object.assign(e.currentTarget.style, glassHoverStyle); }}
            onMouseLeave={(e) => { Object.assign(e.currentTarget.style, glassStyle); }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "color-mix(in srgb, #f43f5e 8%, var(--a-bg-card))" }}>
              <Swords className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--a-text)" }}>Boss Battle</p>
              <p className="text-xs" style={{ color: "var(--a-text2)" }}>Challenge your weak spots</p>
            </div>
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  );
}
