"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { DebateMode as DebateModeData } from "@/types/immersive-content";
import { playClick } from "@/lib/game-sounds";

interface Props {
  data: DebateModeData;
  onComplete?: () => void;
}

export default function DebateModeGame({ data, onComplete }: Props) {
  const [chosenSide, setChosenSide] = useState<"a" | "b" | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [showVerdict, setShowVerdict] = useState(false);
  const [activeTab, setActiveTab] = useState<"a" | "b">("a");
  const completedRef = useRef(false);

  const maxArgs = Math.max(data.arguments_a.length, data.arguments_b.length);

  const handlePickSide = (side: "a" | "b") => {
    if (chosenSide) return;
    setChosenSide(side);
    setActiveTab(side);
    playClick();

    // Stagger-reveal arguments one at a time
    let count = 0;
    const interval = setInterval(() => {
      count += 1;
      setRevealedCount(count);
      if (count >= maxArgs) {
        clearInterval(interval);
        // Show verdict after all arguments revealed
        setTimeout(() => {
          setShowVerdict(true);
          if (!completedRef.current) {
            completedRef.current = true;
            setTimeout(() => onComplete?.(), 1200);
          }
        }, 600);
      }
    }, 500);
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-1">Debate Mode</p>
      <p className="text-[15px] font-medium text-[var(--l-text2)] mb-4 italic">
        {data.prompt}
      </p>

      {/* Topic header */}
      <h4 className="text-lg font-bold text-[var(--l-text)] mb-5 text-center">
        {data.topic}
      </h4>

      {/* Side selection */}
      {!chosenSide && (
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <button
            onClick={() => handlePickSide("a")}
            className="flex-1 p-4 rounded-xl border-2 bg-[var(--l-game-card)] hover:bg-[var(--l-game-card-hover)] transition-all cursor-pointer"
            style={{ borderColor: "var(--l-accent-border)" }}
          >
            <p className="text-sm font-bold mb-1" style={{ color: "var(--l-accent-text)" }}>Side A</p>
            <p className="text-[15px] font-semibold text-[var(--l-text)]">
              {data.side_a}
            </p>
          </button>
          <button
            onClick={() => handlePickSide("b")}
            className="flex-1 p-4 rounded-xl border-2 bg-[var(--l-game-card)] hover:bg-[var(--l-game-card-hover)] transition-all cursor-pointer"
            style={{ borderColor: "var(--l-accent2-border)" }}
          >
            <p className="text-sm font-bold mb-1" style={{ color: "var(--l-accent2-text)" }}>Side B</p>
            <p className="text-[15px] font-semibold text-[var(--l-text)]">
              {data.side_b}
            </p>
          </button>
        </div>
      )}

      {/* After picking a side: tabbed view of arguments */}
      {chosenSide && (
        <>
          {/* Tab toggle */}
          <div className="flex gap-2 mb-5">
            <button
              onClick={() => setActiveTab("a")}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === "a"
                  ? "shadow-sm"
                  : "bg-[var(--l-game-card)] hover:bg-[var(--l-game-card-hover)]"
              }`}
              style={
                activeTab === "a"
                  ? { background: "var(--l-accent-solid)", color: "var(--l-btn-primary-text)" }
                  : { color: "var(--l-accent-text)", borderColor: "var(--l-accent-border)", borderWidth: "1px", borderStyle: "solid" }
              }
            >
              {data.side_a}
              {chosenSide === "a" && (
                <span className="ml-1.5 text-xs opacity-80">(Your pick)</span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("b")}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === "b"
                  ? "shadow-sm"
                  : "bg-[var(--l-game-card)] hover:bg-[var(--l-game-card-hover)]"
              }`}
              style={
                activeTab === "b"
                  ? { background: "var(--l-accent2-solid)", color: "var(--l-btn-primary-text)" }
                  : { color: "var(--l-accent2-text)", borderColor: "var(--l-accent2-border)", borderWidth: "1px", borderStyle: "solid" }
              }
            >
              {data.side_b}
              {chosenSide === "b" && (
                <span className="ml-1.5 text-xs opacity-80">(Your pick)</span>
              )}
            </button>
          </div>

          {/* Arguments list */}
          <div className="space-y-2.5 min-h-[120px]">
            <AnimatePresence mode="wait">
              {activeTab === "a" ? (
                <motion.div
                  key="args-a"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2.5"
                >
                  {data.arguments_a.map((arg, i) =>
                    i < revealedCount ? (
                      <motion.div
                        key={`a-${i}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="flex items-start gap-3 bg-[var(--l-game-card)] rounded-xl p-3.5" style={{ border: "1px solid var(--l-accent-border)" }}
                      >
                        <span className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5" style={{ background: "var(--l-accent-bg)", color: "var(--l-accent-text)" }}>
                          {i + 1}
                        </span>
                        <p className="text-sm text-[var(--l-text)] leading-relaxed">
                          {arg}
                        </p>
                      </motion.div>
                    ) : null
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="args-b"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2.5"
                >
                  {data.arguments_b.map((arg, i) =>
                    i < revealedCount ? (
                      <motion.div
                        key={`b-${i}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="flex items-start gap-3 bg-[var(--l-game-card)] rounded-xl p-3.5" style={{ border: "1px solid var(--l-accent2-border)" }}
                      >
                        <span className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5" style={{ background: "var(--l-accent2-bg)", color: "var(--l-accent2-text)" }}>
                          {i + 1}
                        </span>
                        <p className="text-sm text-[var(--l-text)] leading-relaxed">
                          {arg}
                        </p>
                      </motion.div>
                    ) : null
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Verdict */}
          <AnimatePresence>
            {showVerdict && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="mt-5 bg-[var(--l-game-card)] rounded-xl p-4" style={{ border: "1px solid var(--l-selected-border)" }}
              >
                <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "var(--l-selected-text)" }}>
                  Verdict
                </p>
                <p className="text-sm text-[var(--l-text)] leading-relaxed">
                  {data.verdict}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
