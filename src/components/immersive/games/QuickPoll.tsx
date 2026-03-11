"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { QuickPoll as QuickPollData } from "@/types/immersive-content";

interface QuickPollProps {
  data: QuickPollData;
  onComplete?: () => void;
}

const POLL_COLORS = ["#E21B3C", "#1368CE", "#D89E00", "#26890C", "#8B5CF6", "#EC4899"];

export default function QuickPoll({ data, onComplete }: QuickPollProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleVote = (index: number) => {
    if (showResults) return;
    setSelected(index);
    // Small delay, then reveal results
    setTimeout(() => {
      setShowResults(true);
      onComplete?.();
    }, 400);
  };

  return (
    <div className="my-8 bg-gradient-to-br from-violet-50 to-fuchsia-50 rounded-2xl border border-violet-100 p-6">
      <p className="text-sm font-bold text-gray-700 mb-1 flex items-center gap-2">
        💬 Quick Poll
      </p>
      <p className="text-[15px] font-medium text-gray-500 mb-5 italic">
        No right or wrong — see what others think
      </p>
      <h4 className="text-lg font-bold text-gray-900 mb-5">{data.question}</h4>

      {!showResults ? (
        <div className="space-y-3">
          {data.options.map((option, i) => (
            <button
              key={i}
              onClick={() => handleVote(i)}
              className={`w-full p-4 rounded-xl border-2 flex items-center gap-3 text-left transition-all ${
                selected === i
                  ? "border-violet-500 bg-violet-100 shadow-sm scale-[1.01]"
                  : "border-gray-200 bg-white hover:border-violet-300 hover:bg-violet-50"
              }`}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{ backgroundColor: POLL_COLORS[i % POLL_COLORS.length] }}
              >
                {String.fromCharCode(65 + i)}
              </div>
              <span className="font-bold text-gray-800 text-[15px]">{option}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
            📊 What other learners chose:
          </p>
          {data.community_results.map((result, i) => {
            const isUserChoice = data.options[selected!] === result.option;
            return (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm font-bold text-gray-700 w-24 shrink-0 truncate">
                  {result.option}
                </span>
                <div className="flex-1 bg-gray-100 rounded-full h-8 overflow-hidden relative">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.percentage}%` }}
                    transition={{ duration: 0.8, delay: i * 0.15, ease: "easeOut" }}
                    className="h-full rounded-full flex items-center justify-end pr-3"
                    style={{ backgroundColor: POLL_COLORS[i % POLL_COLORS.length] + "CC" }}
                  >
                    <span className="text-white text-xs font-bold">{result.percentage}%</span>
                  </motion.div>
                </div>
                {isUserChoice && (
                  <span className="text-xs font-bold text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full shrink-0">
                    You
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
