"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { playCorrect, playWrong, playComplete } from "@/lib/game-sounds";
import type { MatchPairs as MatchPairsData } from "@/types/immersive-content";

interface Props {
  data: MatchPairsData;
  onComplete?: () => void;
}

interface MatchLine {
  leftIdx: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export default function MatchPairsGame({ data, onComplete }: Props) {
  // Shuffle right column
  const shuffledRight = useMemo(() => {
    const indices = data.pairs.map((_, i) => i);
    const arr = [...indices];
    let seed = data.prompt.length;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 16807 + 11) % 2147483647;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [data.pairs, data.prompt]);

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrongPair, setWrongPair] = useState<{ left: number; right: number } | null>(null);
  const [lines, setLines] = useState<MatchLine[]>([]);
  const completedRef = useRef(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const leftRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const rightRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  const allMatched = matched.size === data.pairs.length;
  // Calculate line position for a matched pair
  const calcLine = useCallback(
    (leftIdx: number): MatchLine | null => {
      const container = containerRef.current;
      const leftEl = leftRefs.current.get(leftIdx);
      // Find the shuffled index for this real index on the right side
      const shuffledIdx = shuffledRight.indexOf(leftIdx);
      const rightEl = rightRefs.current.get(shuffledIdx);
      if (!container || !leftEl || !rightEl) return null;

      const cRect = container.getBoundingClientRect();
      const lRect = leftEl.getBoundingClientRect();
      const rRect = rightEl.getBoundingClientRect();

      return {
        leftIdx,
        x1: lRect.right - cRect.left,
        y1: lRect.top + lRect.height / 2 - cRect.top,
        x2: rRect.left - cRect.left,
        y2: rRect.top + rRect.height / 2 - cRect.top,
      };
    },
    [shuffledRight]
  );

  // Recalculate all lines from current matched set
  const recalcAllLines = useCallback(() => {
    const newLines: MatchLine[] = [];
    matched.forEach((idx) => {
      const line = calcLine(idx);
      if (line) newLines.push(line);
    });
    setLines(newLines);
  }, [matched, calcLine]);

  // Recalculate on resize
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => {
      recalcAllLines();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [recalcAllLines]);

  // Also recalculate on window resize
  useEffect(() => {
    const handler = () => recalcAllLines();
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [recalcAllLines]);

  useEffect(() => {
    if (allMatched && !completedRef.current) {
      completedRef.current = true;
      playComplete();
      setTimeout(() => onComplete?.(), 800);
    }
  }, [allMatched, onComplete]);

  const handleLeftClick = (i: number) => {
    if (matched.has(i) || wrongPair) return;
    setSelectedLeft(i);
    if (selectedRight !== null) tryMatch(i, selectedRight);
  };

  const handleRightClick = (shuffledIdx: number) => {
    const realIdx = shuffledRight[shuffledIdx];
    if (matched.has(realIdx) || wrongPair) return;
    setSelectedRight(shuffledIdx);
    if (selectedLeft !== null) tryMatch(selectedLeft, shuffledIdx);
  };

  const tryMatch = (leftIdx: number, rightShuffledIdx: number) => {
    const rightRealIdx = shuffledRight[rightShuffledIdx];
    if (leftIdx === rightRealIdx) {
      // Match!
      playCorrect();
      const newMatched = new Set(matched).add(leftIdx);
      setMatched(newMatched);
      setSelectedLeft(null);
      setSelectedRight(null);
      // Add the new line after a brief delay so DOM has settled
      requestAnimationFrame(() => {
        const line = calcLine(leftIdx);
        if (line) setLines((prev) => [...prev, line]);
      });
    } else {
      // Wrong
      playWrong();
      setWrongPair({ left: leftIdx, right: rightShuffledIdx });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 800);
    }
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        🔗 {data.prompt}
      </p>

      <div ref={containerRef} className="relative grid grid-cols-2 gap-4">
        {/* SVG overlay for connection lines */}
        <svg
          className="absolute inset-0 pointer-events-none z-10"
          style={{ width: "100%", height: "100%", overflow: "visible" }}
        >
          {lines.map((line) => {
            const cx = (line.x1 + line.x2) / 2;
            const cy = (line.y1 + line.y2) / 2 - 20;
            const d = `M ${line.x1} ${line.y1} Q ${cx} ${cy} ${line.x2} ${line.y2}`;
            return (
              <motion.path
                key={`line-${line.leftIdx}`}
                d={d}
                fill="none"
                stroke="var(--l-correct-text)"
                strokeWidth={2}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.4 }}
              />
            );
          })}
        </svg>

        {/* Left column */}
        <div className="space-y-2">
          {data.pairs.map((pair, i) => {
            const isMatched = matched.has(i);
            const isSelected = selectedLeft === i;
            const isWrong = wrongPair?.left === i;

            return (
              <motion.button
                key={`l-${i}`}
                ref={(el) => {
                  if (el) leftRefs.current.set(i, el);
                  else leftRefs.current.delete(i);
                }}
                onClick={() => handleLeftClick(i)}
                disabled={isMatched}
                animate={isWrong ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                transition={isWrong ? { duration: 0.4 } : {}}
                className={`w-full p-3 rounded-xl border-2 text-sm font-semibold text-left transition-all cursor-pointer ${
                  isMatched
                    ? "opacity-70"
                    : isWrong
                    ? ""
                    : isSelected
                    ? ""
                    : "bg-[var(--l-game-card)] border-[var(--l-game-card-border)] text-[var(--l-text3)] hover:border-[var(--l-game-card-border)]"
                }`}
                style={
                  isMatched
                    ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                    : isWrong
                    ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                    : isSelected
                    ? { background: "var(--l-accent-bg)", borderColor: "var(--l-accent-text)", color: "var(--l-accent-text)" }
                    : undefined
                }
              >
                {isMatched && <span className="mr-1.5">✅</span>}
                {pair.left}
              </motion.button>
            );
          })}
        </div>

        {/* Right column (shuffled) */}
        <div className="space-y-2">
          {shuffledRight.map((realIdx, shuffledIdx) => {
            const pair = data.pairs[realIdx];
            const isMatched = matched.has(realIdx);
            const isSelected = selectedRight === shuffledIdx;
            const isWrong = wrongPair?.right === shuffledIdx;

            return (
              <motion.button
                key={`r-${shuffledIdx}`}
                ref={(el) => {
                  if (el) rightRefs.current.set(shuffledIdx, el);
                  else rightRefs.current.delete(shuffledIdx);
                }}
                onClick={() => handleRightClick(shuffledIdx)}
                disabled={isMatched}
                animate={isWrong ? { x: [0, 6, -6, 4, -4, 0] } : {}}
                transition={isWrong ? { duration: 0.4 } : {}}
                className={`w-full p-3 rounded-xl border-2 text-sm font-semibold text-left transition-all cursor-pointer ${
                  isMatched
                    ? "opacity-70"
                    : isWrong
                    ? ""
                    : isSelected
                    ? ""
                    : "bg-[var(--l-game-card)] border-[var(--l-game-card-border)] text-[var(--l-text3)] hover:border-[var(--l-game-card-border)]"
                }`}
                style={
                  isMatched
                    ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                    : isWrong
                    ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                    : isSelected
                    ? { background: "var(--l-accent2-bg)", borderColor: "var(--l-accent2-text)", color: "var(--l-accent2-text)" }
                    : undefined
                }
              >
                {isMatched && <span className="mr-1.5">✅</span>}
                {pair.right}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between mt-4 text-xs font-medium text-[var(--l-text2)]">
        <span>{matched.size}/{data.pairs.length} paired</span>
        <div className="flex gap-1.5">
          {data.pairs.map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full transition-colors"
              style={{ background: matched.has(i) ? "var(--l-correct-text)" : "var(--l-game-card-hover)" }}
            />
          ))}
        </div>
      </div>

      {allMatched && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-sm font-bold mt-4"
          style={{ color: "var(--l-correct-text)" }}
        >
          🎉 All pairs matched!
        </motion.p>
      )}
    </div>
  );
}