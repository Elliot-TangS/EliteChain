"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Sparkles,
  BookOpen,
  FileText,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const ease = [0.25, 0.1, 0.25, 1] as const;

const steps = [
  {
    num: 1,
    title: "Upload PDF",
    desc: "Drop any document — textbooks, papers, notes. We handle the rest.",
  },
  {
    num: 2,
    title: "AI Transforms",
    desc: "Our AI breaks it down into structured, interactive learning content.",
  },
  {
    num: 3,
    title: "Learn Your Way",
    desc: "Choose text, slides, or audio. Play games. Track your progress.",
  },
];

/* ── Step 0: Upload PDF mockup ── */
function UploadContent() {
  return (
    <div className="p-6 space-y-4">
      {/* Drop zone */}
      <div className="border-2 border-dashed border-black/[0.12] rounded-xl py-10 flex flex-col items-center gap-3 bg-white/60">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
          <Upload className="w-6 h-6 text-indigo-500" />
        </div>
        <p className="text-sm font-medium text-[#1D1D1F]">Drop your PDF here</p>
        <p className="text-xs text-[#86868B]">or click to browse</p>
      </div>

      {/* File item */}
      <div className="bg-white rounded-xl border border-black/[0.06] p-3.5 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
          <FileText className="w-4.5 h-4.5 text-red-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-xs font-medium text-[#1D1D1F] truncate">economics-101.pdf</p>
            <span className="text-[10px] text-[#86868B] shrink-0 ml-2">2.4 MB</span>
          </div>
          <div className="h-1.5 bg-black/[0.04] rounded-full overflow-hidden">
            <div className="h-full w-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" />
          </div>
        </div>
        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
      </div>

      <p className="text-[11px] text-[#86868B] text-center">Supported: PDF up to 50MB</p>
    </div>
  );
}

/* ── Step 1: AI processing visualization ── */
const processingSteps = [
  "Extracting text...",
  "Analyzing structure...",
  "Generating content...",
];

function AITransformContent() {
  return (
    <div className="p-6 space-y-5">
      {/* File header */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
          <FileText className="w-4 h-4 text-red-500" />
        </div>
        <p className="text-sm font-medium text-[#1D1D1F]">economics-101.pdf</p>
      </div>

      {/* Processing steps */}
      <div className="space-y-3">
        {processingSteps.map((label, i) => (
          <div key={label} className="flex items-center gap-3">
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
            <span className="text-sm text-[#1D1D1F]">{label}</span>
            {i === processingSteps.length - 1 && (
              <Sparkles className="w-3.5 h-3.5 text-amber-400 ml-auto animate-pulse" />
            )}
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#86868B]">Processing complete</span>
          <span className="text-xs font-medium text-indigo-500">100%</span>
        </div>
        <div className="h-2 bg-black/[0.04] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500 rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 pt-1">
        <Sparkles className="w-4 h-4 text-violet-400" />
        <span className="text-xs font-medium text-[#86868B]">
          3 learning modes generated
        </span>
      </div>
    </div>
  );
}

/* ── Step 2: Learn Your Way ── */
const learnTabs = ["Text", "Slides", "Audio"] as const;
const AUDIO_WAVE_BARS = Array.from(
  { length: 32 },
  (_, i) => `${Math.round(48 + Math.sin(i * 0.6) * 24 + Math.cos(i * 0.32) * 12)}%`,
);

function LearnContent() {
  const [activeTab, setActiveTab] = useState<(typeof learnTabs)[number]>("Text");

  return (
    <div className="p-6 space-y-4">
      {/* Tab pills */}
      <div className="flex items-center gap-1.5">
        {learnTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
              activeTab === tab
                ? "bg-indigo-500 text-white shadow-sm"
                : "bg-black/[0.04] text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content preview */}
      <div className="bg-white rounded-xl border border-black/[0.06] p-4 min-h-[140px]">
        {activeTab === "Text" && (
          <div className="space-y-2.5">
            <p className="text-[10px] text-indigo-500 font-semibold uppercase tracking-wider">
              Chapter 3
            </p>
            <p className="text-sm font-semibold text-[#1D1D1F]">Elasticity of Demand</p>
            <p className="text-xs text-[#86868B] leading-relaxed">
              Price elasticity measures how sensitive quantity demanded is to a change in price.
              When demand is elastic, consumers respond significantly to price changes...
            </p>
          </div>
        )}
        {activeTab === "Slides" && (
          <div className="space-y-3">
            <div className="aspect-[16/9] bg-gradient-to-br from-indigo-50 to-violet-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <p className="text-sm font-bold text-indigo-600">Elasticity of Demand</p>
                <p className="text-[10px] text-[#86868B] mt-1">Slide 1 of 12</p>
              </div>
            </div>
          </div>
        )}
        {activeTab === "Audio" && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center">
                <BookOpen className="w-4.5 h-4.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#1D1D1F]">Audio Lesson</p>
                <p className="text-[10px] text-[#86868B]">12:34 min</p>
              </div>
            </div>
            {/* Waveform mockup */}
            <div className="flex items-end gap-[3px] h-8 px-1">
              {AUDIO_WAVE_BARS.map((height, i) => (
                <div
                  key={i}
                  className="flex-1 bg-indigo-200 rounded-full min-w-[2px]"
                  style={{ height }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <button className="w-full flex items-center justify-center gap-2 bg-[#1D1D1F] text-white py-2.5 rounded-xl text-sm font-medium hover:bg-[#333] transition-colors">
        Start Learning
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

/* ── Browser chrome product window ── */
const stepContents = [UploadContent, AITransformContent, LearnContent];

function ProductWindow({ activeStep }: { activeStep: number }) {
  const Content = stepContents[activeStep];

  return (
    <div className="rounded-2xl p-px bg-gradient-to-b from-black/[0.08] to-transparent">
      <div className="bg-[#FAFAFA] rounded-2xl overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.08)]">
        {/* Browser chrome */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-black/[0.06] bg-white">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
            <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
            <div className="w-3 h-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex-1 mx-4 h-7 bg-black/[0.03] rounded-lg flex items-center px-3">
            <span className="text-[10px] text-black/25 font-mono">
              elitechain.app/learn/economics-101
            </span>
          </div>
        </div>

        {/* Content area with AnimatePresence */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease }}
          >
            <Content />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ── Main export ── */
export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section id="how-it-works" className="w-full bg-[#FFFFFF] py-28">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease }}
        >
          <span className="inline-block bg-[#F0F0F2] text-[#1D1D1F]/60 rounded-full px-4 py-1.5 text-sm font-medium mb-5">
            How it works
          </span>
          <h2 className="font-display text-3xl md:text-[44px] font-bold text-[#1D1D1F] tracking-tight leading-tight">
            Three steps. That&apos;s it.
          </h2>
          <p className="mt-4 text-lg text-[#86868B] max-w-md mx-auto">
            From PDF to personalized learning in under a minute.
          </p>
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: step selector */}
          <div className="space-y-3">
            {steps.map((step, i) => {
              const isActive = activeStep === i;
              return (
                <motion.button
                  key={step.num}
                  onClick={() => setActiveStep(i)}
                  className={`w-full text-left flex items-start gap-4 p-5 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-[#F5F5F7] border-l-[3px] border-l-indigo-500"
                      : "border-l-[3px] border-l-transparent hover:bg-black/[0.02]"
                  }`}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.4, delay: i * 0.1, ease }}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold transition-colors ${
                      isActive
                        ? "bg-indigo-500 text-white"
                        : "bg-black/[0.06] text-[#86868B]"
                    }`}
                  >
                    {step.num}
                  </div>
                  <div>
                    <p
                      className={`text-[15px] font-semibold transition-colors ${
                        isActive ? "text-[#1D1D1F]" : "text-[#86868B]"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p
                      className={`text-sm mt-1 leading-relaxed transition-colors ${
                        isActive ? "text-[#86868B]" : "text-[#86868B]/60"
                      }`}
                    >
                      {step.desc}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Right: product window */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
          >
            <ProductWindow activeStep={activeStep} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
