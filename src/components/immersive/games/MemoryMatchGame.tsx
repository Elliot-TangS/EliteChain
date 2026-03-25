"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { MemoryMatch } from "@/types/immersive-content";
import { playCorrect, playWrong, playFlip, playComplete } from "@/lib/game-sounds";

interface Props {
  data: MemoryMatch;
  onComplete?: () => void;
}

interface Card {
  id: number;
  pairIndex: number;
  text: string;
  side: "content" | "match";
}

export default function MemoryMatchGame({ data, onComplete }: Props) {
  const cards = useMemo(() => {
    // Create 2 cards per pair
    const allCards: Card[] = [];
    data.pairs.forEach((pair, i) => {
      allCards.push({ id: i * 2, pairIndex: i, text: pair.content, side: "content" });
      allCards.push({ id: i * 2 + 1, pairIndex: i, text: pair.match, side: "match" });
    });

    // Fisher-Yates shuffle with deterministic seed from prompt.length
    const arr = [...allCards];
    let seed = data.prompt.length;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 16807 + 11) % 2147483647;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [data.pairs, data.prompt]);

  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<number[]>([]);
  const [shaking, setShaking] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const completedRef = useRef(false);
  const lockRef = useRef(false);

  const matchedPairCount = matched.size / 2;
  const totalPairs = data.pairs.length;
  const allMatched = matchedPairCount === totalPairs;

  useEffect(() => {
    if (allMatched && !completedRef.current) {
      completedRef.current = true;
      playComplete();
      setTimeout(() => onComplete?.(), 1000);
    }
  }, [allMatched, onComplete]);

  const handleCardClick = useCallback(
    (cardId: number) => {
      if (lockRef.current) return;
      if (flipped.has(cardId) || matched.has(cardId)) return;

      const newSelected = [...selected, cardId];
      setFlipped((prev) => new Set(prev).add(cardId));
      setSelected(newSelected);

      if (newSelected.length < 2) {
        playFlip();
      }

      if (newSelected.length === 2) {
        setMoves((m) => m + 1);
        lockRef.current = true;

        const first = cards.find((c) => c.id === newSelected[0])!;
        const second = cards.find((c) => c.id === newSelected[1])!;

        if (first.pairIndex === second.pairIndex && first.side !== second.side) {
          // Match found
          playCorrect();
          setMatched((prev) => {
            const next = new Set(prev);
            next.add(first.id);
            next.add(second.id);
            return next;
          });
          setSelected([]);
          lockRef.current = false;
        } else {
          // No match - shake then flip back
          playWrong();
          setShaking(new Set([first.id, second.id]));
          setTimeout(() => {
            setShaking(new Set());
            setFlipped((prev) => {
              const next = new Set(prev);
              next.delete(first.id);
              next.delete(second.id);
              return next;
            });
            setSelected([]);
            lockRef.current = false;
          }, 800);
        }
      }
    },
    [selected, flipped, matched, cards]
  );

  const gridCols = totalPairs <= 6 ? "grid-cols-3" : "grid-cols-4";

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-2">
        {data.prompt}
      </p>

      <div className="flex items-center justify-between mb-5 text-xs font-medium text-[var(--l-text2)]">
        <span>
          {matchedPairCount}/{totalPairs} pairs found
        </span>
        <span>{moves} moves</span>
      </div>

      <div className={`grid ${gridCols} gap-3`}>
        {cards.map((card) => {
          const isFlipped = flipped.has(card.id) || matched.has(card.id);
          const isMatched = matched.has(card.id);
          const isShaking = shaking.has(card.id);

          return (
            <motion.div
              key={card.id}
              animate={
                isShaking
                  ? { x: [0, -6, 6, -4, 4, 0] }
                  : { x: 0 }
              }
              transition={isShaking ? { duration: 0.4 } : {}}
              className="cursor-pointer"
              style={{ perspective: 600 }}
              onClick={() => handleCardClick(card.id)}
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                style={{ transformStyle: "preserve-3d", position: "relative" }}
                className="w-full"
              >
                {/* Card back */}
                <div
                  className={`rounded-2xl border-2 p-4 flex items-center justify-center min-h-[80px] select-none transition-opacity ${
                    isFlipped ? "pointer-events-none" : ""
                  }`}
                  style={{
                    backfaceVisibility: "hidden",
                    opacity: isFlipped ? 0 : 1,
                    background: "var(--l-accent-bg)",
                    borderColor: "var(--l-accent-border)",
                  }}
                >
                  <span className="text-2xl font-bold" style={{ color: "var(--l-accent-text)" }}>?</span>
                </div>

                {/* Card front */}
                <div
                  className={`rounded-2xl border-2 p-4 flex items-center justify-center min-h-[80px] absolute inset-0 select-none`}
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    opacity: isFlipped ? 1 : 0,
                    ...(isMatched
                      ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)" }
                      : { background: "var(--l-game-card)", borderColor: "var(--l-game-card-border)" }),
                  }}
                >
                  <span
                    className="text-sm font-semibold text-center"
                    style={{ color: isMatched ? "var(--l-correct-text)" : "var(--l-text3)" }}
                  >
                    {card.text}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {allMatched && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center mt-6"
          >
            <p className="text-sm font-bold" style={{ color: "var(--l-correct-text)" }}>
              All pairs matched in {moves} moves!
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
