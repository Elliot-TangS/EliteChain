"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { DragToSort as DragToSortData } from "@/types/immersive-content";
import { playCorrect, playWrong, playClick } from "@/lib/game-sounds";

interface Props {
  data: DragToSortData;
  onComplete?: () => void;
}

/* ── Sortable item ─────────────────────────────────────────────── */

interface SortableItemProps {
  item: { text: string; originalIndex: number };
  position: number;
  total: number;
  isSelected: boolean;
  isWrong: boolean;
  isSubmittedCorrect: boolean;
  submitted: boolean;
  onTap: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function SortableItem({
  item,
  position,
  total,
  isSelected,
  isWrong,
  isSubmittedCorrect,
  submitted,
  onTap,
  onMoveUp,
  onMoveDown,
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `item-${item.originalIndex}` });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    position: "relative",
  };

  return (
    <motion.div
      ref={setNodeRef}
      layout={!isDragging}
      animate={isWrong ? { x: [0, -6, 6, -4, 4, 0] } : {}}
      transition={isWrong ? { duration: 0.4 } : { layout: { duration: 0.25 } }}
      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
        isDragging
          ? ""
          : isSubmittedCorrect
          ? ""
          : isWrong
          ? ""
          : isSelected
          ? ""
          : "bg-[var(--l-game-card)] border-[var(--l-game-card-border)]"
      }`}
      style={{
        ...style,
        ...(isDragging
          ? { background: "var(--l-selected-bg)", borderColor: "var(--l-selected-border)", boxShadow: "0 10px 15px -3px rgba(0,0,0,.1)", opacity: 0.9 }
          : isSubmittedCorrect
          ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)" }
          : isWrong
          ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)" }
          : isSelected
          ? { background: "var(--l-selected-bg)", borderColor: "var(--l-selected-border)" }
          : undefined),
      }}
    >
      {/* Drag handle */}
      {!submitted && (
        <button
          className="shrink-0 text-[var(--l-text3)] hover:text-[var(--l-text2)] cursor-grab active:cursor-grabbing"
          style={{ touchAction: "none" }}
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder: ${item.text}`}
        >
          <GripVertical size={18} />
        </button>
      )}

      {/* Position number */}
      <span
        className="text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0"
        style={
          isSubmittedCorrect
            ? { background: "var(--l-correct-bg)", color: "var(--l-correct-text)" }
            : isWrong
            ? { background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)" }
            : { background: "var(--l-game-card)", color: "var(--l-text2)" }
        }
      >
        {position + 1}
      </span>

      {/* Item text – tap to swap */}
      <button
        onClick={onTap}
        disabled={submitted}
        className="flex-1 text-sm font-semibold text-[var(--l-text)] text-left cursor-pointer"
      >
        {item.text}
      </button>

      {/* Up / Down arrows */}
      {!submitted && (
        <div className="flex flex-col gap-0.5 shrink-0">
          <button
            onClick={onMoveUp}
            disabled={position === 0}
            className="text-[var(--l-text3)] hover:text-[var(--l-text)] disabled:opacity-20 text-xs cursor-pointer"
          >
            ▲
          </button>
          <button
            onClick={onMoveDown}
            disabled={position === total - 1}
            className="text-[var(--l-text3)] hover:text-[var(--l-text)] disabled:opacity-20 text-xs cursor-pointer"
          >
            ▼
          </button>
        </div>
      )}
    </motion.div>
  );
}

/* ── Main component ────────────────────────────────────────────── */

export default function DragToSortGame({ data, onComplete }: Props) {
  // Deterministic shuffle
  const shuffled = useMemo(() => {
    const arr = data.items.map((text, i) => ({ text, originalIndex: i }));
    let seed = data.prompt.length + data.items.length;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 16807 + 11) % 2147483647;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [data.items, data.prompt]);

  const [order, setOrder] = useState(shuffled);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [wrongIndices, setWrongIndices] = useState<Set<number>>(new Set());
  const completedRef = useRef(false);

  useEffect(() => {
    if (submitted && !completedRef.current) {
      completedRef.current = true;
      setTimeout(() => onComplete?.(), 1200);
    }
  }, [submitted, onComplete]);

  // dnd-kit sensors
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: { distance: 5 },
  });
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: { delay: 150, tolerance: 5 },
  });
  const sensors = useSensors(pointerSensor, touchSensor);

  // Sortable ids derived from current order
  const sortableIds = useMemo(
    () => order.map((item) => `item-${item.originalIndex}`),
    [order],
  );

  // Drag end handler
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    playClick();
    setOrder((prev) => {
      const oldIndex = prev.findIndex(
        (item) => `item-${item.originalIndex}` === active.id,
      );
      const newIndex = prev.findIndex(
        (item) => `item-${item.originalIndex}` === over.id,
      );
      return arrayMove(prev, oldIndex, newIndex);
    });
    setSelectedIdx(null);
  };

  // Tap-to-swap fallback
  const handleTap = (idx: number) => {
    if (submitted) return;
    if (selectedIdx === null) {
      setSelectedIdx(idx);
    } else if (selectedIdx === idx) {
      setSelectedIdx(null);
    } else {
      playClick();
      setOrder((prev) => {
        const next = [...prev];
        [next[selectedIdx], next[idx]] = [next[idx], next[selectedIdx]];
        return next;
      });
      setSelectedIdx(null);
    }
  };

  // Arrow-key move fallback
  const moveItem = (idx: number, dir: -1 | 1) => {
    if (submitted) return;
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    playClick();
    setOrder((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleSubmit = () => {
    const userOrder = order.map((item) => item.originalIndex);
    const correct = data.correct_order.every(
      (correctIdx, pos) => userOrder[pos] === correctIdx,
    );
    setIsCorrect(correct);
    setSubmitted(true);
    correct ? playCorrect() : playWrong();

    if (!correct) {
      const wrong = new Set<number>();
      userOrder.forEach((idx, pos) => {
        if (data.correct_order[pos] !== idx) wrong.add(pos);
      });
      setWrongIndices(wrong);
    }
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-2 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        📋 {data.prompt}
      </p>
      <p className="text-xs text-[var(--l-text2)] mb-5">
        Drag items to reorder, tap two items to swap, or use arrows.
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sortableIds}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2 mb-5">
            {order.map((item, i) => (
              <SortableItem
                key={item.originalIndex}
                item={item}
                position={i}
                total={order.length}
                isSelected={selectedIdx === i}
                isWrong={wrongIndices.has(i)}
                isSubmittedCorrect={submitted && isCorrect}
                submitted={submitted}
                onTap={() => handleTap(i)}
                onMoveUp={() => moveItem(i, -1)}
                onMoveDown={() => moveItem(i, 1)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {/* Submit / Feedback */}
      {!submitted ? (
        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded-full font-bold text-sm transition-colors cursor-pointer"
            style={{ background: "var(--l-accent-solid)", color: "var(--l-btn-primary-text)" }}
          >
            Check Order
          </button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl text-sm font-medium"
          style={
            isCorrect
              ? { background: "var(--l-correct-bg)", color: "var(--l-correct-text)", border: "1px solid var(--l-correct-border)" }
              : { background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)", border: "1px solid var(--l-wrong-border)" }
          }
        >
          {isCorrect ? (
            <p>🎉 Perfect order!</p>
          ) : (
            <p>
              <span className="font-bold">Correct order:</span>{" "}
              {data.correct_order.map((idx) => data.items[idx]).join(" → ")}
            </p>
          )}
          {data.explanation && (
            <p className="mt-1 text-xs opacity-80">{data.explanation}</p>
          )}
        </motion.div>
      )}
    </div>
  );
}