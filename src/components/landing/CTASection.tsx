"use client";

import React from "react";
import { motion } from "framer-motion";
import { Upload } from "lucide-react";
import Link from "next/link";

const ease = [0.25, 0.1, 0.25, 1] as const;

export default function CTASection() {
  return (
    <section id="get-started" className="relative w-full bg-[#0A0A0B] py-32 overflow-hidden">
      {/* Subtle radial glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          width: 600,
          height: 600,
          background:
            "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-2xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease }}
        >
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.1]">
            Ready to transform how you learn?
          </h2>
        </motion.div>

        <motion.p
          className="mt-5 text-lg text-white/45 max-w-md mx-auto"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.1, ease }}
        >
          Upload your first PDF and experience AI-powered learning.
        </motion.p>

        <motion.div
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.2, ease }}
        >
          <Link href="/upload">
            <button className="flex items-center gap-2.5 bg-white text-[#0A0A0B] px-8 py-3.5 rounded-full font-semibold text-[15px] transition-all duration-200 cursor-pointer hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:scale-[1.02]">
              <Upload className="w-4.5 h-4.5" />
              Upload your PDF
            </button>
          </Link>
          <Link href="/learn/demo">
            <button className="flex items-center gap-2 border border-white/[0.12] text-white/60 px-7 py-3.5 rounded-full font-medium text-[15px] transition-all duration-200 cursor-pointer hover:bg-white/[0.04] hover:text-white/80">
              Try the demo
            </button>
          </Link>
        </motion.div>

        <motion.p
          className="mt-6 text-sm text-white/25"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          Free to try — no credit card required
        </motion.p>
      </div>
    </section>
  );
}
