"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import type { BreathingBreak } from "@/types/immersive-content";
import { playChime } from "@/lib/game-sounds";

interface Props {
  data: BreathingBreak;
  onComplete?: () => void;
}

export default function BreathingBreakGame({ data, onComplete }: Props) {
  const [started, setStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(data.duration_seconds);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const completedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const finish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    playChime();

    if (timerRef.current) clearInterval(timerRef.current);
    if (phaseRef.current) clearInterval(phaseRef.current);
    timerRef.current = null;
    phaseRef.current = null;

    onComplete?.();
  }, [onComplete]);

  // Countdown timer
  useEffect(() => {
    if (!started) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          finish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started, finish]);

  // Breathing phase cycle: 4s in, 4s out
  useEffect(() => {
    if (!started) return;

    setPhase("in");
    phaseRef.current = setInterval(() => {
      setPhase((prev) => (prev === "in" ? "out" : "in"));
    }, 4000);

    return () => {
      if (phaseRef.current) clearInterval(phaseRef.current);
    };
  }, [started]);

  const handleSkip = () => {
    finish();
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <p className="text-sm font-bold mb-2">
        {data.prompt}
      </p>
      <p className="text-sm text-[var(--l-text2)] mb-5">{data.message}</p>

      {!started ? (
        <div className="text-center">
          <motion.button
            onClick={() => { setStarted(true); playChime(); }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="py-3 px-8 rounded-xl font-bold text-sm text-white shadow-md cursor-pointer transition-colors"
            style={{ background: "var(--l-correct-text)" }}
          >
            Begin
          </motion.button>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          {/* Breathing circle */}
          <div className="relative flex items-center justify-center w-48 h-48 mb-5">
            {/* Outer subtle ring */}
            <div className="absolute inset-0 rounded-full border-2" style={{ borderColor: "var(--l-correct-border)" }} />

            {/* Animated breathing circle */}
            <motion.div
              animate={{
                scale: phase === "in" ? 1 : 0.55,
                opacity: phase === "in" ? 0.8 : 0.4,
              }}
              transition={{
                duration: 4,
                ease: "easeInOut",
              }}
              className="w-32 h-32 rounded-full"
              style={{ background: "linear-gradient(to bottom right, var(--l-correct-text), var(--l-accent-text))" }}
            />

            {/* Phase text overlay */}
            <motion.p
              key={phase}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="absolute text-sm font-semibold" style={{ color: "var(--l-correct-text)" }}
            >
              {phase === "in" ? "Breathe in..." : "Breathe out..."}
            </motion.p>
          </div>

          {/* Countdown */}
          <p className="text-lg font-bold mb-2" style={{ color: "var(--l-correct-text)" }}>
            {formatTime(timeLeft)}
          </p>

          {/* Tip */}
          <p className="text-xs text-[var(--l-text2)] mb-5 text-center max-w-xs">
            {data.tip}
          </p>

          {/* Skip button */}
          <button
            onClick={handleSkip}
            className="text-sm font-medium text-[var(--l-text3)] hover:text-[var(--l-text2)] cursor-pointer transition-colors"
          >
            Skip
          </button>
        </div>
      )}
    </div>
  );
}
