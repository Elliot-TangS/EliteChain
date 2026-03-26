"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import type { CauseEffectChain } from "@/types/immersive-content";
import { playCorrect, playWrong, playComplete } from "@/lib/game-sounds";

interface Props {
  data: CauseEffectChain;
  onComplete?: () => void;
}

export default function CauseEffectChainGame({ data, onComplete }: Props) {
  // Shuffle the effects column
  const shuffledEffects = useMemo(() => {
    const indices = data.chain.map((_, i) => i);
    const arr = [...indices];
    let seed = data.prompt.length + data.chain.length * 7;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 16807 + 11) % 2147483647;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [data.chain, data.prompt]);

  const [selectedCause, setSelectedCause] = useState<number | null>(null);
  const [connected, setConnected] = useState<Map<number, number>>(new Map());
  const [wrongPair, setWrongPair] = useState<{
    cause: number;
    effect: number;
  } | null>(null);
  const completedRef = useRef(false);

  const allConnected = connected.size === data.chain.length;

  useEffect(() => {
    if (allConnected && !completedRef.current) {
      completedRef.current = true;
      playComplete();
      setTimeout(() => onComplete?.(), 1200);
    }
  }, [allConnected, onComplete]);

  const handleCauseClick = (causeIdx: number) => {
    if (connected.has(causeIdx) || wrongPair) return;
    setSelectedCause(causeIdx);
  };

  const handleEffectClick = (shuffledIdx: number) => {
    const realIdx = shuffledEffects[shuffledIdx];
    if (wrongPair) return;
    // Check if this effect is already connected
    const connectedEffects = new Set(connected.values());
    if (connectedEffects.has(realIdx)) return;

    if (selectedCause === null) return;

    if (selectedCause === realIdx) {
      // Correct match
      playCorrect();
      setConnected((prev) => {
        const next = new Map(prev);
        next.set(selectedCause, shuffledIdx);
        return next;
      });
      setSelectedCause(null);
    } else {
      // Wrong match
      playWrong();
      setWrongPair({ cause: selectedCause, effect: shuffledIdx });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedCause(null);
      }, 800);
    }
  };

  // Helper to check if an effect (by shuffled index) is already connected
  const isEffectConnected = (shuffledIdx: number) => {
    const realIdx = shuffledEffects[shuffledIdx];
    const connectedEffects = new Set(connected.values());
    // connected values store shuffledIdx, so check differently
    for (const val of connected.values()) {
      if (val === shuffledIdx) return true;
    }
    return false;
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        {data.prompt}
      </p>

      <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-start">
        {/* Causes — left column */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--l-accent-text)" }}>
            Cause
          </p>
          {data.chain.map((item, i) => {
            const isConnected = connected.has(i);
            const isSelected = selectedCause === i;
            const isWrong = wrongPair?.cause === i;

            return (
              <motion.button
                key={`cause-${i}`}
                onClick={() => handleCauseClick(i)}
                disabled={isConnected}
                animate={isWrong ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                transition={isWrong ? { duration: 0.4 } : {}}
                className={`w-full p-3 rounded-xl border-2 text-sm font-semibold text-left transition-all cursor-pointer ${
                  isConnected
                    ? "opacity-80"
                    : isWrong
                    ? ""
                    : isSelected
                    ? "shadow-sm"
                    : "bg-[var(--l-game-card)] border-[var(--l-game-card-border)] hover:border-[var(--l-accent-border)]"
                }`}
                style={
                  isConnected
                    ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                    : isWrong
                    ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                    : isSelected
                    ? { background: "var(--l-accent-bg)", borderColor: "var(--l-accent-border)", color: "var(--l-accent-text)" }
                    : { color: "var(--l-text2)" }
                }
              >
                {item.cause}
              </motion.button>
            );
          })}
        </div>

        {/* Arrow column — shows connections */}
        <div className="flex flex-col items-center justify-center pt-7 space-y-2">
          {data.chain.map((_, i) => {
            const isConnected = connected.has(i);
            return (
              <div
                key={`arrow-${i}`}
                className="flex items-center justify-center w-8 h-[44px] transition-colors"
                style={{ color: isConnected ? "var(--l-correct-text)" : "var(--l-text4)" }}
              >
                <svg
                  width="24"
                  height="16"
                  viewBox="0 0 24 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M0 8H20M20 8L14 2M20 8L14 14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            );
          })}
        </div>

        {/* Effects — right column (shuffled) */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--l-accent2-text)" }}>
            Effect
          </p>
          {shuffledEffects.map((realIdx, shuffledIdx) => {
            const item = data.chain[realIdx];
            const effectConnected = isEffectConnected(shuffledIdx);
            const isWrong = wrongPair?.effect === shuffledIdx;

            return (
              <motion.button
                key={`effect-${shuffledIdx}`}
                onClick={() => handleEffectClick(shuffledIdx)}
                disabled={effectConnected}
                animate={isWrong ? { x: [0, 6, -6, 4, -4, 0] } : {}}
                transition={isWrong ? { duration: 0.4 } : {}}
                className={`w-full p-3 rounded-xl border-2 text-sm font-semibold text-left transition-all cursor-pointer ${
                  effectConnected
                    ? "opacity-80"
                    : isWrong
                    ? ""
                    : "bg-[var(--l-game-card)] border-[var(--l-game-card-border)] hover:border-[var(--l-accent2-border)]"
                }`}
                style={
                  effectConnected
                    ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                    : isWrong
                    ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                    : { color: "var(--l-text2)" }
                }
              >
                {item.effect}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between mt-4 text-xs font-medium text-[var(--l-text2)]">
        <span>
          {connected.size}/{data.chain.length} connected
        </span>
        <div className="flex gap-1.5">
          {data.chain.map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full transition-colors"
              style={{ background: connected.has(i) ? "var(--l-correct-text)" : "var(--l-game-card-hover)" }}
            />
          ))}
        </div>
      </div>

      {/* Explanation on completion */}
      {allConnected && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-5 p-4 bg-[var(--l-game-card)] rounded-xl" style={{ border: "1px solid var(--l-correct-border)" }}
        >
          <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: "var(--l-correct-text)" }}>
            Full Chain Explained
          </p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--l-text2)" }}>
            {data.explanation}
          </p>
        </motion.div>
      )}
    </div>
  );
}
