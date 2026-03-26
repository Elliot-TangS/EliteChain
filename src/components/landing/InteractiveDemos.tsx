"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

const ease = [0.25, 0.1, 0.25, 1] as const;
const IMMERSIVE_TEXT_LINES = [
  { type: "label", text: "Chapter 3 — Supply & Demand" },
  { type: "concept", text: "Price elasticity measures how sensitive demand is to price." },
  { type: "analogy", text: "Think of it like a 🎮 game sale. When Steam has a 50% off sale, everyone buys — that's elastic demand." },
] as const;

/* ── Demo 1: Immersive Text (auto-typing) ── */
function ImmersiveTextDemo() {
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    IMMERSIVE_TEXT_LINES.forEach((_, i) => {
      timers.push(setTimeout(() => setVisibleLines(i + 1), 800 + i * 1200));
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="space-y-3">
      {IMMERSIVE_TEXT_LINES.slice(0, visibleLines).map((line, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease }}
        >
          {line.type === "label" && (
            <p className="text-[10px] text-indigo-400/60 uppercase tracking-wider font-semibold">{line.text}</p>
          )}
          {line.type === "concept" && (
            <div className="bg-gradient-to-r from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 rounded-xl p-3">
              <p className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider mb-1">Key Concept</p>
              <p className="text-white/55 text-[12px] leading-relaxed">{line.text}</p>
            </div>
          )}
          {line.type === "analogy" && (
            <div className="border-l-2 border-dashed border-amber-400/40 pl-3">
              <p className="text-[10px] text-amber-400/50 font-medium mb-1">🎮 Gaming analogy</p>
              <p className="text-white/45 text-[12px] leading-relaxed">{line.text}</p>
            </div>
          )}
        </motion.div>
      ))}
      {visibleLines < IMMERSIVE_TEXT_LINES.length && (
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-[10px] text-white/20">AI generating...</span>
        </div>
      )}
    </div>
  );
}

/* ── Demo 2: Fill in the Blank (interactive!) ── */
function FillInBlankDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const correct = "elastic";
  const options = ["elastic", "inelastic", "unit"];

  const reset = useCallback(() => {
    setSelected(null);
    setSubmitted(false);
  }, []);

  const handleSelect = (opt: string) => {
    if (submitted) return;
    setSelected(opt);
    setSubmitted(true);
    setTimeout(reset, 3000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Fill in the Blank</span>
        <span className="text-[10px] text-white/15">● ●</span>
      </div>
      <p className="text-[13px] text-white/55 leading-[1.8]">
        &ldquo;When demand is{" "}
        <span className={`inline-block px-2.5 py-0.5 rounded-md text-[12px] font-semibold transition-all duration-300 ${
          submitted && selected === correct ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-300" :
          submitted && selected !== correct ? "bg-red-500/20 border border-red-500/30 text-red-300" :
          selected ? "bg-indigo-500/20 border border-indigo-500/30 text-indigo-300" :
          "bg-white/[0.06] border border-dashed border-white/20 text-white/30 min-w-[70px] text-center"
        }`}>
          {selected || "______"}
        </span>
        , a small price change leads to a large change in quantity.&rdquo;
      </p>
      <div className="flex gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => handleSelect(opt)}
            disabled={submitted}
            className={`px-4 py-2 rounded-xl text-[12px] font-medium border transition-all duration-200 cursor-pointer disabled:cursor-default ${
              submitted && opt === correct ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300 shadow-sm shadow-emerald-500/10" :
              submitted && opt === selected && opt !== correct ? "bg-red-500/15 border-red-500/30 text-red-300" :
              "bg-white/[0.04] border-white/[0.08] text-white/50 hover:bg-white/[0.08] hover:border-white/[0.15] hover:text-white/70"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      <AnimatePresence>
        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2"
          >
            {selected === correct ? (
              <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /><span className="text-[11px] text-emerald-400 font-medium">Correct! +25 XP</span></>
            ) : (
              <span className="text-[11px] text-red-400/70">Not quite — the answer is &quot;elastic&quot;</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Demo 3: Quick Poll (votable) ── */
function QuickPollDemo() {
  const [voted, setVoted] = useState<string | null>(null);
  const options = [
    { label: "Traditional", color: "bg-red-500", pct: 8 },
    { label: "Command", color: "bg-blue-500", pct: 12 },
    { label: "Market", color: "bg-amber-500", pct: 28 },
    { label: "Mixed", color: "bg-emerald-500", pct: 52 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-violet-400 font-bold uppercase tracking-wider">Quick Poll</span>
      </div>
      <p className="text-[13px] text-white/60 font-medium">&ldquo;Which economic system is fairest?&rdquo;</p>

      {!voted ? (
        <div className="grid grid-cols-2 gap-2">
          {options.map((opt) => (
            <button
              key={opt.label}
              onClick={() => setVoted(opt.label)}
              className={`${opt.color}/15 border border-white/[0.08] rounded-xl p-3 text-center text-[12px] text-white/60 font-medium hover:border-white/[0.15] hover:bg-white/[0.06] transition-all cursor-pointer`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {options.map((opt) => (
            <div key={opt.label} className="flex items-center gap-3">
              <span className="text-[11px] text-white/50 w-20 shrink-0">{opt.label}</span>
              <div className="flex-1 h-6 bg-white/[0.04] rounded-full overflow-hidden">
                <motion.div
                  className={`h-full ${opt.color}/30 rounded-full flex items-center justify-end pr-2`}
                  initial={{ width: 0 }}
                  animate={{ width: `${opt.pct}%` }}
                  transition={{ duration: 0.6, ease }}
                >
                  <span className="text-[10px] text-white/60 font-medium">{opt.pct}%</span>
                </motion.div>
              </div>
              {voted === opt.label && <span className="text-[10px] text-white/30">You</span>}
            </div>
          ))}
          <p className="text-[10px] text-white/20 text-center pt-1">247 votes</p>
        </div>
      )}
    </div>
  );
}

/* ── Demo 4: Kahoot Quiz (playable) ── */
function KahootQuizDemo() {
  const [selected, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const correctIdx = 1; // Government

  useEffect(() => {
    if (selected !== null) return;
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [selected]);

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
  };

  const colors = [
    { bg: "bg-[#E21B3C]", label: "Consumers" },
    { bg: "bg-[#1368CE]", label: "Government" },
    { bg: "bg-[#D89E00]", label: "Businesses" },
    { bg: "bg-[#26890C]", label: "Workers" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-white/30 font-medium">Q1 / 3</span>
        <span className="text-[10px] text-white/30 font-mono">⏱ {timeLeft}s</span>
      </div>
      {/* Timer bar */}
      <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${timeLeft > 10 ? "bg-emerald-500" : timeLeft > 5 ? "bg-amber-500" : "bg-red-500"}`}
          animate={{ width: `${(timeLeft / 15) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <p className="text-[13px] text-white/65 font-medium leading-relaxed">
        &ldquo;In a command economy, who decides what to produce?&rdquo;
      </p>
      <div className="grid grid-cols-2 gap-2">
        {colors.map((c, i) => (
          <button
            key={c.label}
            onClick={() => handleSelect(i)}
            disabled={selected !== null}
            className={`${c.bg}/${selected === null ? "20" : i === correctIdx ? "30" : selected === i ? "15" : "8"} border ${
              selected !== null && i === correctIdx ? "border-emerald-400/40" :
              selected === i && i !== correctIdx ? "border-red-400/40" :
              "border-white/[0.06]"
            } rounded-xl p-3 text-[12px] font-medium transition-all cursor-pointer disabled:cursor-default ${
              selected !== null && i === correctIdx ? "text-emerald-300" :
              selected === i && i !== correctIdx ? "text-red-300" :
              "text-white/50 hover:text-white/70"
            }`}
          >
            {c.label}
            {selected !== null && i === correctIdx && " ✓"}
          </button>
        ))}
      </div>
      <AnimatePresence>
        {selected !== null && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            {selected === correctIdx ? (
              <span className="text-[11px] text-emerald-400 font-medium">🎉 Correct! +100 pts</span>
            ) : (
              <span className="text-[11px] text-red-400/70">The answer is Government</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Demo 5: Speed Round (true/false rapid fire) ── */
function SpeedRoundDemo() {
  const questions = [
    { statement: "In a market economy, prices are set by the government.", answer: false },
    { statement: "GDP measures the total value of goods and services produced.", answer: true },
    { statement: "Adam Smith coined the term 'invisible hand'.", answer: true },
  ];
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(6);
  const [result, setResult] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (done || result !== null) return;
    const id = setInterval(() => setTimeLeft((t) => {
      if (t <= 1) { setResult(false); setStreak(0); return 0; }
      return t - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [idx, result, done]);

  useEffect(() => {
    if (result === null) return;
    const timer = setTimeout(() => {
      if (idx + 1 >= questions.length) { setDone(true); return; }
      setIdx((i) => i + 1);
      setTimeLeft(6);
      setResult(null);
    }, 1000);
    return () => clearTimeout(timer);
  }, [result, idx, questions.length]);

  const handleAnswer = (answer: boolean) => {
    if (result !== null || done) return;
    const correct = answer === questions[idx].answer;
    setResult(correct);
    if (correct) { setStreak((s) => s + 1); setScore((s) => s + 1); }
    else setStreak(0);
  };

  if (done) {
    return (
      <div className="space-y-3 text-center">
        <p className="text-2xl font-bold text-white/80">{score}/{questions.length}</p>
        <p className="text-[11px] text-white/40">{score === questions.length ? "Perfect round!" : "Good effort!"}</p>
        <button onClick={() => { setIdx(0); setTimeLeft(6); setResult(null); setStreak(0); setScore(0); setDone(false); }} className="text-[11px] text-indigo-400/70 hover:text-indigo-400 transition-colors font-medium cursor-pointer">Play again →</button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Speed Round</span>
        <span className="text-[10px] text-white/30 font-mono">{idx + 1}/{questions.length}</span>
      </div>
      {/* Timer */}
      <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
        <motion.div className={`h-full rounded-full ${timeLeft > 3 ? "bg-emerald-500" : "bg-red-500"}`} animate={{ width: `${(timeLeft / 6) * 100}%` }} transition={{ duration: 0.3 }} />
      </div>
      {streak >= 2 && <p className="text-[10px] text-amber-400 text-center font-bold">🔥 {streak} streak!</p>}
      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-3 mb-3">
            <p className="text-[12px] text-white/60 font-medium">{questions[idx].statement}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => handleAnswer(true)} disabled={result !== null} className={`py-3 rounded-xl text-[12px] font-bold border transition-all cursor-pointer disabled:cursor-default ${result === true ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-300" : result === false && questions[idx].answer === true ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300/50" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-300/70 hover:bg-emerald-500/15"}`}>✓ True</button>
            <button onClick={() => handleAnswer(false)} disabled={result !== null} className={`py-3 rounded-xl text-[12px] font-bold border transition-all cursor-pointer disabled:cursor-default ${result !== null && result === false && questions[idx].answer === false ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-300" : result === false && questions[idx].answer === false ? "bg-red-500/10 border-red-500/20 text-red-300/50" : "bg-red-500/10 border-red-500/20 text-red-300/70 hover:bg-red-500/15"}`}>✗ False</button>
          </div>
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {result !== null && (
          <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`text-[11px] text-center font-medium ${result ? "text-emerald-400" : "text-red-400/70"}`}>
            {result ? "Correct!" : `Wrong — answer is ${questions[idx].answer ? "True" : "False"}`}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Demo 6: Categorize (bucket sort) ── */
function CategorizeDemo() {
  const buckets = ["Market", "Command"];
  const items = [
    { text: "Free pricing", correct: 0 },
    { text: "Central planning", correct: 1 },
    { text: "Private ownership", correct: 0 },
    { text: "State factories", correct: 1 },
  ];
  const [assignments, setAssignments] = useState<Record<number, number>>({});
  const [activeBucket, setActiveBucket] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const assign = (itemIdx: number) => {
    if (submitted || activeBucket === null) return;
    setAssignments((prev) => ({ ...prev, [itemIdx]: activeBucket }));
  };

  const allAssigned = Object.keys(assignments).length >= items.length;
  const correctCount = submitted ? items.filter((item, i) => assignments[i] === item.correct).length : 0;

  const handleSubmit = () => {
    if (!allAssigned) return;
    setSubmitted(true);
  };

  const reset = () => {
    setAssignments({});
    setActiveBucket(null);
    setSubmitted(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">Categorize</span>
      </div>
      <p className="text-[12px] text-white/50">Sort each feature into the correct economy type</p>
      {/* Buckets */}
      <div className="grid grid-cols-2 gap-2">
        {buckets.map((b, bi) => (
          <button key={b} onClick={() => !submitted && setActiveBucket(activeBucket === bi ? null : bi)} className={`py-2 rounded-xl text-[12px] font-bold border transition-all cursor-pointer ${activeBucket === bi ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300" : "bg-white/[0.04] border-white/[0.08] text-white/50 hover:border-white/[0.15]"}`}>
            {b}
            <span className="block text-[10px] font-normal mt-0.5 opacity-50">{items.filter((_, i) => assignments[i] === bi).length} items</span>
          </button>
        ))}
      </div>
      {activeBucket !== null && !submitted && <p className="text-[10px] text-white/25 text-center">Tap items to add to &ldquo;{buckets[activeBucket]}&rdquo;</p>}
      {/* Items */}
      <div className="space-y-1.5">
        {items.map((item, i) => {
          const assigned = assignments[i];
          const isCorrect = submitted && assigned === item.correct;
          const isWrong = submitted && assigned !== undefined && assigned !== item.correct;
          return (
            <button key={i} onClick={() => assign(i)} disabled={submitted} className={`w-full px-3 py-2 rounded-lg text-[12px] text-left font-medium border transition-all cursor-pointer disabled:cursor-default ${isCorrect ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" : isWrong ? "bg-red-500/15 border-red-500/30 text-red-300" : assigned !== undefined ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-300/70" : "bg-white/[0.04] border-white/[0.08] text-white/50 hover:bg-white/[0.06]"}`}>
              <span className="flex items-center justify-between">
                {item.text}
                {assigned !== undefined && !submitted && <span className="text-[10px] opacity-50">→ {buckets[assigned]}</span>}
                {isCorrect && <span className="text-[10px]">✓</span>}
                {isWrong && <span className="text-[10px]">✗ → {buckets[item.correct]}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {!submitted ? (
        <button onClick={handleSubmit} disabled={!allAssigned} className={`w-full py-2.5 rounded-xl text-[12px] font-bold border transition-all cursor-pointer disabled:cursor-default ${allAssigned ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/25" : "bg-white/[0.04] border-white/[0.08] text-white/20"}`}>Check Answers</button>
      ) : (
        <div className="text-center space-y-1">
          <p className={`text-[11px] font-medium ${correctCount === items.length ? "text-emerald-400" : "text-amber-400"}`}>{correctCount}/{items.length} correct{correctCount === items.length ? " — Perfect!" : ""}</p>
          <button onClick={reset} className="text-[11px] text-indigo-400/70 hover:text-indigo-400 transition-colors font-medium cursor-pointer">Try again →</button>
        </div>
      )}
    </div>
  );
}

/* ── Demo cards config ── */
const demos = [
  { title: "Immersive Text", emoji: "📖", Component: ImmersiveTextDemo },
  { title: "Fill in the Blank", emoji: "🎮", Component: FillInBlankDemo },
  { title: "Quick Poll", emoji: "💬", Component: QuickPollDemo },
  { title: "Kahoot Quiz", emoji: "🎯", Component: KahootQuizDemo },
  { title: "Speed Round", emoji: "⚡", Component: SpeedRoundDemo },
  { title: "Categorize", emoji: "🗂️", Component: CategorizeDemo },
];

/* ── Main Export ── */
export default function InteractiveDemos() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const scroll = (dir: number) => {
    if (!scrollRef.current) return;
    const card = scrollRef.current.children[0] as HTMLElement;
    if (!card) return;
    const w = card.offsetWidth + 16; // gap
    scrollRef.current.scrollBy({ left: dir * w, behavior: "smooth" });
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    const idx = Math.round(scrollLeft / ((scrollWidth - clientWidth) / (demos.length - 1)));
    setActiveIdx(Math.min(Math.max(idx, 0), demos.length - 1));
  };

  return (
    <section id="interactive-demos" className="relative w-full bg-[#0A0A0B] py-28 overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-violet-500/[0.04] blur-[120px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 md:px-12">
        {/* Header */}
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease }}
        >
          <span className="inline-block bg-white/[0.06] text-white/50 border border-white/[0.06] rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />
            See it in action
          </span>
          <h2 className="font-display text-3xl md:text-[44px] font-bold text-white tracking-tight leading-tight">
            Try it yourself
          </h2>
        </motion.div>

        {/* Carousel */}
        <div className="relative">
          {/* Scroll container */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-hide"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {demos.map((demo, i) => (
              <motion.div
                key={demo.title}
                className="min-w-[340px] md:min-w-[400px] snap-center shrink-0"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1, ease }}
              >
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.1] rounded-2xl p-6 hover:border-white/[0.18] transition-all duration-300 h-full">
                  <div className="flex items-center gap-2 mb-5">
                    <span className="text-lg">{demo.emoji}</span>
                    <span className="text-[13px] font-semibold text-white/70">{demo.title}</span>
                  </div>
                  <demo.Component />
                  <div className="mt-5 pt-4 border-t border-white/[0.06]">
                    <Link href="/learn/demo" className="text-[11px] text-indigo-400/70 hover:text-indigo-400 transition-colors font-medium">
                      Try in full app →
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Navigation arrows */}
          <button
            onClick={() => scroll(-1)}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 w-10 h-10 rounded-full bg-zinc-800/80 border border-white/[0.1] flex items-center justify-center text-white/50 hover:text-white/80 hover:border-white/[0.2] transition-all backdrop-blur-sm hidden md:flex cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll(1)}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 w-10 h-10 rounded-full bg-zinc-800/80 border border-white/[0.1] flex items-center justify-center text-white/50 hover:text-white/80 hover:border-white/[0.2] transition-all backdrop-blur-sm hidden md:flex cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Dot indicators */}
        <div className="flex items-center justify-center gap-2 mt-6">
          {demos.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                i === activeIdx ? "bg-indigo-400 w-6" : "bg-white/15"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
