"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";

const EDUCATION_OPTIONS = [
  { id: "elementary", icon: "🎒", label: "Elementary School" },
  { id: "middle", icon: "🏫", label: "Middle School" },
  { id: "high", icon: "🎓", label: "High School" },
  { id: "college", icon: "🏛️", label: "College / University" },
  { id: "professional", icon: "💼", label: "Professional / Post-grad" },
];

const GOAL_OPTIONS = [
  { id: "exam_prep", icon: "📝", label: "Exam Prep", desc: "Definitions, flashcards & quizzes" },
  { id: "class_study", icon: "📚", label: "Class Study", desc: "Deep concepts & background" },
  { id: "curiosity", icon: "✨", label: "Curiosity", desc: "Fun facts & easy explanations" },
  { id: "professional_use", icon: "🚀", label: "Professional", desc: "Summaries & real-world examples" },
];

const MODE_OPTIONS = [
  { id: "immersive_text", icon: "📖", label: "Reading", color: "from-indigo-400 to-indigo-500" },
  { id: "slides", icon: "📽️", label: "Slides", color: "from-violet-400 to-violet-500" },
  { id: "audio", icon: "🎧", label: "Audio", color: "from-cyan-400 to-cyan-500" },
  { id: "mindmap", icon: "🗺️", label: "Mindmaps", color: "from-amber-400 to-amber-500" },
];

interface LearningPreferencesProps {
  educationLevel: string;
  learningGoal: string;
  preferredModes: string[];
  onChangeEducation: (value: string) => void;
  onChangeGoal: (value: string) => void;
  onToggleMode: (value: string) => void;
}

export default function LearningPreferences({
  educationLevel,
  learningGoal,
  preferredModes,
  onChangeEducation,
  onChangeGoal,
  onToggleMode,
}: LearningPreferencesProps) {
  return (
    <div className="space-y-8">
      {/* Education Level */}
      <div>
        <h3 className="text-[13px] font-semibold mb-1" style={{ color: "var(--a-text)" }}>Education Level</h3>
        <p className="text-xs mb-3" style={{ color: "var(--a-text2)" }}>Adjusts the complexity and vocabulary of generated content.</p>
        <div className="grid grid-cols-1 gap-1.5">
          {EDUCATION_OPTIONS.map((opt) => {
            const sel = educationLevel === opt.id;
            return (
              <motion.button
                key={opt.id}
                onClick={() => onChangeEducation(opt.id)}
                whileTap={{ scale: 0.98 }}
                className="relative w-full p-3.5 rounded-xl flex items-center gap-3 text-left transition-all cursor-pointer"
                style={sel
                  ? { background: "color-mix(in srgb, #6366F1 8%, var(--a-bg-card))", boxShadow: "inset 0 0 0 1px color-mix(in srgb, #6366F1 20%, transparent)" }
                  : { background: "var(--a-bg)" }
                }
              >
                <span className="text-lg w-8 text-center">{opt.icon}</span>
                <span className="text-sm font-medium" style={{ color: sel ? "#6366F1" : "var(--a-text)" }}>
                  {opt.label}
                </span>
                <AnimatePresence>
                  {sel && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="ml-auto w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Learning Goal */}
      <div>
        <h3 className="text-[13px] font-semibold mb-1" style={{ color: "var(--a-text)" }}>Learning Goal</h3>
        <p className="text-xs mb-3" style={{ color: "var(--a-text2)" }}>Determines the style and focus of your learning materials.</p>
        <div className="grid grid-cols-2 gap-2">
          {GOAL_OPTIONS.map((opt) => {
            const sel = learningGoal === opt.id;
            return (
              <motion.button
                key={opt.id}
                onClick={() => onChangeGoal(opt.id)}
                whileTap={{ scale: 0.97 }}
                className="relative p-4 rounded-xl text-left transition-all cursor-pointer"
                style={sel
                  ? { background: "color-mix(in srgb, #6366F1 8%, var(--a-bg-card))", boxShadow: "inset 0 0 0 1px color-mix(in srgb, #6366F1 20%, transparent)" }
                  : { background: "var(--a-bg)" }
                }
              >
                <span className="text-2xl block mb-2">{opt.icon}</span>
                <span className="text-sm font-semibold block" style={{ color: sel ? "#6366F1" : "var(--a-text)" }}>
                  {opt.label}
                </span>
                <span className="text-xs mt-0.5 block leading-relaxed" style={{ color: "var(--a-text2)" }}>{opt.desc}</span>
                <AnimatePresence>
                  {sel && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-3 right-3 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Preferred Modes */}
      <div>
        <h3 className="text-[13px] font-semibold mb-1" style={{ color: "var(--a-text)" }}>Preferred Modes</h3>
        <p className="text-xs mb-3" style={{ color: "var(--a-text2)" }}>Select all that apply. Content will be optimized for these formats.</p>
        <div className="grid grid-cols-4 gap-3">
          {MODE_OPTIONS.map((opt) => {
            const sel = preferredModes.includes(opt.id);
            return (
              <motion.button
                key={opt.id}
                onClick={() => onToggleMode(opt.id)}
                whileTap={{ scale: 0.95 }}
                className="relative flex flex-col items-center gap-2 p-4 rounded-2xl transition-all cursor-pointer"
                style={sel
                  ? { background: "var(--a-bg-card)", boxShadow: "inset 0 0 0 1px color-mix(in srgb, #6366F1 20%, transparent), 0 1px 2px rgba(0,0,0,0.04)" }
                  : { background: "var(--a-bg)" }
                }
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${
                    sel ? `bg-gradient-to-br ${opt.color} shadow-sm` : ""
                  }`}
                  style={!sel ? { background: "var(--a-bg-el)" } : undefined}
                >
                  <span className={sel ? "brightness-0 invert" : ""}>{opt.icon}</span>
                </div>
                <span className="text-xs font-medium" style={{ color: sel ? "var(--a-text)" : "var(--a-text2)" }}>
                  {opt.label}
                </span>
                <AnimatePresence>
                  {sel && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center shadow-sm"
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
