"use client";

import React from "react";
import { motion } from "framer-motion";
import type { Slide } from "@/types/slides-narration";

interface SlideRendererProps {
  slide: Slide;
  isTransitioning: boolean;
}

export default function SlideRenderer({ slide, isTransitioning }: SlideRendererProps) {
  const { visual } = slide;
  const accentColor = visual.accent_color || "#FF6B35";

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: isTransitioning ? 0 : 1, x: isTransitioning ? -20 : 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="w-full h-full flex flex-col relative overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${accentColor}08 0%, white 50%, ${accentColor}05 100%)` }}
    >
      {/* Accent bar */}
      <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: accentColor }} />

      {visual.layout === "title" && <TitleLayout visual={visual} accentColor={accentColor} />}
      {visual.layout === "bullets" && <BulletsLayout visual={visual} accentColor={accentColor} />}
      {visual.layout === "comparison" && <ComparisonLayout visual={visual} accentColor={accentColor} />}
      {visual.layout === "image_focus" && <ImageFocusLayout visual={visual} accentColor={accentColor} />}
      {visual.layout === "quote" && <QuoteLayout visual={visual} accentColor={accentColor} />}
      {visual.layout === "summary" && <SummaryLayout visual={visual} accentColor={accentColor} />}
    </motion.div>
  );
}

// ── Layout Components ──────────────────────────────────────

function TitleLayout({ visual, accentColor }: { visual: Slide["visual"]; accentColor: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-12 md:px-20 text-center gap-6">
      <span className="text-5xl md:text-6xl">{visual.icon_suggestion}</span>
      <h1 className="font-display font-bold text-3xl md:text-5xl text-text-dark leading-tight">
        {visual.headline}
      </h1>
      {visual.bullets[0] && (
        <p className="text-lg md:text-xl text-gray-500 max-w-lg">{visual.bullets[0]}</p>
      )}
      <div className="w-16 h-1 rounded-full mt-2" style={{ backgroundColor: accentColor }} />
    </div>
  );
}

function BulletsLayout({ visual, accentColor }: { visual: Slide["visual"]; accentColor: string }) {
  return (
    <div className="flex-1 flex flex-col justify-center px-10 md:px-16 py-10 gap-6">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl">{visual.icon_suggestion}</span>
        <h2 className="font-display font-bold text-2xl md:text-3xl text-text-dark">
          {visual.headline}
        </h2>
      </div>
      <ul className="space-y-4">
        {visual.bullets.map((bullet, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15, duration: 0.3 }}
            className="flex items-start gap-4"
          >
            <div
              className="w-2 h-2 rounded-full mt-2.5 shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <span className="text-lg md:text-xl text-gray-700 leading-relaxed">{bullet}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function ComparisonLayout({ visual, accentColor }: { visual: Slide["visual"]; accentColor: string }) {
  // Split bullets into two columns
  const mid = Math.ceil(visual.bullets.length / 2);
  const left = visual.bullets.slice(0, mid);
  const right = visual.bullets.slice(mid);

  return (
    <div className="flex-1 flex flex-col px-10 md:px-16 py-10 gap-6">
      <h2 className="font-display font-bold text-2xl md:text-3xl text-text-dark text-center">
        {visual.icon_suggestion} {visual.headline}
      </h2>
      <div className="flex-1 grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border-2 p-6 flex flex-col gap-3" style={{ borderColor: accentColor + "40" }}>
          {left.map((b, i) => (
            <p key={i} className="text-base md:text-lg text-gray-700">{b}</p>
          ))}
        </div>
        <div className="bg-gray-50 rounded-xl border-2 border-gray-200 p-6 flex flex-col gap-3">
          {right.map((b, i) => (
            <p key={i} className="text-base md:text-lg text-gray-700">{b}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

function ImageFocusLayout({ visual, accentColor }: { visual: Slide["visual"]; accentColor: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-10 md:px-16 py-10 gap-6">
      {/* Placeholder for image */}
      <div
        className="w-full max-w-md aspect-video rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: accentColor + "15", border: `2px dashed ${accentColor}40` }}
      >
        <div className="text-center">
          <span className="text-4xl block mb-2">{visual.icon_suggestion}</span>
          <p className="text-sm text-gray-400 px-4">{visual.image_suggestion}</p>
        </div>
      </div>
      <h2 className="font-display font-bold text-xl md:text-2xl text-text-dark text-center">
        {visual.headline}
      </h2>
      {visual.bullets[0] && (
        <p className="text-base text-gray-500 text-center max-w-lg">{visual.bullets[0]}</p>
      )}
    </div>
  );
}

function QuoteLayout({ visual, accentColor }: { visual: Slide["visual"]; accentColor: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-12 md:px-24 text-center gap-4">
      <span className="text-5xl" style={{ color: accentColor }}>&ldquo;</span>
      <blockquote className="font-display text-2xl md:text-3xl text-text-dark leading-snug italic max-w-xl">
        {visual.headline}
      </blockquote>
      {visual.bullets[0] && (
        <p className="text-base text-gray-400 mt-4">— {visual.bullets[0]}</p>
      )}
    </div>
  );
}

function SummaryLayout({ visual, accentColor }: { visual: Slide["visual"]; accentColor: string }) {
  return (
    <div className="flex-1 flex flex-col justify-center px-10 md:px-16 py-10 gap-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: accentColor }}>
          ✓
        </div>
        <h2 className="font-display font-bold text-2xl md:text-3xl text-text-dark">
          {visual.headline || "Key Takeaways"}
        </h2>
      </div>
      <ol className="space-y-4">
        {visual.bullets.map((bullet, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2, duration: 0.3 }}
            className="flex items-start gap-4"
          >
            <span
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              {i + 1}
            </span>
            <span className="text-lg text-gray-700 leading-relaxed">{bullet}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
