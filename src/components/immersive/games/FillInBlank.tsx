"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playCorrect, playWrong, playClick } from "@/lib/game-sounds";
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragEndEvent,
} from "@dnd-kit/core";
import type { FillInBlank as FillInBlankData } from "@/types/immersive-content";

interface FillInBlankProps {
  data: FillInBlankData;
  onComplete?: () => void;
}

/* ── Draggable word chip ─────────────────────────────────── */
function DraggableWord({
  word,
  isSelected,
  disabled,
  onClick,
}: {
  word: string;
  isSelected: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: word, disabled });

  const style: React.CSSProperties = {
    touchAction: "none",
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.7 : 1,
    ...(isSelected ? { borderColor: "var(--l-concept-accent)", background: "var(--l-concept-accent)", color: "var(--l-btn-primary-text)" } : {}),
  };

  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      disabled={disabled}
      style={style}
      className={`px-5 py-2.5 rounded-xl border-2 font-bold text-sm transition-all select-none ${
        isSelected
          ? "shadow-md scale-105"
          : disabled
          ? "border-[var(--l-game-card-border)] bg-[var(--l-game-card)] text-[var(--l-text4)] cursor-not-allowed"
          : "border-[var(--l-game-card-border)] bg-[var(--l-game-card)] text-[var(--l-text)] hover:bg-[var(--l-game-card-hover)] cursor-grab active:cursor-grabbing"
      }`}
    >
      {word}
    </button>
  );
}

/* ── Droppable blank zone ────────────────────────────────── */
function BlankZone({
  selectedWord,
  submitted,
  isCorrect,
}: {
  selectedWord: string | null;
  submitted: boolean;
  isCorrect: boolean;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: "blank-zone" });

  const borderColor = submitted
    ? isCorrect
      ? "var(--l-correct-border)"
      : "var(--l-wrong-border)"
    : isOver
    ? "var(--l-border-strong)"
    : selectedWord
    ? "var(--l-border-strong)"
    : "var(--l-border)";

  const bgColor = submitted
    ? isCorrect
      ? "var(--l-correct-bg)"
      : "var(--l-wrong-bg)"
    : isOver
    ? "var(--l-game-card)"
    : selectedWord
    ? "var(--l-game-card)"
    : "var(--l-game-bg)";

  const textColor = submitted
    ? isCorrect
      ? "var(--l-correct-text)"
      : "var(--l-wrong-text)"
    : isOver
    ? "var(--l-text2)"
    : selectedWord
    ? "var(--l-text)"
    : "var(--l-text3)";

  return (
    <span
      ref={setNodeRef}
      className={`inline-block min-w-[120px] px-3 py-0.5 mx-1 rounded-lg text-center transition-all ${
        !submitted && !selectedWord ? "border-dashed" : ""
      }`}
      style={{ border: `2px ${!submitted && !selectedWord ? "dashed" : "solid"} ${borderColor}`, background: bgColor, color: textColor }}
    >
      {selectedWord || "______"}
      {submitted && (
        <span className="ml-2">{isCorrect ? "✓" : "✗"}</span>
      )}
    </span>
  );
}

/* ── Main component ──────────────────────────────────────── */
export default function FillInBlank({ data, onComplete }: FillInBlankProps) {
  const blank = data.blanks[0]; // Support single blank for now
  const [allOptions] = useState(() =>
    [blank.answer, ...blank.distractors].sort(() => Math.random() - 0.5)
  );

  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [usedOptions] = useState<Set<string>>(new Set());

  const isCorrect = selectedWord === blank.answer;

  // Split the sentence by ___ to render the blank
  const parts = data.sentence.split("___");

  const handleSelect = (word: string) => {
    if (submitted) return;
    playClick();
    setSelectedWord(word);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (submitted) return;
    const { active, over } = event;
    if (over?.id === "blank-zone" && typeof active.id === "string") {
      playClick();
      setSelectedWord(active.id);
    }
  };

  const handleSubmit = () => {
    if (!selectedWord) return;
    setSubmitted(true);
    isCorrect ? playCorrect() : playWrong();
    // Fire completion on any submission (correct or not — they engaged)
    onComplete?.();
  };

  const handleReset = () => {
    setSelectedWord(null);
    setSubmitted(false);
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
        <p className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
          ✏️ Fill in the blank
        </p>

        {/* Sentence with blank */}
        <div className="text-[16px] leading-[2] mb-6 font-medium" style={{ color: "var(--l-text)" }}>
          {parts[0]}
          <BlankZone
            selectedWord={selectedWord}
            submitted={submitted}
            isCorrect={isCorrect}
          />
          {parts[1]}
        </div>

        {/* Word options */}
        <div className="flex flex-wrap gap-3 mb-5">
          {allOptions.map((word) => {
            const isSelected = selectedWord === word;
            const isUsed = usedOptions.has(word);
            return (
              <DraggableWord
                key={word}
                word={word}
                isSelected={isSelected}
                disabled={submitted || isUsed}
                onClick={() => handleSelect(word)}
              />
            );
          })}
        </div>

        {/* Submit / Feedback */}
        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.button
              key="submit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={handleSubmit}
              disabled={!selectedWord}
              className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
                selectedWord
                  ? "shadow-md"
                  : "bg-[var(--l-game-card)] text-[var(--l-text4)] border border-[var(--l-game-card-border)] cursor-not-allowed"
              }`}
              style={selectedWord ? { background: "var(--l-concept-accent)", color: "var(--l-btn-primary-text)" } : undefined}
            >
              Check Answer ✓
            </motion.button>
          ) : (
            <motion.div
              key="feedback"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl text-sm font-medium border"
              style={{
                background: isCorrect ? "var(--l-correct-bg)" : "var(--l-wrong-bg)",
                color: isCorrect ? "var(--l-correct-text)" : "var(--l-wrong-text)",
                borderColor: isCorrect ? "var(--l-correct-border)" : "var(--l-wrong-border)",
              }}
            >
              {isCorrect ? (
                <p>🎉 <strong>Correct!</strong> Great job!</p>
              ) : (
                <div>
                  <p>❌ Not quite. The answer is: <strong>{blank.answer}</strong></p>
                  <button onClick={handleReset} className="mt-2 underline text-sm hover:opacity-70">
                    Try again
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DndContext>
  );
}
