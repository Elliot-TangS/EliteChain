"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Sparkles, BookOpen, Gamepad2, Brain, BarChart3,
  FileText, Presentation, Headphones, Flame, Library,
  Zap, TrendingUp, Target, CheckCircle2,
} from "lucide-react";

const ease = [0.25, 0.1, 0.25, 1] as const;
const fadeInUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
};

/* ── AI Transformation Demo (animated pipeline) ── */
function AIPoweredDemo() {
  const [stage, setStage] = useState(0); // 0=idle, 1=processing, 2=done
  useEffect(() => {
    const loop = () => {
      setStage(1);
      setTimeout(() => setStage(2), 1800);
      setTimeout(() => setStage(0), 5000);
    };
    loop();
    const id = setInterval(loop, 5500);
    return () => clearInterval(id);
  }, []);

  const outputs = [
    { Icon: FileText, label: "Text", color: "text-indigo-400", bg: "bg-indigo-500/15", border: "border-indigo-500/25" },
    { Icon: Presentation, label: "Slides", color: "text-violet-400", bg: "bg-violet-500/15", border: "border-violet-500/25" },
    { Icon: Headphones, label: "Audio", color: "text-cyan-400", bg: "bg-cyan-500/15", border: "border-cyan-500/25" },
  ];

  return (
    <div className="mt-6 flex items-center justify-between gap-3 py-2 px-1">
      {/* PDF input */}
      <div className="flex flex-col items-center gap-2">
        <div className="w-14 h-18 rounded-xl bg-white/[0.04] border border-white/[0.08] flex flex-col items-center justify-center gap-1 shadow-sm">
          <div className="w-6 h-0.5 bg-white/10 rounded-full" />
          <div className="w-5 h-0.5 bg-white/8 rounded-full" />
          <div className="w-4 h-0.5 bg-white/6 rounded-full" />
          <span className="text-[9px] text-red-400/70 font-bold mt-0.5">PDF</span>
        </div>
        <span className="text-[10px] text-white/30">Upload</span>
      </div>

      {/* Connection + AI core */}
      <div className="flex-1 flex items-center gap-2 relative">
        <div className={`flex-1 h-px transition-all duration-700 ${stage >= 1 ? "bg-gradient-to-r from-red-400/30 to-indigo-400/30" : "bg-white/[0.06]"}`} />
        <motion.div
          animate={stage === 1 ? { scale: [1, 1.15, 1], boxShadow: ["0 0 0 0 rgba(99,102,241,0)", "0 0 20px 6px rgba(99,102,241,0.25)", "0 0 0 0 rgba(99,102,241,0)"] } : {}}
          transition={{ duration: 1.5, repeat: stage === 1 ? Infinity : 0 }}
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20"
        >
          <Sparkles className="w-4 h-4 text-white" />
        </motion.div>
        <div className={`flex-1 h-px transition-all duration-700 ${stage >= 2 ? "bg-gradient-to-r from-violet-400/30 to-cyan-400/30" : "bg-white/[0.06]"}`} />
      </div>

      {/* Outputs */}
      <div className="flex gap-2">
        {outputs.map((m, i) => (
          <motion.div
            key={m.label}
            className="flex flex-col items-center gap-2"
            animate={stage === 2 ? { opacity: 1, scale: 1 } : { opacity: 0.3, scale: 0.9 }}
            transition={{ duration: 0.4, delay: i * 0.12 }}
          >
            <div className={`w-11 h-11 rounded-xl ${m.bg} border ${m.border} flex items-center justify-center`}>
              <m.Icon className={`w-4.5 h-4.5 ${m.color}`} />
            </div>
            <span className="text-[10px] text-white/30">{m.label}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ── Learning Modes List ── */
function LearningModesDemo() {
  const modes = [
    { label: "Immersive Text", Icon: FileText, color: "from-indigo-500 to-indigo-600", badge: "Popular", badgeColor: "bg-indigo-500/20 text-indigo-300" },
    { label: "Smart Slides", Icon: Presentation, color: "from-violet-500 to-violet-600", badge: null, badgeColor: "" },
    { label: "Audio Lessons", Icon: Headphones, color: "from-cyan-500 to-cyan-600", badge: "New", badgeColor: "bg-emerald-500/20 text-emerald-300" },
  ];
  return (
    <div className="mt-5 space-y-2">
      {modes.map((m, i) => (
        <motion.div
          key={m.label}
          className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-300 cursor-default"
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 + i * 0.1 }}
        >
          <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${m.color} flex items-center justify-center shrink-0 shadow-md`}>
            <m.Icon className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-[12px] font-semibold text-white/80">{m.label}</p>
              {m.badge && (
                <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${m.badgeColor}`}>
                  {m.badge}
                </span>
              )}
            </div>
          </div>
          <Zap className="w-3 h-3 text-white/15 shrink-0" />
        </motion.div>
      ))}
    </div>
  );
}

/* ── Interactive Fill-in-Blank Demo ── */
function InteractiveGamesDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const correct = "opposite";
  const options = ["same", "opposite", "random"];

  const reset = useCallback(() => {
    setSelected(null);
    setSubmitted(false);
  }, []);

  const handleSelect = (opt: string) => {
    if (submitted) return;
    setSelected(opt);
    setSubmitted(true);
    setTimeout(reset, 2500);
  };

  return (
    <div className="mt-5 rounded-xl overflow-hidden border border-white/[0.06]">
      <div className="bg-emerald-500/10 px-4 py-2 flex items-center gap-2 border-b border-white/[0.06]">
        <Gamepad2 className="w-3.5 h-3.5 text-emerald-400" />
        <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Fill in the Blank</p>
      </div>
      <div className="p-4">
        <p className="text-[12px] text-white/50 leading-[1.8]">
          The law of{" "}
          <span className="inline-block px-2 py-0.5 bg-indigo-500/20 border border-indigo-500/30 rounded text-indigo-300 text-[11px] font-semibold">
            supply
          </span>{" "}
          states that price and quantity move in the{" "}
          <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold transition-all duration-300 ${
            submitted && selected === correct ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-300" :
            submitted && selected !== correct ? "bg-red-500/20 border border-red-500/30 text-red-300" :
            "border-b-2 border-dashed border-white/20 min-w-[60px]"
          }`}>
            {selected || "\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0"}
          </span>{" "}
          direction.
        </p>
        <div className="flex gap-2 mt-3">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => handleSelect(opt)}
              disabled={submitted}
              className={`text-[11px] px-3 py-1.5 rounded-lg border transition-all duration-200 cursor-pointer disabled:cursor-default ${
                submitted && opt === correct ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" :
                submitted && opt === selected && opt !== correct ? "bg-red-500/15 border-red-500/30 text-red-300" :
                "bg-white/[0.03] border-white/[0.06] text-white/40 hover:bg-white/[0.06] hover:text-white/60 hover:border-white/[0.12]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {submitted && (
          <div className="mt-2 flex items-center gap-1.5">
            {selected === correct ? (
              <><CheckCircle2 className="w-3 h-3 text-emerald-400" /><span className="text-[10px] text-emerald-400">Correct!</span></>
            ) : (
              <><span className="text-[10px] text-red-400">Try again — the answer is &quot;opposite&quot;</span></>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Adaptive Progress Bars ── */
function AdaptiveLearningDemo() {
  const bars = [
    { label: "Beginner", pct: 100, color: "from-emerald-400 to-emerald-500", icon: Target },
    { label: "Intermediate", pct: 65, color: "from-indigo-400 to-indigo-500", icon: TrendingUp },
    { label: "Advanced", pct: 30, color: "from-violet-400 to-violet-500", icon: Zap },
  ];
  return (
    <div className="mt-5 space-y-3">
      {bars.map((b, i) => (
        <div key={b.label}>
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <div className="flex items-center gap-1.5">
              <b.icon className="w-3 h-3 text-white/25" />
              <span className="text-white/50 font-medium">{b.label}</span>
            </div>
            <span className="text-white/30 tabular-nums">{b.pct}%</span>
          </div>
          <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
            <motion.div
              className={`h-full bg-gradient-to-r ${b.color} rounded-full`}
              initial={{ width: 0 }}
              whileInView={{ width: `${b.pct}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 + i * 0.15, ease }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Progress Ring + Badges ── */
function ProgressTrackingDemo() {
  const pct = 73;
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="mt-6 flex items-center justify-center gap-6 py-1">
      <div className="relative shrink-0">
        <svg width="76" height="76" viewBox="0 0 76 76">
          <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="6" />
          <motion.circle
            cx="38" cy="38" r={r}
            fill="none" stroke="url(#pg)" strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            whileInView={{ strokeDashoffset: offset }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease }}
            transform="rotate(-90 38 38)"
          />
          <defs>
            <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[16px] font-bold text-white leading-none">{pct}%</span>
          <span className="text-[8px] text-white/30 mt-0.5">mastery</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-1.5">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <div>
            <span className="text-[11px] font-bold text-white/80 block leading-tight">7-day streak</span>
            <span className="text-[9px] text-amber-400/60">Personal best!</span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-lg px-3 py-1.5">
          <Library className="w-3.5 h-3.5 text-indigo-400" />
          <div>
            <span className="text-[11px] font-bold text-white/80 block leading-tight">12 chapters</span>
            <span className="text-[9px] text-indigo-400/60">3 remaining</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Feature card data ── */
const features = [
  {
    title: "AI-Powered Transformation",
    desc: "Upload any PDF and watch it transform into rich, interactive learning content in seconds.",
    icon: Sparkles,
    Demo: AIPoweredDemo,
    gridClass: "md:col-span-2 md:col-start-1 md:row-start-1",
    iconGradient: "from-indigo-500 to-violet-500",
  },
  {
    title: "Three Learning Modes",
    desc: "Text, slides, and audio — pick the format that fits your style.",
    icon: BookOpen,
    Demo: LearningModesDemo,
    gridClass: "md:col-start-3 md:row-start-1 md:row-span-2",
    iconGradient: "from-violet-500 to-purple-500",
  },
  {
    title: "Interactive Games",
    desc: "Quizzes, fill-in-the-blank, and more to reinforce what you learn.",
    icon: Gamepad2,
    Demo: InteractiveGamesDemo,
    gridClass: "md:col-start-1 md:row-start-2",
    iconGradient: "from-emerald-500 to-teal-500",
  },
  {
    title: "Adaptive Learning",
    desc: "Content adjusts to your level and pace automatically.",
    icon: Brain,
    Demo: AdaptiveLearningDemo,
    gridClass: "md:col-start-2 md:row-start-2",
    iconGradient: "from-amber-500 to-orange-500",
  },
  {
    title: "Progress Tracking",
    desc: "See your mastery grow with streaks, XP, and detailed analytics.",
    icon: BarChart3,
    Demo: ProgressTrackingDemo,
    gridClass: "md:col-span-3 md:row-start-3",
    iconGradient: "from-cyan-500 to-blue-500",
  },
];

export default function BentoFeatures() {
  return (
    <section id="features" className="relative w-full bg-[#0A0A0B] py-28 overflow-hidden">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] rounded-full bg-indigo-500/[0.04] blur-[120px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 md:px-12">
        <motion.div
          className="text-center mb-16"
          {...fadeInUp}
          transition={{ duration: 0.6, ease }}
        >
          <span className="inline-block bg-white/[0.06] text-white/50 border border-white/[0.06] rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            Features
          </span>
          <h2 className="font-display text-3xl md:text-[44px] font-bold text-white tracking-tight leading-tight">
            Everything you need to learn
          </h2>
          <p className="mt-4 text-lg text-white/40 max-w-lg mx-auto">
            One platform, multiple ways to master any subject.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-[auto_auto_auto] gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            const Demo = f.Demo;
            return (
              <motion.div
                key={f.title}
                className={f.gridClass}
                {...fadeInUp}
                transition={{ duration: 0.5, delay: i * 0.08, ease }}
              >
                <div className="bg-zinc-900/50 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-7 hover:border-white/[0.15] hover:bg-zinc-900/70 transition-all duration-300 h-full">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${f.iconGradient} flex items-center justify-center mb-4 shadow-lg`}>
                    <Icon className="w-4.5 h-4.5 text-white" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white mb-1.5">{f.title}</h3>
                  <p className="text-white/40 text-[14px] leading-relaxed">{f.desc}</p>
                  <Demo />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
