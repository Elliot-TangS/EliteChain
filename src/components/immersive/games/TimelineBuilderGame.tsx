"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import type { TimelineBuilder } from "@/types/immersive-content";
import { playCorrect, playWrong, playClick } from "@/lib/game-sounds";

interface Props {
  data: TimelineBuilder;
  onComplete?: () => void;
}

export default function TimelineBuilderGame({ data, onComplete }: Props) {
  const shuffled = useMemo(() => {
    const arr = data.events.map((e, i) => i);
    let seed = data.prompt.length + data.events.length;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 16807 + 11) % 2147483647;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [data.events, data.prompt]);

  const [order, setOrder] = useState<number[]>(shuffled);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const completedRef = useRef(false);

  const allCorrect =
    checked && results.length > 0 && results.every((r) => r);

  useEffect(() => {
    if (checked && !completedRef.current) {
      completedRef.current = true;
      setTimeout(() => onComplete?.(), 1200);
    }
  }, [checked, onComplete]);

  const handleTap = (posIndex: number) => {
    if (checked) return;
    if (selected === null) {
      setSelected(posIndex);
    } else {
      // swap
      const newOrder = [...order];
      [newOrder[selected], newOrder[posIndex]] = [
        newOrder[posIndex],
        newOrder[selected],
      ];
      setOrder(newOrder);
      setSelected(null);
      playClick();
    }
  };

  const moveUp = (posIndex: number) => {
    if (checked || posIndex === 0) return;
    const newOrder = [...order];
    [newOrder[posIndex - 1], newOrder[posIndex]] = [
      newOrder[posIndex],
      newOrder[posIndex - 1],
    ];
    setOrder(newOrder);
    setSelected(null);
  };

  const moveDown = (posIndex: number) => {
    if (checked || posIndex === order.length - 1) return;
    const newOrder = [...order];
    [newOrder[posIndex + 1], newOrder[posIndex]] = [
      newOrder[posIndex],
      newOrder[posIndex + 1],
    ];
    setOrder(newOrder);
    setSelected(null);
  };

  const handleCheck = () => {
    const res = order.map(
      (eventIdx, posIdx) =>
        data.events[eventIdx].correct_position === posIdx + 1
    );
    setResults(res);
    setChecked(true);
    const allOk = res.every(Boolean);
    allOk ? playCorrect() : playWrong();
  };

  const correctOrder = [...data.events]
    .sort((a, b) => a.correct_position - b.correct_position)
    .map((e) => e.text);

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-5">
        {data.prompt}
      </p>

      <div className="relative">
        {/* Timeline vertical line */}
        <div className="absolute left-5 top-2 bottom-2 w-0.5 rounded-full" style={{ background: "var(--l-accent-bg)" }} />

        <div className="space-y-2">
          {order.map((eventIdx, posIdx) => {
            const event = data.events[eventIdx];
            const isSelected = selected === posIdx;
            const isCorrect = checked && results[posIdx] === true;
            const isWrong = checked && results[posIdx] === false;

            return (
              <motion.div
                key={`pos-${posIdx}`}
                animate={
                  isWrong
                    ? { x: [0, -6, 6, -4, 4, 0] }
                    : {}
                }
                transition={isWrong ? { duration: 0.4 } : {}}
                className="flex items-center gap-3"
              >
                {/* Position number + dot */}
                <div className="relative z-10 flex items-center justify-center w-10 h-10 shrink-0">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                      isCorrect
                        ? ""
                        : isWrong
                        ? ""
                        : "bg-[var(--l-game-card)]"
                    }`}
                    style={
                      isCorrect
                        ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                        : isWrong
                        ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                        : { borderColor: "var(--l-accent-text)", color: "var(--l-accent-text)" }
                    }
                  >
                    {posIdx + 1}
                  </div>
                </div>

                {/* Event card */}
                <button
                  onClick={() => handleTap(posIdx)}
                  disabled={checked}
                  className={`flex-1 p-3 rounded-xl border-2 text-sm font-semibold text-left transition-all cursor-pointer ${
                    isCorrect
                      ? ""
                      : isWrong
                      ? ""
                      : isSelected
                      ? "shadow-sm"
                      : "bg-[var(--l-game-card)] border-[var(--l-game-card-border)] hover:border-[var(--l-accent-border)]"
                  }`}
                  style={
                    isCorrect
                      ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                      : isWrong
                      ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                      : isSelected
                      ? { background: "var(--l-selected-bg)", borderColor: "var(--l-selected-border)", color: "var(--l-selected-text)" }
                      : { color: "var(--l-text2)" }
                  }
                >
                  {event.text}
                </button>

                {/* Arrow buttons */}
                {!checked && (
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      onClick={() => moveUp(posIdx)}
                      disabled={posIdx === 0}
                      className={`w-7 h-7 flex items-center justify-center rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                        posIdx === 0
                          ? "border-[var(--l-game-border)] text-[var(--l-text4)] cursor-not-allowed"
                          : "border-[var(--l-game-card-border)] text-[var(--l-text2)] hover:bg-[var(--l-game-card)] hover:border-[var(--l-accent-border)]"
                      }`}
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 2L6 10M6 2L2 6M6 2L10 6" />
                      </svg>
                    </button>
                    <button
                      onClick={() => moveDown(posIdx)}
                      disabled={posIdx === order.length - 1}
                      className={`w-7 h-7 flex items-center justify-center rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                        posIdx === order.length - 1
                          ? "border-[var(--l-game-border)] text-[var(--l-text4)] cursor-not-allowed"
                          : "border-[var(--l-game-card-border)] text-[var(--l-text2)] hover:bg-[var(--l-game-card)] hover:border-[var(--l-accent-border)]"
                      }`}
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 10L6 2M6 10L2 6M6 10L10 6" />
                      </svg>
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Check button */}
      {!checked && (
        <motion.button
          onClick={handleCheck}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-5 py-3 rounded-xl font-bold text-sm text-white shadow-md cursor-pointer transition-colors"
          style={{ background: "var(--l-accent-solid)" }}
        >
          Check Order
        </motion.button>
      )}

      {/* Result */}
      {checked && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5"
        >
          {allCorrect ? (
            <p className="text-center text-sm font-bold" style={{ color: "var(--l-correct-text)" }}>
              Perfect order! Well done.
            </p>
          ) : (
            <div className="bg-[var(--l-game-card)] rounded-xl p-4 space-y-3" style={{ border: "1px solid var(--l-accent-border)" }}>
              <p className="text-sm font-bold" style={{ color: "var(--l-wrong-text)" }}>
                Not quite right. Here is the correct order:
              </p>
              <ol className="list-decimal list-inside space-y-1">
                {correctOrder.map((text, i) => (
                  <li key={i} className="text-sm" style={{ color: "var(--l-text2)" }}>
                    {text}
                  </li>
                ))}
              </ol>
              <p className="text-sm text-[var(--l-text2)] mt-2">
                {data.explanation}
              </p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
