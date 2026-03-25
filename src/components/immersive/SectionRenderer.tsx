"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { Section } from "@/types/immersive-content";
import BlockRenderer from "./BlockRenderer";

interface SectionRendererProps {
  section: Section;
  onStartQuiz: (section: Section) => void;
  pageImages?: Record<number, string>;
}

export default function SectionRenderer({ section, onStartQuiz, pageImages }: SectionRendererProps) {
  const [quizStarted, setQuizStarted] = useState(false);

  return (
    <div className="mb-16">
      {/* Section title */}
      <h2 className="font-display font-bold text-2xl md:text-3xl mb-6" style={{ color: "var(--l-text)" }}>
        {section.title}
      </h2>

      {/* Learning objectives */}
      <div className="rounded-xl p-5 mb-8" style={{ background: "var(--l-bg-card)", border: "1px solid var(--l-border-strong)" }}>
        <p className="text-sm font-semibold mb-3" style={{ color: "var(--l-text2)" }}>
          After this section, you&apos;ll be able to:
        </p>
        <ul className="list-none text-sm space-y-2" style={{ color: "var(--l-text)" }}>
          {section.learning_objectives.map((obj, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-brand-coral-500 mt-0.5">✦</span>
              <span>{obj}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Content blocks */}
      {section.blocks.map((block, i) => (
        <BlockRenderer key={i} block={block} pageImages={pageImages} />
      ))}

      {/* Chapter Check entry */}
      {section.end_quiz && !quizStarted && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 bg-gradient-to-br from-brand-coral-500 to-orange-600 rounded-2xl p-8 text-center text-white shadow-lg"
        >
          <h3 className="text-2xl font-bold mb-2">
            🎮 {section.end_quiz.title}
          </h3>
          <p className="text-white/80 mb-1">
            You&apos;ve finished this section!
          </p>
          <p className="text-white/80 mb-6">
            Test your understanding with a quick quiz.
          </p>

          <div className="flex items-center justify-center gap-6 text-sm font-medium text-white/70 mb-6">
            <span>📝 {section.end_quiz.questions.length} questions</span>
            <span>⏱️ ~2 min</span>
            <span>🏆 Up to {section.end_quiz.questions.reduce((sum, q) => sum + q.points, 0)} pts</span>
          </div>

          <button
            onClick={() => {
              setQuizStarted(true);
              onStartQuiz(section);
            }}
            className="bg-white text-brand-coral-600 font-bold px-8 py-3.5 rounded-full hover:bg-gray-100 transition-all shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
          >
            Start Challenge 🚀
          </button>
        </motion.div>
      )}
    </div>
  );
}
