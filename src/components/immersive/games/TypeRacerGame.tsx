"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { TypeRacer } from "@/types/immersive-content";
import { playComplete, playClick } from "@/lib/game-sounds";

interface TypeRacerGameProps {
  data: TypeRacer;
  onComplete?: () => void;
}

export default function TypeRacerGame({ data, onComplete }: TypeRacerGameProps) {
  const [typedText, setTypedText] = useState("");
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(data.time_limit);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedRef = useRef(false);

  const target = data.target_text;

  const finishGame = useCallback((typed: string) => {
    if (completedRef.current) return;
    completedRef.current = true;

    setFinished(true);
    setEndTime(Date.now());
    playComplete();

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Call onComplete after 1.2s delay
    if (onComplete) {
      setTimeout(() => {
        onComplete();
      }, 1200);
    }
  }, [onComplete]);

  // Timer countdown
  useEffect(() => {
    if (!started || finished) return;

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          finishGame(typedText);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [started, finished, finishGame]);

  // Check completion when text is fully typed
  useEffect(() => {
    if (started && !finished && typedText.length >= target.length) {
      finishGame(typedText);
    }
  }, [typedText, started, finished, target.length, finishGame]);

  const handleStart = () => {
    playClick();
    setStarted(true);
    setStartTime(Date.now());
    setTimeRemaining(data.time_limit);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (finished) return;
    const value = e.target.value;
    if (value.length <= target.length) {
      setTypedText(value);
    }
  };

  const handleReset = () => {
    completedRef.current = false;
    setTypedText("");
    setStarted(false);
    setFinished(false);
    setTimeRemaining(data.time_limit);
    setStartTime(null);
    setEndTime(null);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // Calculate stats
  const correctChars = typedText
    .split("")
    .filter((ch, i) => ch === target[i]).length;
  const accuracy =
    typedText.length > 0
      ? Math.round((correctChars / typedText.length) * 100)
      : 0;

  const elapsedMs =
    startTime && endTime
      ? endTime - startTime
      : startTime
      ? Date.now() - startTime
      : 0;
  const elapsedMin = elapsedMs / 60000;
  const wordCount = typedText.trim().split(/\s+/).filter(Boolean).length;
  const wpm = elapsedMin > 0 ? Math.round(wordCount / elapsedMin) : 0;

  const timerFraction = timeRemaining / data.time_limit;

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm font-bold flex items-center gap-2">
          Type Racer
        </p>
        {started && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-sm font-bold px-3 py-1 rounded-full"
            style={
              timeRemaining <= 5
                ? { background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)" }
                : { background: "var(--l-correct-bg)", color: "var(--l-correct-text)" }
            }
          >
            {timeRemaining}s
          </motion.span>
        )}
      </div>

      {/* Prompt */}
      <p className="text-sm text-[var(--l-text2)] mb-4">{data.prompt}</p>

      {/* Timer bar */}
      {started && (
        <div className="w-full h-2 bg-[var(--l-game-card-hover)] rounded-full mb-5 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: timeRemaining <= 5 ? "var(--l-wrong-text)" : "var(--l-correct-text)" }}
            initial={{ width: "100%" }}
            animate={{ width: `${timerFraction * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      )}

      {/* Target text display */}
      <div className="bg-[var(--l-game-card)] rounded-xl border border-[var(--l-game-card-border)] p-4 mb-4 font-mono text-base leading-relaxed select-none min-h-[60px]">
        {target.split("").map((char, i) => {
          let charColor = "var(--l-text4)";
          let charBg: string | undefined;
          if (i < typedText.length) {
            if (typedText[i] === char) {
              charColor = "var(--l-correct-text)";
            } else {
              charColor = "var(--l-wrong-text)";
              charBg = "var(--l-wrong-bg)";
            }
          }
          const isCursor = i === typedText.length && started && !finished;
          return (
            <span
              key={i}
              className={`transition-colors duration-100`}
              style={{
                color: charColor,
                background: charBg,
                ...(isCursor ? { borderBottom: "2px solid var(--l-correct-text)" } : {}),
              }}
            >
              {char}
            </span>
          );
        })}
      </div>

      {/* Input field */}
      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            {!started ? (
              <motion.button
                onClick={handleStart}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 rounded-xl font-bold text-sm shadow-md cursor-pointer transition-colors"
                style={{ background: "var(--l-correct-text)", color: "var(--l-btn-primary-text)" }}
              >
                Start Typing
              </motion.button>
            ) : (
              <input
                ref={inputRef}
                type="text"
                value={typedText}
                onChange={handleInput}
                autoFocus
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                placeholder="Start typing..."
                className="w-full px-4 py-3 rounded-xl border-2 bg-[var(--l-game-card)] text-[var(--l-text)] font-mono text-sm focus:outline-none transition-all"
                style={{ borderColor: "var(--l-correct-border)" }}
              />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="bg-[var(--l-game-card)] rounded-xl p-5"
            style={{ border: "1px solid var(--l-correct-border)" }}
          >
            <p className="text-sm font-bold text-[var(--l-text)] mb-4">Results</p>

            <div className="grid grid-cols-3 gap-4 mb-4">
              {/* WPM */}
              <div className="text-center">
                <p className="text-2xl font-bold" style={{ color: "var(--l-correct-text)" }}>{wpm}</p>
                <p className="text-xs text-[var(--l-text2)] mt-1">WPM</p>
              </div>

              {/* Accuracy */}
              <div className="text-center">
                <p className="text-2xl font-bold" style={{ color: "var(--l-correct-text)" }}>{accuracy}%</p>
                <p className="text-xs text-[var(--l-text2)] mt-1">Accuracy</p>
              </div>

              {/* Characters */}
              <div className="text-center">
                <p className="text-2xl font-bold" style={{ color: "var(--l-text3)" }}>
                  {typedText.length}/{target.length}
                </p>
                <p className="text-xs text-[var(--l-text2)] mt-1">Characters</p>
              </div>
            </div>

            {/* Feedback message */}
            <div
              className="text-center text-sm font-medium px-3 py-2 rounded-lg"
              style={
                accuracy >= 90
                  ? { background: "var(--l-correct-bg)", color: "var(--l-correct-text)" }
                  : accuracy >= 70
                  ? { background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)" }
                  : { background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)" }
              }
            >
              {typedText.length >= target.length
                ? accuracy >= 90
                  ? "Excellent typing!"
                  : accuracy >= 70
                  ? "Good effort, keep practicing!"
                  : "Keep trying, you will improve!"
                : "Time is up!"}
            </div>

            {/* Try again button */}
            <button
              onClick={handleReset}
              className="w-full mt-4 py-2.5 rounded-xl font-bold text-sm shadow-md cursor-pointer transition-colors"
              style={{ background: "var(--l-correct-text)", color: "var(--l-btn-primary-text)" }}
            >
              Try Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
