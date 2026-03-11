"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { FillInBlank as FillInBlankData } from "@/types/immersive-content";

interface FillInBlankProps {
  data: FillInBlankData;
  onComplete?: () => void;
}

export default function FillInBlank({ data, onComplete }: FillInBlankProps) {
  const blank = data.blanks[0]; // Support single blank for now
  const allOptions = [blank.answer, ...blank.distractors].sort(() => Math.random() - 0.5);

  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [usedOptions] = useState<Set<string>>(new Set());

  const isCorrect = selectedWord === blank.answer;

  // Split the sentence by ___ to render the blank
  const parts = data.sentence.split("___");

  const handleSelect = (word: string) => {
    if (submitted) return;
    setSelectedWord(word);
  };

  const handleSubmit = () => {
    if (!selectedWord) return;
    setSubmitted(true);
    // Fire completion on any submission (correct or not — they engaged)
    onComplete?.();
  };

  const handleReset = () => {
    setSelectedWord(null);
    setSubmitted(false);
  };

  return (
    <div className="my-8 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl border border-indigo-100 p-6">
      <p className="text-sm font-bold text-gray-700 mb-5 flex items-center gap-2">
        ✏️ Fill in the blank
      </p>

      {/* Sentence with blank */}
      <div className="text-[16px] leading-[2] text-gray-800 mb-6 font-medium">
        {parts[0]}
        <span
          className={`inline-block min-w-[120px] px-3 py-0.5 mx-1 rounded-lg border-2 text-center transition-all ${
            submitted
              ? isCorrect
                ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                : "border-red-400 bg-red-50 text-red-700"
              : selectedWord
              ? "border-brand-coral-400 bg-orange-50 text-brand-coral-700"
              : "border-dashed border-gray-300 bg-white text-gray-400"
          }`}
        >
          {selectedWord || "______"}
          {submitted && (
            <span className="ml-2">{isCorrect ? "✓" : "✗"}</span>
          )}
        </span>
        {parts[1]}
      </div>

      {/* Word options */}
      <div className="flex flex-wrap gap-3 mb-5">
        {allOptions.map((word) => {
          const isSelected = selectedWord === word;
          const isUsed = usedOptions.has(word);
          return (
            <button
              key={word}
              onClick={() => handleSelect(word)}
              disabled={submitted || isUsed}
              className={`px-5 py-2.5 rounded-xl border-2 font-bold text-sm transition-all ${
                isSelected
                  ? "border-brand-coral-500 bg-brand-coral-500 text-white shadow-md scale-105"
                  : submitted
                  ? "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "border-gray-200 bg-white text-gray-800 hover:border-brand-coral-300 hover:bg-orange-50 cursor-pointer"
              }`}
            >
              {word}
            </button>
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
                ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            Check Answer ✓
          </motion.button>
        ) : (
          <motion.div
            key="feedback"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-xl text-sm font-medium ${
              isCorrect ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-red-50 text-red-800 border border-red-200"
            }`}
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
  );
}
