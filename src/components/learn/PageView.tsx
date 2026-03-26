"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ContentBlock } from "@/types/immersive-content";
import type { LearningPage } from "@/lib/pages";
import BlockRenderer from "@/components/immersive/BlockRenderer";
import { ArrowRight, CheckCircle, Lock } from "lucide-react";

interface PageViewProps {
  page: LearningPage;
  pageImages?: Record<number, string>;
  isLast: boolean;
  onComplete: () => void;
}

export default function PageView({ page, pageImages, isLast, onComplete }: PageViewProps) {
  const [gateCompleted, setGateCompleted] = useState(false);
  const [showContinue, setShowContinue] = useState(!page.hasGate);

  // When an interactive element is interacted with, unlock the continue button
  const handleInteraction = () => {
    if (!gateCompleted) {
      setGateCompleted(true);
      setShowContinue(true);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-6 py-10">
      {/* Page content blocks */}
      <AnimatePresence mode="wait">
        <motion.div
          key={page.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {page.blocks.map((block, i) => {
            const isGateBlock = page.hasGate && i === page.blocks.length - 1 && block.type === "interactive";

            return (
              <div
                key={i}
                onClick={isGateBlock ? handleInteraction : undefined}
                onKeyDown={isGateBlock ? handleInteraction : undefined}
              >
                <BlockRenderer block={block} pageImages={pageImages} />
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Continue / Complete button */}
      <motion.div
        className="mt-12 mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: showContinue ? 1 : 0.4, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {!showContinue && page.hasGate ? (
          <div className="flex items-center justify-center gap-2 text-gray-400 py-4">
            <Lock className="w-4 h-4" />
            <span className="text-sm font-medium">Complete the activity above to continue</span>
          </div>
        ) : (
          <button
            onClick={onComplete}
            disabled={!showContinue}
            className="w-full flex items-center justify-center gap-2 bg-brand-coral-500 text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-brand-coral-600 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLast ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Complete Section
              </>
            ) : (
              <>
                Continue
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        )}
      </motion.div>
    </div>
  );
}
