"use client";

import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playClick, playCorrect, playWrong, playComplete } from "@/lib/game-sounds";
import type { ConceptMap as ConceptMapData } from "@/types/immersive-content";

interface ConceptMapProps {
  data: ConceptMapData;
  onComplete?: () => void;
}

interface Connection {
  from: number;
  to: number;
}

interface NodePos {
  x: number;
  y: number;
}

export default function ConceptMap({ data, onComplete }: ConceptMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [positions, setPositions] = useState<NodePos[]>(() =>
    data.nodes.map((_, i) => ({
      x: 30 + (i % 3) * 120,
      y: 20 + Math.floor(i / 3) * 90,
    }))
  );
  const [connections, setConnections] = useState<Connection[]>([]);
  const [connecting, setConnecting] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [dragging, setDragging] = useState<number | null>(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  const handleNodeMouseDown = (i: number, e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    dragOffset.current = { x: clientX - rect.left - positions[i].x, y: clientY - rect.top - positions[i].y };
    setDragging(i);
  };

  const handleMouseMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (dragging === null || submitted) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    const x = Math.max(0, Math.min(rect.width - 80, clientX - rect.left - dragOffset.current.x));
    const y = Math.max(0, Math.min(rect.height - 40, clientY - rect.top - dragOffset.current.y));
    setPositions((prev) => prev.map((p, idx) => (idx === dragging ? { x, y } : p)));
  }, [dragging, submitted]);

  const handleMouseUp = () => setDragging(null);

  const handleNodeClick = (i: number) => {
    if (submitted || dragging !== null) return;
    if (connecting === null) {
      setConnecting(i);
      playClick();
    } else if (connecting === i) {
      setConnecting(null);
    } else {
      const exists = connections.some(
        (c) => (c.from === connecting && c.to === i) || (c.from === i && c.to === connecting)
      );
      if (!exists) {
        setConnections((prev) => [...prev, { from: connecting, to: i }]);
        playClick();
      }
      setConnecting(null);
    }
  };

  const removeConnection = (idx: number) => {
    if (submitted) return;
    setConnections((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = () => {
    if (connections.length === 0) return;
    setSubmitted(true);
    // Score: check how many expected connections are present
    const matchCount = data.expected_connections.filter(([fromIdx, toIdx]) =>
      connections.some(
        (c) => (c.from === fromIdx && c.to === toIdx) || (c.from === toIdx && c.to === fromIdx)
      )
    ).length;
    matchCount >= data.expected_connections.length * 0.6 ? playCorrect() : playWrong();
    setTimeout(() => { playComplete(); onComplete?.(); }, 600);
  };

  const matchedExpected = submitted
    ? data.expected_connections.filter(([fromIdx, toIdx]) =>
        connections.some((c) => (c.from === fromIdx && c.to === toIdx) || (c.from === toIdx && c.to === fromIdx))
      ).length
    : 0;

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-2 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        🧠 {data.instruction}
      </p>
      <p className="text-xs mb-4" style={{ color: "var(--l-text3)" }}>
        {connecting !== null ? `Click another node to connect with "${data.nodes[connecting]}"` : "Click a node to start connecting, drag to reposition"}
      </p>

      {/* Canvas */}
      <div
        ref={containerRef}
        className="relative rounded-xl overflow-hidden mb-4 select-none"
        style={{ background: "var(--l-game-card)", border: "1px solid var(--l-game-card-border)", height: "320px", touchAction: "none" }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
      >
        {/* Connection lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
          {connections.map((conn, ci) => {
            const from = positions[conn.from];
            const to = positions[conn.to];
            const isCorrect = submitted && data.expected_connections.some(
              ([fi, ti]) => (conn.from === fi && conn.to === ti) || (conn.from === ti && conn.to === fi)
            );
            const isWrong = submitted && !isCorrect;
            return (
              <g key={ci} onClick={() => removeConnection(ci)} style={{ cursor: submitted ? "default" : "pointer", pointerEvents: "auto" }}>
                <line
                  x1={from.x + 40} y1={from.y + 18} x2={to.x + 40} y2={to.y + 18}
                  stroke={submitted ? (isCorrect ? "var(--l-correct-text)" : "var(--l-wrong-text)") : "var(--l-concept-accent)"}
                  strokeWidth={isWrong ? 1.5 : 2.5}
                  strokeDasharray={isWrong ? "4 4" : undefined}
                  opacity={isWrong ? 0.5 : 0.8}
                />
              </g>
            );
          })}
        </svg>

        {/* Nodes */}
        {data.nodes.map((node, i) => (
          <div
            key={i}
            className="absolute px-3 py-1.5 rounded-lg text-xs font-bold cursor-grab active:cursor-grabbing transition-shadow"
            style={{
              left: positions[i].x,
              top: positions[i].y,
              zIndex: dragging === i ? 10 : 2,
              background: connecting === i ? "var(--l-concept-accent)" : "var(--l-game-card)",
              color: connecting === i ? "var(--l-btn-primary-text)" : "var(--l-text)",
              border: `2px solid ${connecting === i ? "var(--l-concept-accent)" : "var(--l-game-card-border)"}`,
              boxShadow: dragging === i ? "0 4px 12px rgba(0,0,0,0.15)" : undefined,
            }}
            onMouseDown={(e) => handleNodeMouseDown(i, e)}
            onTouchStart={(e) => handleNodeMouseDown(i, e)}
            onClick={() => handleNodeClick(i)}
          >
            {node}
          </div>
        ))}
      </div>

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={connections.length === 0}
          className="w-full py-3 rounded-xl font-bold text-sm transition-all"
          style={{
            background: connections.length > 0 ? "var(--l-concept-accent)" : "var(--l-game-card)",
            color: connections.length > 0 ? "var(--l-btn-primary-text)" : "var(--l-text4)",
            border: connections.length > 0 ? undefined : "1px solid var(--l-game-card-border)",
          }}
        >
          Submit Map ({connections.length} connections) ✓
        </button>
      ) : (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
            <p className="text-sm font-bold" style={{ color: matchedExpected >= data.expected_connections.length * 0.6 ? "var(--l-correct-text)" : "var(--l-wrong-text)" }}>
              {matchedExpected}/{data.expected_connections.length} key connections found
              {matchedExpected === data.expected_connections.length && " — Perfect map!"}
            </p>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
