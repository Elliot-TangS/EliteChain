"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export interface StatItem {
  value: string;
  label: string;
}

interface StatsStripProps {
  stats?: StatItem[];
}

const fallback: StatItem[] = [
  { value: "0", label: "PDFs Processed" },
  { value: "3", label: "Learning Modes" },
  { value: "0", label: "Subjects" },
  { value: "0", label: "Active Learners" },
];

function parseNumericValue(val: string): { num: number; suffix: string } {
  const match = val.match(/^([\d.]+)(.*)$/);
  if (!match) return { num: 0, suffix: val };
  return { num: parseFloat(match[1]), suffix: match[2] };
}

function AnimatedNumber({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [displayed, setDisplayed] = useState("0");
  const [hasAnimated, setHasAnimated] = useState(false);
  const { num, suffix } = parseNumericValue(value);

  useEffect(() => {
    if (!ref.current || hasAnimated) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasAnimated(true);
          const duration = 1200;
          const start = performance.now();
          const isFloat = value.includes(".");

          function tick(now: number) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = eased * num;
            setDisplayed(isFloat ? current.toFixed(1) : Math.round(current).toString());
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [num, value, hasAnimated]);

  if (value === "—") return <span>—</span>;

  return (
    <span ref={ref}>
      {displayed}{suffix}
    </span>
  );
}

export default function StatsStrip({ stats }: StatsStripProps) {
  const items = stats ?? fallback;

  return (
    <section className="relative w-full bg-[#0A0A0B] py-20 overflow-hidden">
      {/* Subtle centered gradient glow */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="h-[320px] w-[600px] rounded-full bg-white/[0.03] blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {items.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
            >
              <div className="group rounded-2xl border border-white/[0.06] bg-white/[0.04] backdrop-blur-sm p-6 text-center hover:border-white/[0.1] hover:bg-white/[0.06] transition-all duration-300">
                <p className="font-display text-4xl font-bold bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent tracking-tight">
                  <AnimatedNumber value={stat.value} />
                </p>
                <p className="mt-2 text-sm text-white/40">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
