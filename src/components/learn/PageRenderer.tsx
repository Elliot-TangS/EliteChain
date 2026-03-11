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
  page,
  sectionTitle,
  learningObjectives,
  isFirstPage,
  isCompleted,
  isNextLocked,
  isLastPage,
  onGateComplete,
  onNextPage,
  pageImages,
}: PageRendererProps) {
  const [gateCleared, setGateCleared] = useState(isCompleted);

  const handleGateComplete = () => {
    if (!gateCleared) {
      setGateCleared(true);
      onGateComplete();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-6 py-12">
      {/* Section title + objectives only on first page */}
      {isFirstPage && (
        <>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-text-dark mb-6">
            {sectionTitle}
          </h2>

          {learningObjectives && learningObjectives.length > 0 && (
            <div className="bg-orange-50/50 rounded-xl p-5 mb-8 border border-orange-100">
              <p className="text-sm font-semibold text-text-gray mb-3">
                After this section, you&apos;ll be able to:
              </p>
              <ul className="list-none text-sm text-text-dark space-y-2">
                {learningObjectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-brand-coral-500 mt-0.5">✦</span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {/* Page title (if not the first page, show a subtle label) */}
      {!isFirstPage && (
        <div className="mb-6">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            {page.title}
          </span>
        </div>
      )}

      {/* Content blocks */}
      {page.blocks.map((block, i) => {
        const isGateBlock = page.hasGate && i === page.blocks.length - 1 && block.type === "interactive";
        return (
          <BlockRenderer
            key={i}
            block={block}
            pageImages={pageImages}
            onInteractiveComplete={isGateBlock ? handleGateComplete : undefined}
          />
        );
      })}

      {/* Next page button / completion indicator */}
      <div className="mt-10 flex justify-center">
        {page.hasGate && !gateCleared ? (
          <div className="flex items-center gap-2 text-sm text-gray-400 font-medium py-3 px-6 rounded-full bg-gray-50 border border-gray-200">
            <Lock className="w-4 h-4" />
            <span>Complete the activity above to continue</span>
          </div>
        ) : !isLastPage ? (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={onNextPage}
            className="flex items-center gap-2 text-sm font-bold text-white py-3 px-8 rounded-full bg-brand-coral-500 hover:bg-brand-coral-600 transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            <span>Continue</span>
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <p className="text-sm font-bold text-emerald-600">
              ✅ Section complete!
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
