"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Headphones,
  Presentation,
  Brain,
  Sparkles,
  Gamepad2,
  Play,
  RotateCcw,
  Clock,
  Zap,
  Target,
  TrendingUp,
  Volume2,
  ListChecks,
  Shuffle,
  Trophy,
  Flame,
  CalendarCheck,
} from "lucide-react";

const TABS = [
  {
    icon: BookOpen,
    label: "Immersive Reading",
    color: "indigo",
    desc: "AI-generated interactive textbook with key concepts, analogies, and inline mini-games woven into the reading flow.",
    features: [
      { icon: BookOpen, title: "Key Concepts", desc: "Highlighted cards for core ideas" },
      { icon: Sparkles, title: "Analogies", desc: "Real-world comparisons that click" },
      { icon: Gamepad2, title: "Inline Games", desc: "Mini-challenges mid-read" },
      { icon: Target, title: "Highlighted Terms", desc: "Tap any term for a deep dive" },
      { icon: TrendingUp, title: "Progress Tracking", desc: "See how far you've come" },
      { icon: Zap, title: "Adaptive Depth", desc: "Content adjusts to your level" },
    ],
  },
  {
    icon: Presentation,
    label: "Smart Slides",
    color: "violet",
    desc: "Auto-generated visual slide decks with speaker notes, clean layouts, and narration — ready to present or study.",
    features: [
      { icon: Presentation, title: "Visual Layouts", desc: "Clean, structured slide designs" },
      { icon: Volume2, title: "Narration", desc: "AI voice walks you through" },
      { icon: ListChecks, title: "Speaker Notes", desc: "Key talking points per slide" },
      { icon: Shuffle, title: "Auto-Generated", desc: "From PDF to deck in seconds" },
      { icon: Target, title: "Focus Points", desc: "Highlights what matters most" },
      { icon: TrendingUp, title: "Export Ready", desc: "Download or share instantly" },
    ],
  },
  {
    icon: Headphones,
    label: "Audio Lessons",
    color: "cyan",
    desc: "Listen and learn on the go with natural-sounding AI voice, chapter navigation, and background playback.",
    features: [
      { icon: Headphones, title: "Natural Voice", desc: "Lifelike AI narration" },
      { icon: ListChecks, title: "Chapters", desc: "Jump to any section" },
      { icon: Play, title: "Background Play", desc: "Learn while multitasking" },
      { icon: Clock, title: "Speed Control", desc: "0.5x to 2x playback" },
      { icon: Volume2, title: "Waveform View", desc: "Visual audio timeline" },
      { icon: TrendingUp, title: "Listen Stats", desc: "Track your listening time" },
    ],
  },
  {
    icon: Brain,
    label: "Adaptive Quizzes",
    color: "amber",
    desc: "Kahoot-style assessments that adapt difficulty in real-time based on your answers and knowledge gaps.",
    features: [
      { icon: Brain, title: "Adaptive AI", desc: "Questions match your level" },
      { icon: Clock, title: "Timed Rounds", desc: "Race against the clock" },
      { icon: Flame, title: "Streak Bonuses", desc: "Earn XP for combos" },
      { icon: Target, title: "Wrong Review", desc: "Revisit what you missed" },
      { icon: Trophy, title: "Leaderboards", desc: "Compete with peers" },
      { icon: TrendingUp, title: "Score History", desc: "Track improvement over time" },
    ],
  },
  {
    icon: Gamepad2,
    label: "Game Modes",
    color: "emerald",
    desc: "22 interactive game types — from fill-in-the-blank to memory match — that make studying feel like play.",
    features: [
      { icon: Gamepad2, title: "22 Games", desc: "Huge variety of challenges" },
      { icon: Zap, title: "Fill-in-Blank", desc: "Test recall in context" },
      { icon: Shuffle, title: "Match Pairs", desc: "Connect related concepts" },
      { icon: ListChecks, title: "Drag to Sort", desc: "Order steps and sequences" },
      { icon: Trophy, title: "Boss Battles", desc: "Epic end-of-chapter tests" },
      { icon: Flame, title: "XP Rewards", desc: "Level up as you play" },
    ],
  },
  {
    icon: Sparkles,
    label: "Spaced Repetition",
    color: "rose",
    desc: "Smart review scheduling powered by forgetting curves — resurface material right before you'd forget it.",
    features: [
      { icon: Sparkles, title: "Smart Schedule", desc: "Optimized review intervals" },
      { icon: RotateCcw, title: "Flashcards", desc: "Flip cards with variants" },
      { icon: TrendingUp, title: "Mastery Tracking", desc: "See concept confidence" },
      { icon: CalendarCheck, title: "Daily Goals", desc: "Consistent review habits" },
      { icon: Brain, title: "Variant Questions", desc: "Same concept, new angles" },
      { icon: Target, title: "Weak Spots", desc: "Focus on what needs work" },
    ],
  },
];

const colorMap: Record<string, { pill: string; activePill: string; accent: string }> = {
  indigo: {
    pill: "text-indigo-300",
    activePill: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
    accent: "text-indigo-400",
  },
  violet: {
    pill: "text-violet-300",
    activePill: "bg-violet-500/20 text-violet-300 border-violet-500/30",
    accent: "text-violet-400",
  },
  cyan: {
    pill: "text-cyan-300",
    activePill: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    accent: "text-cyan-400",
  },
  amber: {
    pill: "text-amber-300",
    activePill: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    accent: "text-amber-400",
  },
  emerald: {
    pill: "text-emerald-300",
    activePill: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    accent: "text-emerald-400",
  },
  rose: {
    pill: "text-rose-300",
    activePill: "bg-rose-500/20 text-rose-300 border-rose-500/30",
    accent: "text-rose-400",
  },
};

/* ── Tab Content Mockups ── */

function ImmersiveReadingMockup() {
  return (
    <div className="space-y-3 p-5">
      <div>
        <p className="text-[10px] text-indigo-400/60 uppercase tracking-wider font-semibold">Chapter 3</p>
        <p className="text-white/80 font-semibold text-sm mt-1">Elasticity of Demand</p>
      </div>
      <div className="bg-gradient-to-r from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 rounded-xl p-3">
        <p className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider mb-1">Key Concept</p>
        <p className="text-white/60 text-[12px] leading-relaxed">
          Price elasticity measures how sensitive quantity demanded is to a change in price.
        </p>
      </div>
      <p className="text-white/45 text-[12px] leading-relaxed">
        When consumers have many alternatives, demand tends to be more{" "}
        <span className="text-indigo-300 bg-indigo-500/15 px-1.5 py-0.5 rounded text-[11px] font-medium">elastic</span>.
        This means even a small increase in price will cause buyers to switch to substitutes, reducing quantity demanded significantly.
      </p>
      <div className="flex gap-2">
        <span className="text-[10px] text-white/25 bg-white/[0.04] px-2 py-0.5 rounded-full">📖 2 min read</span>
        <span className="text-[10px] text-emerald-400/50 bg-emerald-500/10 px-2 py-0.5 rounded-full">3 concepts</span>
      </div>
    </div>
  );
}

function SmartSlidesMockup() {
  return (
    <div className="p-5 space-y-3">
      <div className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20 rounded-xl p-4 space-y-3">
        <p className="text-violet-300 font-semibold text-sm">Market Structures Overview</p>
        <div className="space-y-2">
          {["Perfect Competition: Many sellers, identical products", "Monopoly: Single seller, unique product, price maker", "Oligopoly: Few large firms, interdependent decisions"].map((bullet, i) => (
            <div key={i} className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400/60 mt-1.5 shrink-0" />
              <p className="text-white/50 text-[12px] leading-relaxed">{bullet}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-white/20 italic">Speaker notes: Compare real-world examples for each structure...</p>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-white/[0.06] flex items-center justify-center">
            <span className="text-[9px] text-white/30">◀</span>
          </div>
          <span className="text-[11px] text-white/40 font-mono">4 / 12</span>
          <div className="w-6 h-6 rounded-full bg-white/[0.06] flex items-center justify-center">
            <span className="text-[9px] text-white/30">▶</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AudioLessonsMockup() {
  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/20 flex items-center justify-center">
          <Play className="w-4 h-4 text-cyan-400 ml-0.5" />
        </div>
        <div>
          <p className="text-white/80 text-sm font-semibold">Chapter 3: Elasticity</p>
          <p className="text-white/30 text-[11px]">12:34 remaining</p>
        </div>
      </div>
      {/* Waveform */}
      <div className="flex items-end gap-[3px] h-10 px-1">
        {[3,5,8,4,7,10,6,9,5,8,3,6,9,4,7,5,8,6,3,7,10,5,8,4,6,9,3,7,5,8,4,6,9,7,5,3,8,6,4,7].map((h, i) => (
          <div
            key={i}
            className={`w-[3px] rounded-full ${i < 16 ? "bg-cyan-400/60" : "bg-white/10"}`}
            style={{ height: `${h * 4}px` }}
          />
        ))}
      </div>
      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
          <div className="h-full w-[40%] bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" />
        </div>
        <div className="flex justify-between text-[10px] text-white/25">
          <span>5:02</span>
          <span>12:34</span>
        </div>
      </div>
      {/* Chapters */}
      <div className="flex gap-2">
        {["Ch 1", "Ch 2", "Ch 3", "Ch 4"].map((ch, i) => (
          <span key={ch} className={`text-[10px] px-2 py-0.5 rounded-full ${i === 2 ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "bg-white/[0.04] text-white/25"}`}>{ch}</span>
        ))}
      </div>
    </div>
  );
}

function AdaptiveQuizzesMockup() {
  return (
    <div className="p-5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-amber-400/60 uppercase tracking-wider font-semibold">Question 7 of 15</span>
        <div className="flex items-center gap-1.5">
          <Flame className="w-3 h-3 text-amber-400" />
          <span className="text-[11px] text-amber-300 font-medium">5 streak</span>
        </div>
      </div>
      <p className="text-white/75 text-[13px] font-medium leading-relaxed">
        What happens to total revenue when price increases and demand is elastic?
      </p>
      <div className="space-y-2">
        {[
          { text: "Total revenue increases", selected: false },
          { text: "Total revenue decreases", selected: true },
          { text: "Total revenue stays the same", selected: false },
          { text: "Cannot be determined", selected: false },
        ].map((opt, i) => (
          <div
            key={i}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] border ${
              opt.selected
                ? "bg-amber-500/15 border-amber-500/30 text-amber-200"
                : "bg-white/[0.02] border-white/[0.06] text-white/40"
            }`}
          >
            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${opt.selected ? "border-amber-400" : "border-white/15"}`}>
              {opt.selected && <div className="w-2 h-2 rounded-full bg-amber-400" />}
            </div>
            {opt.text}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 pt-1">
        <div className="flex-1 h-1 bg-white/[0.06] rounded-full overflow-hidden">
          <div className="h-full w-[47%] bg-gradient-to-r from-amber-500 to-amber-400 rounded-full" />
        </div>
        <span className="text-[10px] text-white/25">47%</span>
      </div>
    </div>
  );
}

function GameModesMockup() {
  return (
    <div className="p-5 space-y-3">
      <div>
        <p className="text-[10px] text-emerald-400/60 uppercase tracking-wider font-semibold mb-2">Fill in the Blank</p>
        <p className="text-white/60 text-[12px] leading-relaxed">
          When demand is{" "}
          <span className="inline-block px-3 py-0.5 bg-emerald-500/20 border border-emerald-500/30 rounded text-emerald-300 text-[11px] mx-0.5">
            elastic
          </span>
          , a small price change leads to a{" "}
          <span className="inline-block w-16 border-b border-dashed border-white/20" />{" "}
          change in quantity demanded.
        </p>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        {["large", "small", "zero", "negative"].map((word, i) => (
          <span
            key={word}
            className={`text-[11px] px-3 py-1 rounded-full border cursor-pointer ${
              i === 0
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                : "bg-white/[0.03] border-white/[0.06] text-white/35 hover:text-white/50"
            }`}
          >
            {word}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-1.5">
          <Trophy className="w-3 h-3 text-emerald-400/60" />
          <span className="text-[10px] text-white/30">+25 XP</span>
        </div>
        <span className="text-[10px] text-white/20">Game 3 of 8</span>
      </div>
    </div>
  );
}

function SpacedRepetitionMockup() {
  return (
    <div className="p-5 space-y-4">
      {/* Flashcard */}
      <div className="bg-gradient-to-br from-rose-500/10 to-pink-500/10 border border-rose-500/20 rounded-xl p-4 relative">
        <div className="absolute top-3 right-3 flex items-center gap-1">
          <RotateCcw className="w-3 h-3 text-rose-400/40" />
          <span className="text-[9px] text-rose-400/40">Tap to flip</span>
        </div>
        <p className="text-[10px] text-rose-300/60 uppercase tracking-wider font-semibold mb-2">Front</p>
        <p className="text-white/70 text-[13px] font-medium">What is the formula for price elasticity of demand?</p>
      </div>
      {/* Mastery bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/30">Mastery</span>
          <span className="text-[10px] text-rose-300/60 font-medium">72%</span>
        </div>
        <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <div className="h-full w-[72%] bg-gradient-to-r from-rose-500 to-pink-400 rounded-full" />
        </div>
      </div>
      {/* Review info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3 h-3 text-white/20" />
          <span className="text-[11px] text-white/35">Next review: <span className="text-rose-300/70">2 days</span></span>
        </div>
        <div className="flex gap-1.5">
          {["Again", "Hard", "Good", "Easy"].map((btn, i) => (
            <span
              key={btn}
              className={`text-[9px] px-2 py-0.5 rounded-full ${
                i === 2
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                  : "bg-white/[0.04] text-white/25 border border-white/[0.04]"
              }`}
            >
              {btn}
            </span>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 pt-0.5">
        <span className="text-[10px] text-white/20">Cards reviewed today:</span>
        <span className="text-[10px] text-rose-300/60 font-medium">18 / 25</span>
      </div>
    </div>
  );
}

const MOCKUPS = [
  ImmersiveReadingMockup,
  SmartSlidesMockup,
  AudioLessonsMockup,
  AdaptiveQuizzesMockup,
  GameModesMockup,
  SpacedRepetitionMockup,
];

export default function ShowcaseSection() {
  const [activeTab, setActiveTab] = useState(0);
  const active = TABS[activeTab];
  const colors = colorMap[active.color];
  const MockupComponent = MOCKUPS[activeTab];

  return (
    <section id="learning-modes" className="relative w-full bg-[#0A0A0B] py-28 overflow-hidden">
      {/* Subtle radial glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[800px] h-[600px] bg-white/[0.02] rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-5xl mx-auto px-6 md:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <span className="inline-block bg-white/[0.06] text-white/50 border border-white/[0.06] rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            Learning Modes
          </span>
          <h2 className="font-display text-3xl md:text-[44px] font-bold text-white tracking-tight leading-tight">
            One PDF. Six ways to learn.
          </h2>
          <p className="mt-4 text-lg text-white/50 max-w-lg mx-auto">
            Upload any document and we transform it into a full learning experience.
          </p>
        </motion.div>

        {/* Browser-chrome product preview window */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          {/* Gradient border wrapper */}
          <div className="relative rounded-2xl p-px bg-gradient-to-b from-white/[0.15] via-white/[0.06] to-transparent">
            <div className="bg-[#0e0e10] rounded-2xl overflow-hidden shadow-[0_8px_60px_rgba(99,102,241,0.15),0_0_0_1px_rgba(255,255,255,0.05)]">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-white/[0.02]">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                  <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
                  <div className="w-3 h-3 rounded-full bg-[#28c840]" />
                </div>
                <div className="flex-1 mx-4 h-7 bg-white/[0.04] rounded-lg flex items-center px-3">
                  <span className="text-[10px] text-white/25 font-mono">elitechain.app/learn/economics-101</span>
                </div>
              </div>

              {/* Tab pills row */}
              <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/[0.06] overflow-x-auto scrollbar-hide">
                {TABS.map((tab, i) => {
                  const isActive = i === activeTab;
                  const tabColors = colorMap[tab.color];
                  return (
                    <button
                      key={tab.label}
                      onClick={() => setActiveTab(i)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
                        isActive
                          ? `${tabColors.activePill} border`
                          : "text-white/30 hover:text-white/50 border border-transparent"
                      }`}
                    >
                      <tab.icon className="w-3 h-3" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Content area */}
              <div className="min-h-[300px] relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                  >
                    <MockupComponent />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature descriptions below the window */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-6"
          >
            {active.features.map((feat) => (
              <div
                key={feat.title}
                className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-center"
              >
                <feat.icon className={`w-4 h-4 ${colors.accent} mx-auto mb-1.5`} />
                <p className="text-[11px] text-white/70 font-medium">{feat.title}</p>
                <p className="text-[10px] text-white/30 mt-0.5 leading-snug">{feat.desc}</p>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
