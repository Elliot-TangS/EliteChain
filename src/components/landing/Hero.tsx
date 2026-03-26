"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Upload, ArrowRight, Check, Circle, Lock, Star } from "lucide-react";
import Link from "next/link";

const ease = [0.25, 0.1, 0.25, 1] as const;

function DotGrid() {
  return (
    <svg className="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="dot-grid" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="white" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dot-grid)" />
    </svg>
  );
}

function GradientOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute top-[5%] left-[10%] w-[600px] h-[600px] rounded-full blur-[150px] opacity-25"
        style={{ background: "radial-gradient(circle, #818cf8, transparent 70%)", animation: "gradient-shift 8s ease-in-out infinite" }}
      />
      <div
        className="absolute top-[25%] right-[5%] w-[500px] h-[500px] rounded-full blur-[150px] opacity-20"
        style={{ background: "radial-gradient(circle, #a78bfa, transparent 70%)", animation: "gradient-shift 10s ease-in-out infinite 2s" }}
      />
      <div
        className="absolute bottom-[0%] left-[35%] w-[450px] h-[450px] rounded-full blur-[150px] opacity-20"
        style={{ background: "radial-gradient(circle, #22d3ee, transparent 70%)", animation: "gradient-shift 12s ease-in-out infinite 4s" }}
      />
    </div>
  );
}

const sidebarItems = [
  { label: "Introduction to Supply & Demand", icon: Check, done: true },
  { label: "Market Equilibrium", icon: Check, done: true },
  { label: "Elasticity of Demand", icon: Circle, done: false, active: true },
  { label: "Government Intervention", icon: Lock, locked: true },
];

const tabPills = ["Immersive Text", "Slides", "Audio", "Quiz", "Games"];
/* PLACEHOLDER_PRODUCT_PREVIEW */

function ProductPreview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.4, 0.6], [30, 5, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.4, 0.6], [0.85, 0.97, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.3], [0.4, 1]);
  const y = useTransform(scrollYProgress, [0, 0.4], [60, 0]);

  return (
    <div ref={containerRef} className="w-full max-w-[780px] mx-auto mt-16" style={{ perspective: "1200px" }}>
      <motion.div
        style={{ rotateX, scale, opacity, y, transformOrigin: "center bottom" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        {/* Gradient border wrapper */}
        <div className="relative rounded-2xl p-px bg-gradient-to-b from-white/[0.18] via-white/[0.06] to-transparent">
          <div className="bg-[#0e0e10] rounded-2xl overflow-hidden shadow-[0_12px_100px_rgba(99,102,241,0.2),0_4px_40px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.05)]">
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

            {/* Tab pills */}
            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/[0.06]">
              {tabPills.map((tab) => (
                <span
                  key={tab}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors ${
                    tab === "Immersive Text"
                      ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                      : "text-white/30 hover:text-white/50 cursor-pointer"
                  }`}
                >
                  {tab}
                </span>
              ))}
            </div>

            {/* Dual-column content */}
            <div className="flex min-h-[260px]">
              {/* Sidebar */}
              <div className="w-[30%] border-r border-white/[0.06] p-3 space-y-1 hidden md:block">
                <p className="text-[10px] text-white/20 uppercase tracking-wider font-semibold mb-2 px-2">Chapters</p>
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = "active" in item && item.active;
                  const isLocked = "locked" in item && item.locked;
                  return (
                    <div
                      key={item.label}
                      className={`flex items-center gap-2 px-2 py-2 rounded-lg text-[11px] ${
                        isActive
                          ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                          : isLocked
                            ? "text-white/20"
                            : item.done
                              ? "text-white/40"
                              : "text-white/50"
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${item.done ? "text-emerald-400" : ""}`} />
                      <span className="truncate">{item.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Main content */}
              <div className="flex-1 p-5 space-y-4">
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
                <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-3">
                  <p className="text-[10px] text-emerald-400/60 font-semibold uppercase tracking-wider mb-2">Fill in the Blank</p>
                  <p className="text-white/50 text-[12px]">
                    When demand is <span className="inline-block px-3 py-0.5 bg-indigo-500/20 border border-indigo-500/30 rounded text-indigo-300 text-[11px] mx-0.5">elastic</span>, a small price change leads to a <span className="inline-block w-16 border-b border-dashed border-white/20" /> change in quantity.
                  </p>
                </div>
                <div className="flex justify-end">
                  <div className="px-4 py-1.5 bg-indigo-500/20 text-indigo-300 text-[11px] font-medium rounded-full border border-indigo-500/30">
                    Continue →
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
/* PLACEHOLDER_SOCIAL_PROOF */

function SocialProof() {
  const avatarColors = [
    "from-indigo-400 to-violet-400",
    "from-violet-400 to-purple-400",
    "from-cyan-400 to-blue-400",
    "from-emerald-400 to-teal-400",
    "from-amber-400 to-orange-400",
  ];

  return (
    <motion.div
      className="mt-14 flex flex-wrap items-center justify-center gap-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.8, ease }}
    >
      <div className="flex -space-x-2.5">
        {avatarColors.map((gradient, i) => (
          <div
            key={i}
            className={`w-9 h-9 rounded-full bg-gradient-to-br ${gradient} border-2 border-[#0A0A0B] flex items-center justify-center ring-1 ring-white/[0.08] shadow-sm`}
          >
            <span className="text-[10px] text-white/90 font-bold">
              {["A", "M", "S", "J", "K"][i]}
            </span>
          </div>
        ))}
      </div>
      <span className="text-sm text-white/45 font-medium">2,000+ learners</span>

      <div className="w-px h-5 bg-white/[0.1]" />

      <div className="flex items-center gap-1" role="img" aria-label="4.9 out of 5 stars rating">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
        ))}
        <span className="text-sm text-white/45 font-medium ml-1.5">4.9/5</span>
      </div>
    </motion.div>
  );
}

export default function Hero() {
  return (
    <section className="relative min-h-screen bg-[#0A0A0B] flex flex-col items-center justify-center px-6 overflow-hidden">
      <DotGrid />
      <GradientOrbs />

      <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto pt-28 pb-20">
        {/* Badge — gradient border pill */}
        <motion.div
          className="relative mb-8"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease }}
        >
          <div className="relative rounded-full p-px bg-gradient-to-r from-indigo-500/50 via-violet-500/50 to-cyan-500/50 shadow-[0_0_20px_rgba(99,102,241,0.15)]">
            <div className="flex items-center gap-2.5 px-5 py-2 rounded-full bg-[#0A0A0B]/90 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span className="text-sm text-white/70 font-medium tracking-wide">AI-Powered Learning Platform</span>
            </div>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="font-display text-5xl md:text-7xl lg:text-[84px] font-bold tracking-tight leading-[1.05]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease }}
        >
          <span className="bg-gradient-to-b from-white via-white/95 to-white/40 bg-clip-text text-transparent">Turn any PDF into</span>
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(129,140,248,0.3)]">an AI study guide.</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="mt-7 text-lg md:text-xl text-white/45 max-w-[540px] leading-relaxed font-[425]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease }}
        >
          Generate immersive reading, smart slides, audio lessons, adaptive quizzes, and study games in minutes, personalized to how you learn best.
        </motion.p>

        {/* CTAs — primary has gradient + shimmer */}
        <motion.div
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease }}
        >
          <Link href="/upload">
            <button className="group relative flex items-center gap-2.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500 bg-[length:200%_100%] text-white px-9 py-4 rounded-full font-semibold text-[15px] hover:shadow-[0_0_50px_rgba(99,102,241,0.45)] transition-all duration-500 cursor-pointer shadow-[0_0_35px_rgba(99,102,241,0.3)] overflow-hidden">
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" style={{ animation: "shimmer 2.5s ease-in-out infinite" }} />
              <Upload className="w-[18px] h-[18px] relative z-10" />
              <span className="relative z-10">Upload your PDF</span>
            </button>
          </Link>
          <Link href="/learn/demo">
            <button className="flex items-center gap-2.5 border border-white/[0.12] text-white/75 px-8 py-4 rounded-full font-medium text-[15px] hover:bg-white/[0.06] hover:border-white/[0.22] hover:text-white/90 transition-all duration-300 cursor-pointer backdrop-blur-sm">
              <ArrowRight className="w-4 h-4" />
              Try the demo
            </button>
          </Link>
        </motion.div>

        <ProductPreview />
        <SocialProof />
      </div>
    </section>
  );
}
