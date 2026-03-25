"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import type { BuildTheConcept as BuildTheConceptData } from "@/types/immersive-content";
import { playCorrect, playWrong, playClick } from "@/lib/game-sounds";

interface Props {
  data: BuildTheConceptData;
  onComplete?: () => void;
}

export default function BuildTheConceptGame({ data, onComplete }: Props) {
  // Shuffle pieces
  const shuffledPieces = useMemo(() => {
    const arr = data.pieces.map((piece, i) => ({ ...piece, id: i }));
    let seed = data.prompt.length + data.pieces.length;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 16807 + 11) % 2147483647;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [data.pieces, data.prompt]);

  const [placed, setPlaced] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [wrongIndices, setWrongIndices] = useState<Set<number>>(new Set());
  const completedRef = useRef(false);

  const availablePieces = shuffledPieces.filter((p) => !placed.includes(p.id));
  const allPlaced = placed.length === data.pieces.length;

  useEffect(() => {
    if (submitted && !completedRef.current) {
      completedRef.current = true;
      setTimeout(() => onComplete?.(), 1200);
    }
  }, [submitted, onComplete]);

  const handlePieceTap = (id: number) => {
    if (submitted) return;
    // If already placed, remove it
    if (placed.includes(id)) {
      setPlaced((prev) => prev.filter((pid) => pid !== id));
      return;
    }
    // Add to build zone
    setPlaced((prev) => [...prev, id]);
    playClick();
  };

  const handleCheck = () => {
    // Correct order: pieces sorted by their `order` field
    const correctOrder = [...data.pieces]
      .map((p, i) => ({ ...p, id: i }))
      .sort((a, b) => a.order - b.order)
      .map((p) => p.id);

    const correct = placed.every((id, idx) => id === correctOrder[idx]);
    setIsCorrect(correct);
    setSubmitted(true);
    correct ? playCorrect() : playWrong();

    if (!correct) {
      const wrong = new Set<number>();
      placed.forEach((id, idx) => {
        if (id !== correctOrder[idx]) wrong.add(idx);
      });
      setWrongIndices(wrong);
    }
  };

  const correctOrderPieces = useMemo(
    () =>
      [...data.pieces]
        .map((p, i) => ({ ...p, id: i }))
        .sort((a, b) => a.order - b.order),
    [data.pieces]
  );

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-5">{data.prompt}</p>

      {/* Build zone */}
      <div className="min-h-[80px] rounded-2xl border-2 border-dashed bg-[var(--l-game-bg)] p-4 mb-5" style={{ borderColor: "var(--l-selected-border)" }}>
        <p className="text-xs font-medium text-[var(--l-text3)] mb-2">
          {placed.length === 0 ? "Tap pieces below to build the concept" : "Tap a piece here to remove it"}
        </p>
        <div className="flex flex-wrap gap-2">
          {placed.map((id, idx) => {
            const piece = data.pieces[id];
            const isWrong = submitted && wrongIndices.has(idx);
            const isRight = submitted && !wrongIndices.has(idx);

            return (
              <motion.button
                key={`placed-${id}`}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  x: isWrong ? [0, -6, 6, -4, 4, 0] : 0,
                }}
                transition={isWrong ? { duration: 0.4 } : { duration: 0.2 }}
                onClick={() => handlePieceTap(id)}
                disabled={submitted}
                className="px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all cursor-pointer"
                style={
                  isRight
                    ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                    : isWrong
                    ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                    : { background: "var(--l-selected-bg)", borderColor: "var(--l-selected-border)", color: "var(--l-selected-text)" }
                }
              >
                <span className="mr-1.5 text-xs text-[var(--l-text3)]">{idx + 1}</span>
                {piece.text}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Available pieces */}
      {availablePieces.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {availablePieces.map((piece) => (
            <motion.button
              key={piece.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => handlePieceTap(piece.id)}
              className="px-4 py-2 rounded-full text-sm font-semibold border-2 bg-[var(--l-game-card)] border-[var(--l-game-card-border)] text-[var(--l-text2)] hover:border-[var(--l-border-strong)] transition-all cursor-pointer"
            >
              {piece.text}
            </motion.button>
          ))}
        </div>
      )}

      {/* Check button */}
      {!submitted && allPlaced && (
        <div className="flex justify-end">
          <button
            onClick={handleCheck}
            className="px-5 py-2 rounded-full text-white font-bold text-sm transition-colors cursor-pointer"
            style={{ background: "var(--l-correct-text)" }}
          >
            Check
          </button>
        </div>
      )}

      {/* Feedback */}
      {submitted && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl text-sm font-medium border"
          style={
            isCorrect
              ? { background: "var(--l-correct-bg)", color: "var(--l-correct-text)", borderColor: "var(--l-correct-border)" }
              : { background: "var(--l-warn-bg)", color: "var(--l-warn-label)", borderColor: "var(--l-warn-border)" }
          }
        >
          {isCorrect ? (
            <p className="font-bold">Correct! You built the concept in the right order.</p>
          ) : (
            <div>
              <p className="font-bold mb-1">Correct order:</p>
              <p className="text-xs mb-2">
                {correctOrderPieces.map((p) => p.text).join(" → ")}
              </p>
            </div>
          )}
          <p className="mt-2 text-xs opacity-80">{data.result_explanation}</p>
        </motion.div>
      )}
    </div>
  );
}
