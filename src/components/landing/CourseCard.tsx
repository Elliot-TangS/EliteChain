"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export interface CourseData {
  id: string;
  subject: string;
  title: string;
  colorClass: string;
  iconBg: string;
}

const accentColors: Record<string, string> = {
  Economics: "bg-blue-400",
  History: "bg-orange-400",
  Sociology: "bg-purple-400",
  Biology: "bg-green-400",
  ELA: "bg-cyan-400",
  Chemistry: "bg-red-400",
  Astronomy: "bg-yellow-400",
  "Computer Science": "bg-slate-400",
  Philosophy: "bg-amber-400",
  Psychology: "bg-rose-400",
  Health: "bg-emerald-400",
};

export default function CourseCard({ course }: { course: CourseData }) {
  const accent = accentColors[course.subject] || "bg-indigo-400";

  return (
    <motion.div
      className="group relative bg-white/[0.04] rounded-2xl overflow-hidden border border-white/[0.06] cursor-pointer flex flex-col min-h-[200px]"
      whileHover={{ y: -3, backgroundColor: "rgba(255,255,255,0.07)" }}
      transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Accent bar */}
      <div className={`w-full h-[2px] ${accent}`} />

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-white/40 uppercase tracking-wider">
            {course.subject}
          </span>
          <ArrowUpRight className="w-4 h-4 text-white/20 group-hover:text-white/60 transition-colors" />
        </div>

        <h3 className="font-display font-semibold text-[15px] text-white/90 leading-snug flex-1">
          {course.title}
        </h3>

        <div className="mt-4 pt-3 border-t border-white/[0.06]">
          <span className="text-xs text-white/30 font-medium">Course</span>
        </div>
      </div>
    </motion.div>
  );
}
