"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { SliderGuess as SliderGuessData } from "@/types/immersive-content";

interface SliderGuessProps {
  data: SliderGuessData;
  onComplete?: () => void;
}

export default function SliderGuess({ data, onComplete }: SliderGuessProps) {
  const [value, setValue] = useState(Math.round((data.min + data.max) / 2));
  const [locked, setLocked] = useState(false);

  const diff = Math.abs(value - data.correct);
  const isClose = diff <= data.tolerance;

  const getFeedback = () => {
    if (diff <= data.tolerance * 0.5) return { emoji: "🎯", text: "Incredible guess!", color: "text-amber-600" };
    if (diff <= data.tolerance) return { emoji: "✨", text: "So close!", color: "text-emerald-600" };
    if (diff <= (data.max - data.min) * 0.15) return { emoji: "👍", text: "Not bad!", color: "text-blue-600" };
    return { emoji: "😄", text: "That's why we're learning this!", color: "text-violet-600" };
  };

  const feedback = getFeedback();

  const correctPercent = ((data.correct - data.min) / (data.max - data.min)) * 100;
  const userPercent = ((value - data.min) / (data.max - data.min)) * 100;

  return (
    <div className="my-8 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-2xl border border-teal-100 p-6">
      <p className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
        🤔 Guess the number
      </p>
      <h4 className="text-lg font-bold text-gray-900 mb-6">{data.question}</h4>

      {/* Slider */}
      <div className="relative mb-4">
        <input
          type="range"
          min={data.min}
          max={data.max}
          value={value}
          onChange={(e) => !locked && setValue(Number(e.target.value))}
          disabled={locked}
          className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-teal-500 disabled:cursor-not-allowed"
        />

        {/* Labels */}
        <div className="flex justify-between text-xs font-medium text-gray-500 mt-1">
          <span>{data.min}{data.unit}</span>
          <span>{data.max}{data.unit}</span>
        </div>

        {/* User value display */}
        <div className="text-center mt-3">
          <span className="text-3xl font-bold text-teal-700">{value}</span>
          <span className="text-lg text-teal-500 ml-1">{data.unit}</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!locked ? (
          <motion.button
            key="lock"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => { setLocked(true); onComplete?.(); }}
            className="w-full py-3 rounded-xl font-bold text-sm bg-teal-600 text-white hover:bg-teal-700 shadow-md transition-all"
          >
            Lock in my guess 🔒
          </motion.button>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Result comparison */}
            <div className="bg-white rounded-xl border border-teal-100 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Your guess:</span>
                <span className="text-lg font-bold text-teal-700">{value}{data.unit}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Actual answer:</span>
                <span className="text-lg font-bold text-teal-900">{data.correct}{data.unit}</span>
              </div>

              {/* Visual bar */}
              <div className="relative w-full h-4 bg-gray-100 rounded-full overflow-visible mt-2">
                {/* Correct marker */}
                <motion.div
                  initial={{ left: `${userPercent}%` }}
                  animate={{ left: `${correctPercent}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-teal-600 rounded-full border-2 border-white shadow"
                  style={{ marginLeft: "-8px" }}
                />
                {/* User marker (stays) */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-orange-400 rounded-full border-2 border-white shadow"
                  style={{ left: `${userPercent}%`, marginLeft: "-6px" }}
                />
              </div>

              <p className={`text-center text-lg font-bold ${feedback.color} mt-2`}>
                {feedback.emoji} {feedback.text}
              </p>
            </div>

            {/* Fun fact */}
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
              <p className="text-sm text-amber-900 font-medium">
                💡 {data.fun_fact}
              </p>
            </div>

            {isClose && (
              <motion.p
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-center text-sm font-bold text-amber-600"
              >
                🏆 Only 23% of learners got this close!
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
