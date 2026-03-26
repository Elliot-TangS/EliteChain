"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import type { VennDiagram as VennDiagramData } from "@/types/immersive-content";
import { playCorrect, playWrong, playClick } from "@/lib/game-sounds";

interface Props {
  data: VennDiagramData;
  onComplete?: () => void;
}

export default function VennDiagramGame({ data, onComplete }: Props) {
  // Shuffle items
  const shuffledItems = useMemo(() => {
    const arr = data.items.map((item, i) => ({ ...item, id: i }));
    let seed = data.prompt.length + data.items.length;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 16807 + 11) % 2147483647;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [data.items, data.prompt]);

  type Zone = "a" | "b" | "both";

  const [placements, setPlacements] = useState<Map<number, Zone>>(new Map());
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<Map<number, boolean>>(new Map());
  const completedRef = useRef(false);

  const unplacedItems = shuffledItems.filter((item) => !placements.has(item.id));
  const allPlaced = placements.size === data.items.length;

  useEffect(() => {
    if (submitted && !completedRef.current) {
      completedRef.current = true;
      setTimeout(() => onComplete?.(), 1200);
    }
  }, [submitted, onComplete]);

  const handleItemTap = (id: number) => {
    if (submitted) return;
    // If item is already placed, remove it
    if (placements.has(id)) {
      setPlacements((prev) => {
        const next = new Map(prev);
        next.delete(id);
        return next;
      });
      setSelectedItem(null);
      return;
    }
    setSelectedItem(selectedItem === id ? null : id);
  };

  const handleZoneTap = (zone: Zone) => {
    if (submitted || selectedItem === null) return;
    setPlacements((prev) => new Map(prev).set(selectedItem, zone));
    setSelectedItem(null);
    playClick();
  };

  const handleCheck = () => {
    const res = new Map<number, boolean>();
    data.items.forEach((item, i) => {
      const placement = placements.get(i);
      res.set(i, placement === item.zone);
    });
    setResults(res);
    setSubmitted(true);
    const allOk = Array.from(res.values()).every(Boolean);
    allOk ? playCorrect() : playWrong();
  };

  const getItemsInZone = (zone: Zone) =>
    shuffledItems.filter((item) => placements.get(item.id) === zone);

  const allCorrect = submitted && Array.from(results.values()).every(Boolean);

  const zoneConfig: { zone: Zone; label: string; borderVar: string; hoverBorderVar: string }[] = [
    {
      zone: "a",
      label: `Only ${data.label_a}`,
      borderVar: "var(--l-accent-border)",
      hoverBorderVar: "var(--l-accent-text)",
    },
    {
      zone: "both",
      label: "Both",
      borderVar: "var(--l-accent2-border)",
      hoverBorderVar: "var(--l-accent2-text)",
    },
    {
      zone: "b",
      label: `Only ${data.label_b}`,
      borderVar: "var(--l-accent2-border)",
      hoverBorderVar: "var(--l-accent2-text)",
    },
  ];

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-5">{data.prompt}</p>

      {/* Unplaced items */}
      {unplacedItems.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {unplacedItems.map((item) => {
            const isSelected = selectedItem === item.id;
            const isWrong = submitted && results.get(item.id) === false;
            const isRight = submitted && results.get(item.id) === true;

            return (
              <motion.button
                key={item.id}
                onClick={() => handleItemTap(item.id)}
                whileTap={{ scale: 0.95 }}
                className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all cursor-pointer ${
                  isRight
                    ? ""
                    : isWrong
                    ? ""
                    : isSelected
                    ? "shadow-sm"
                    : "bg-[var(--l-game-card)] border-[var(--l-game-card-border)] hover:border-[var(--l-border-strong)]"
                }`}
                style={
                  isRight
                    ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                    : isWrong
                    ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                    : isSelected
                    ? { background: "var(--l-selected-bg)", borderColor: "var(--l-selected-border)", color: "var(--l-selected-text)" }
                    : { color: "var(--l-text2)" }
                }
              >
                {item.text}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Instruction */}
      {!submitted && selectedItem !== null && (
        <p className="text-xs font-medium mb-3" style={{ color: "var(--l-selected-text)" }}>
          Now tap a zone below to place the selected item.
        </p>
      )}

      {/* Drop zones */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {zoneConfig.map(({ zone, label, borderVar, hoverBorderVar }) => {
          const zoneItems = getItemsInZone(zone);
          const isTargetable = !submitted && selectedItem !== null;
          const labelColor = zone === "a" ? "var(--l-accent-text)" : zone === "b" ? "var(--l-accent2-text)" : "var(--l-selected-text)";

          return (
            <motion.button
              key={zone}
              onClick={() => handleZoneTap(zone)}
              disabled={submitted || selectedItem === null}
              className="min-h-[120px] rounded-2xl border-2 p-3 flex flex-col transition-all cursor-pointer"
              style={{
                background: zone === "a" ? "var(--l-accent-bg)" : "var(--l-accent2-bg)",
                borderColor: isTargetable ? hoverBorderVar : borderVar,
                ...(isTargetable ? { boxShadow: `0 0 0 2px ${borderVar}` } : {}),
              }}
            >
              <span
                className="text-xs font-bold mb-2"
                style={{ color: labelColor }}
              >
                {label}
              </span>
              <div className="flex flex-wrap gap-1.5 flex-1">
                {zoneItems.map((item) => {
                  const isRight = submitted && results.get(item.id) === true;
                  const isWrong = submitted && results.get(item.id) === false;

                  return (
                    <motion.span
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        x: isWrong ? [0, -4, 4, -3, 3, 0] : 0,
                      }}
                      transition={isWrong ? { duration: 0.4 } : { duration: 0.2 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleItemTap(item.id);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        isRight
                          ? ""
                          : isWrong
                          ? ""
                          : "bg-[var(--l-game-card-hover)] border-[var(--l-game-card-border)] hover:border-[var(--l-border-strong)]"
                      }`}
                      style={
                        isRight
                          ? { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" }
                          : isWrong
                          ? { background: "var(--l-wrong-bg)", borderColor: "var(--l-wrong-border)", color: "var(--l-wrong-text)" }
                          : { color: "var(--l-text2)" }
                      }
                    >
                      {item.text}
                    </motion.span>
                  );
                })}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Check button */}
      {!submitted && allPlaced && (
        <div className="flex justify-end">
          <button
            onClick={handleCheck}
            className="px-5 py-2 rounded-full text-white font-bold text-sm transition-colors cursor-pointer"
            style={{ background: "var(--l-selected-text)" }}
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
            allCorrect
              ? { background: "var(--l-correct-bg)", color: "var(--l-correct-text)", borderColor: "var(--l-correct-border)" }
              : { background: "var(--l-warn-bg)", color: "var(--l-warn-label)", borderColor: "var(--l-warn-border)" }
          }
        >
          {allCorrect ? (
            <p className="font-bold">All items correctly placed!</p>
          ) : (
            <div>
              <p className="font-bold mb-2">Correct placements:</p>
              <ul className="space-y-1 text-xs">
                {data.items.map((item, i) => (
                  <li key={i}>
                    <span className="font-semibold">{item.text}</span>
                    {" — "}
                    {item.zone === "a"
                      ? `Only ${data.label_a}`
                      : item.zone === "b"
                      ? `Only ${data.label_b}`
                      : "Both"}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
