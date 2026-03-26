"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { LearningPage } from "@/lib/pages";
import BlockRenderer from "@/components/immersive/BlockRenderer";
import { ChevronRight, Lock } from "lucide-react";

interface PageRendererProps {
  page: LearningPage;
  sectionTitle: string;
  learningObjectives?: string[];
  isFirstPage: boolean;
  isCompleted: boolean;
  isNextLocked: boolean;
  isLastPage: boolean;
  onGateComplete: () => void;
  onNextPage: () => void;
  pageImages?: Record<number, string>;
}

export default function PageRenderer({
  page, sectionTitle, learningObjectives, isFirstPage, isCompleted,
  isNextLocked, isLastPage, onGateComplete, onNextPage, pageImages,
}: PageRendererProps) {
  const [gateCleared, setGateCleared] = useState(isCompleted);

  const handleGateComplete = () => {
    if (!gateCleared) { setGateCleared(true); onGateComplete(); }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-6 py-12">
      {isFirstPage && (
        <>
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-6" style={{ color: "var(--l-text)" }}>
            {sectionTitle}
          </h2>
          {learningObjectives && learningObjectives.length > 0 && (
            <div className="rounded-xl p-5 mb-8" style={{ background: "var(--l-bg-card)", border: "1px solid var(--l-border)" }}>
              <p className="text-sm font-medium mb-3" style={{ color: "var(--l-text3)" }}>
                After this section, you&apos;ll be able to:
              </p>
              <ul className="list-none text-sm space-y-2" style={{ color: "var(--l-text2)" }}>
                {learningObjectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">&#x2726;</span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {!isFirstPage && (
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--l-text3)" }}>
            {page.title}
          </span>
        </div>
      )}

      {page.blocks.map((block, i) => {
        const isGateBlock = page.hasGate && i === page.blocks.length - 1 && block.type === "interactive";
        return (
          <BlockRenderer key={i} block={block} pageImages={pageImages} onInteractiveComplete={isGateBlock ? handleGateComplete : undefined} />
        );
      })}

      <div className="mt-10 flex justify-center">
        {page.hasGate && !gateCleared ? (
          <div
            className="flex items-center gap-2 text-sm font-medium py-3 px-6 rounded-full"
            style={{ background: "var(--l-btn-secondary-bg)", border: "1px solid var(--l-btn-secondary-border)", color: "var(--l-btn-secondary-text)" }}
          >
            <Lock className="w-4 h-4" />
            <span>Complete the activity above to continue</span>
          </div>
        ) : !isLastPage ? (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={onNextPage}
            className="flex items-center gap-2 text-sm font-medium text-white py-3 px-8 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] transition-all active:scale-95"
          >
            <span>Continue</span>
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <p className="text-sm font-bold" style={{ color: "var(--l-correct-text)" }}>✅ Section complete!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
