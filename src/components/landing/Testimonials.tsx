"use client";

import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

const ease = [0.25, 0.1, 0.25, 1] as const;

const testimonials = [
  {
    quote:
      "EliteChain turned my 200-page economics textbook into an interactive course I actually enjoyed. The mini-games made studying feel effortless.",
    name: "Sarah Chen",
    role: "Economics Major, Stanford",
    gradient: "from-indigo-400 to-violet-400",
    initial: "S",
  },
  {
    quote:
      "I used to spend hours making flashcards. Now I just upload the PDF and the AI does everything. My grades went up a full letter.",
    name: "Marcus Johnson",
    role: "Pre-Med Student, UCLA",
    gradient: "from-violet-400 to-purple-400",
    initial: "M",
  },
  {
    quote:
      "The audio lessons are a game-changer for my commute. I can review entire chapters while driving. Best study tool I\u2019ve ever used.",
    name: "Priya Patel",
    role: "Graduate Researcher, MIT",
    gradient: "from-cyan-400 to-blue-400",
    initial: "P",
  },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="w-full bg-[#F5F5F7] py-28">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease }}
        >
          <span className="inline-block bg-white text-[#1D1D1F]/50 rounded-full px-4 py-1.5 text-sm font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] mb-5">
            Testimonials
          </span>
          <h2 className="font-display text-3xl md:text-[44px] font-bold text-[#1D1D1F] tracking-tight leading-tight">
            Loved by learners
          </h2>
          <p className="mt-4 text-lg text-[#86868B] max-w-md mx-auto">
            Join thousands of students transforming how they study.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              className="bg-white rounded-2xl p-7 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1, ease }}
            >
              <div className="flex gap-0.5 mb-4" role="img" aria-label="5 out of 5 stars">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-[15px] text-[#1D1D1F]/75 leading-[1.7] mb-6 flex-1">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="flex items-center gap-3 pt-5 mt-auto border-t border-black/[0.04]">
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center`}
                >
                  <span className="text-sm text-white font-bold">{t.initial}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1D1D1F]">{t.name}</p>
                  <p className="text-xs text-[#86868B]">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
