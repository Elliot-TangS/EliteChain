"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { HotTake as HotTakeData } from "@/types/immersive-content";
import { playClick } from "@/lib/game-sounds";

interface Props {
  data: HotTakeData;
  onComplete?: () => void;
}

export default function HotTakeGame({ data, onComplete }: Props) {
  const [choice, setChoice] = useState<"agree" | "disagree" | null>(null);
  const [showNuance, setShowNuance] = useState(false);
  const completedRef = useRef(false);

  const handleChoice = (side: "agree" | "disagree") => {
    if (choice) return;
    setChoice(side);
    playClick();

    // Reveal nuance after arguments appear
    setTimeout(() => {
      setShowNuance(true);
      if (!completedRef.current) {
        completedRef.current = true;
        setTimeout(() => onComplete?.(), 1200);
      }
    }, 1000);
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-1">Hot Take</p>
      <p className="text-[15px] font-medium text-[var(--l-text2)] mb-5 italic">
        {data.prompt}
      </p>

      {/* Statement card */}
      <div className="bg-[var(--l-game-card)] rounded-xl border border-[var(--l-game-border)] p-5 mb-5 text-center">
        <p className="text-lg font-bold text-[var(--l-text)] leading-relaxed">
          &ldquo;{data.statement}&rdquo;
        </p>
      </div>

      {/* Agree / Disagree buttons */}
      {!choice && (
        <div className="flex gap-3">
          <button
            onClick={() => handleChoice("agree")}
            className="flex-1 py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer"
            style={{ background: "var(--l-correct-text)", color: "var(--l-btn-primary-text)" }}
          >
            Agree
          </button>
          <button
            onClick={() => handleChoice("disagree")}
            className="flex-1 py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer"
            style={{ background: "var(--l-wrong-text)", color: "var(--l-btn-primary-text)" }}
          >
            Disagree
          </button>
        </div>
      )}

      {/* Selected indicator */}
      {choice && (
        <div className="flex gap-3 mb-5">
          <div
            className="flex-1 py-2.5 rounded-xl text-sm font-bold text-center transition-all"
            style={
              choice === "agree"
                ? { background: "var(--l-correct-text)", color: "var(--l-btn-primary-text)" }
                : { background: "var(--l-game-card)", color: "var(--l-text3)" }
            }
          >
            Agree{choice === "agree" ? " (Your pick)" : ""}
          </div>
          <div
            className="flex-1 py-2.5 rounded-xl text-sm font-bold text-center transition-all"
            style={
              choice === "disagree"
                ? { background: "var(--l-wrong-text)", color: "var(--l-btn-primary-text)" }
                : { background: "var(--l-game-card)", color: "var(--l-text3)" }
            }
          >
            Disagree{choice === "disagree" ? " (Your pick)" : ""}
          </div>
        </div>
      )}

      {/* Arguments */}
      <AnimatePresence>
        {choice && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="space-y-3"
          >
            {/* Show user's chosen argument first */}
            <div
              className="rounded-xl border p-4"
              style={
                choice === "agree"
                  ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)" }
                  : { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)" }
              }
            >
              <p
                className="text-xs font-bold uppercase tracking-wider mb-1.5"
                style={{ color: choice === "agree" ? "var(--l-correct-text)" : "var(--l-wrong-text)" }}
              >
                The case for {choice === "agree" ? "agreeing" : "disagreeing"}
              </p>
              <p className="text-sm text-[var(--l-text)] leading-relaxed">
                {choice === "agree"
                  ? data.agree_argument
                  : data.disagree_argument}
              </p>
            </div>

            {/* Show the other side */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
              className="rounded-xl border p-4"
              style={
                choice === "agree"
                  ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)" }
                  : { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)" }
              }
            >
              <p
                className="text-xs font-bold uppercase tracking-wider mb-1.5"
                style={{ color: choice === "agree" ? "var(--l-wrong-text)" : "var(--l-correct-text)" }}
              >
                The other side
              </p>
              <p className="text-sm text-[var(--l-text)] leading-relaxed">
                {choice === "agree"
                  ? data.disagree_argument
                  : data.agree_argument}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nuance section */}
      <AnimatePresence>
        {showNuance && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mt-4 bg-[var(--l-game-card)] rounded-xl p-4" style={{ border: "1px solid var(--l-accent2-border)" }}
          >
            <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "var(--l-accent2-text)" }}>
              The Nuance
            </p>
            <p className="text-sm text-[var(--l-text)] leading-relaxed">
              {data.nuance}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
