"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Save, Loader2, GraduationCap, Target, Layout, Heart } from "lucide-react";
import InterestPicker from "@/components/ui/InterestPicker";
import { flattenInterestCategories } from "@/lib/interests";
import { GLASS, glassStyle } from "@/lib/motion-variants";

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
  { id: "immersive_text", icon: "📖", label: "Reading" },
  { id: "slides", icon: "📽️", label: "Slides" },
  { id: "audio", icon: "🎧", label: "Audio" },
  { id: "mindmap", icon: "🗺️", label: "Mindmaps" },
];

export interface KYSData {
  education_level: string;
  learning_goal: string;
  preferred_modes: string[];
  interests: string[];
  interest_categories?: Record<string, string[]>;
}

interface SettingsPanelProps {
  initial: KYSData;
}

export default function SettingsPanel({ initial }: SettingsPanelProps) {
  const [data, setData] = useState<KYSData>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await fetch("/api/user/kys", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setSaved(true);
      setDirty(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to save:", err);
    }
    setSaving(false);
  };

  const updateData = (key: keyof KYSData, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const toggleArrayItem = (key: "preferred_modes" | "interests", value: string) => {
    setData((prev) => {
      const arr = prev[key];
      return arr.includes(value)
        ? { ...prev, [key]: arr.filter((item) => item !== value) }
        : { ...prev, [key]: [...arr, value] };
    });
    setDirty(true);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-24">
      {/* Education Level */}
      <Section
        icon={<GraduationCap className="w-4 h-4 text-indigo-500" />}
        title="Education Level"
        subtitle="This adjusts the complexity and vocabulary of generated content."
      >
        <div className="grid grid-cols-1 gap-1.5">
          {EDUCATION_OPTIONS.map((opt) => {
            const sel = data.education_level === opt.id;
            return (
              <motion.button
                key={opt.id}
                onClick={() => updateData("education_level", opt.id)}
                whileTap={{ scale: 0.98 }}
                className={`relative w-full p-3.5 rounded-xl flex items-center gap-3 text-left transition-all cursor-pointer ${
                  sel
                    ? ""
                    : ""
                }`}
                style={sel ? { background: "color-mix(in srgb, #6366F1 8%, var(--a-bg-card))", boxShadow: "inset 0 0 0 1px color-mix(in srgb, #6366F1 20%, transparent)" } : { background: "var(--a-bg)", }}
                onMouseEnter={(e) => { if (!sel) e.currentTarget.style.background = "var(--a-bg-el)"; }}
                onMouseLeave={(e) => { if (!sel) e.currentTarget.style.background = "var(--a-bg)"; }}
              >
                <span className="text-lg w-8 text-center">{opt.icon}</span>
                <span className={`text-sm font-medium ${sel ? "text-indigo-700" : ""}`} style={sel ? undefined : { color: "var(--a-text)" }}>{opt.label}</span>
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
      </Section>

      {/* Learning Goal */}
      <Section
        icon={<Target className="w-4 h-4 text-violet-500" />}
        title="Learning Goal"
        subtitle="Determines the style and focus of your learning materials."
      >
        <div className="grid grid-cols-2 gap-2">
          {GOAL_OPTIONS.map((opt) => {
            const sel = data.learning_goal === opt.id;
            return (
              <motion.button
                key={opt.id}
                onClick={() => updateData("learning_goal", opt.id)}
                whileTap={{ scale: 0.97 }}
                className={`relative p-4 rounded-xl text-left transition-all cursor-pointer ${
                  sel
                    ? ""
                    : ""
                }`}
                style={sel ? { background: "color-mix(in srgb, #8B5CF6 8%, var(--a-bg-card))", boxShadow: "inset 0 0 0 1px color-mix(in srgb, #8B5CF6 20%, transparent)" } : { background: "var(--a-bg)" }}
                onMouseEnter={(e) => { if (!sel) e.currentTarget.style.background = "var(--a-bg-el)"; }}
                onMouseLeave={(e) => { if (!sel) e.currentTarget.style.background = "var(--a-bg)"; }}
              >
                <span className="text-2xl block mb-2">{opt.icon}</span>
                <span className={`text-sm font-semibold block ${sel ? "text-violet-700" : ""}`} style={sel ? undefined : { color: "var(--a-text)" }}>
                  {opt.label}
                </span>
                <span className="text-xs mt-0.5 block leading-relaxed" style={{ color: "var(--a-text2)" }}>{opt.desc}</span>
                <AnimatePresence>
                  {sel && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-3 right-3 w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </Section>

      {/* Preferred Modes */}
      <Section
        icon={<Layout className="w-4 h-4 text-cyan-500" />}
        title="Preferred Modes"
        subtitle="Select all that apply. Content will be optimized for these formats."
      >
        <div className="grid grid-cols-4 gap-3">
          {MODE_OPTIONS.map((opt) => {
            const sel = data.preferred_modes.includes(opt.id);
            return (
              <motion.button
                key={opt.id}
                onClick={() => toggleArrayItem("preferred_modes", opt.id)}
                whileTap={{ scale: 0.95 }}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl transition-all cursor-pointer ${
                  sel
                    ? "shadow-sm"
                    : ""
                }`}
                style={
                  sel
                    ? { background: "var(--a-bg-el)", boxShadow: "inset 0 0 0 1px color-mix(in srgb, #6366F1 20%, transparent)" }
                    : { background: "var(--a-bg)" }
                }
                onMouseEnter={(e) => { if (!sel) e.currentTarget.style.background = "var(--a-bg-el)"; }}
                onMouseLeave={(e) => { if (!sel) e.currentTarget.style.background = "var(--a-bg)"; }}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl`}
                  style={sel ? { background: "color-mix(in srgb, #6366F1 15%, var(--a-bg-card))" } : { background: "var(--a-bg-el)" }}
                >
                  <span>{opt.icon}</span>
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
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center shadow-sm"
                      style={{ background: "var(--a-text)" }}
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </Section>

      {/* Interests */}
      <Section
        icon={<Heart className="w-4 h-4 text-rose-500" />}
        title="Interests"
        subtitle="We'll use these for relatable examples and analogies in your content."
      >
        <InterestPicker
          value={data.interest_categories ?? {}}
          onChange={(categories) => {
            setData((prev) => ({
              ...prev,
              interest_categories: categories,
              interests: flattenInterestCategories(categories),
            }));
            setDirty(true);
          }}
        />
      </Section>

      {/* Floating save bar */}
      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <motion.button
              onClick={handleSave}
              disabled={saving}
              whileTap={{ scale: 0.97 }}
              className={`flex items-center gap-2.5 px-8 py-3.5 rounded-full font-medium text-sm transition-all shadow-lg cursor-pointer ${
                saved
                  ? "bg-emerald-500 text-white shadow-emerald-200"
                  : saving
                  ? "cursor-not-allowed"
                  : "text-white hover:opacity-90 shadow-black/20"
              }`}
              style={
                saved
                  ? undefined
                  : saving
                  ? { background: "var(--a-progress-track)", color: "var(--a-text2)" }
                  : { background: "var(--a-text)" }
              }
            >
              {saving ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
              ) : saved ? (
                <><Check className="w-4 h-4" /> Saved</>
              ) : (
                <><Save className="w-4 h-4" /> Save Changes</>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`${GLASS} p-6`} style={glassStyle}>
      <div className="flex items-center gap-2.5 mb-1">
        <div className="p-1.5 rounded-lg" style={{ background: "var(--a-bg-el)" }}>{icon}</div>
        <h2 className="text-[15px] font-semibold" style={{ color: "var(--a-text)" }}>{title}</h2>
      </div>
      {subtitle && <p className="text-xs mb-5 ml-9" style={{ color: "var(--a-text2)" }}>{subtitle}</p>}
      {!subtitle && <div className="mb-5" />}
      {children}
    </section>
  );
}
