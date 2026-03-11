"use client";

import React from "react";
import { motion } from "framer-motion";
import { Upload, PlayCircle, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative w-full max-w-7xl mx-auto px-6 md:px-12 pt-32 pb-16 flex flex-col lg:flex-row items-center justify-between gap-16 z-10">

      {/* Left Content */}
      <div className="w-full lg:w-[60%] flex flex-col items-start text-left">
        <motion.h1
          className="font-display text-5xl md:text-[56px] font-[800] text-text-dark leading-[1.15] max-w-[600px]"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Re-imagining textbooks for every learner
        </motion.h1>

        <motion.p
          className="mt-5 text-[18px] text-text-gray max-w-[520px] font-sans leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          EliteChain transforms content into a dynamic and engaging learning experience tailored for you.
        </motion.p>

        <motion.div
          className="mt-4 flex items-center gap-2 text-[15px] font-semibold text-text-dark cursor-pointer hover:text-brand-coral-600 transition-colors"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <PlayCircle className="w-5 h-5 text-brand-coral-500" />
          See how it works
        </motion.div>

        <motion.div
          className="mt-8 flex flex-wrap items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          {/* Main CTA */}
          <Link href="/upload">
            <button className="flex items-center gap-2 bg-brand-coral-600 hover:bg-[#D4553D] text-white px-7 py-3.5 rounded-full font-semibold text-[15px] shadow-card transition-all hover:scale-105 active:scale-95">
              <Upload className="w-4 h-4" />
              Upload your PDF
            </button>
          </Link>

          {/* Secondary CTA */}
          <Link href="/learn/demo">
            <button className="flex items-center gap-2 bg-transparent border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-text-dark px-7 py-3.5 rounded-full font-semibold text-[15px] transition-all hover:scale-105 active:scale-95">
              <ArrowRight className="w-4 h-4" />
              Try it now
            </button>
          </Link>
        </motion.div>
      </div>

      {/* Right Animated Card */}
      <motion.div
        className="w-full lg:w-[40%] flex justify-center lg:justify-end relative h-[400px] mt-12 lg:mt-0"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <motion.div
          className="relative bg-white rounded-2xl shadow-card w-full max-w-[360px] h-full flex flex-col p-6 border border-gray-100 overflow-hidden"
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Mock UI Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
          </div>

          {/* Science Tag */}
          <div className="w-fit bg-orange-100 text-orange-700 text-xs font-bold px-3 py-1 rounded-full mb-4 inline-flex items-center gap-1">
            Physics
          </div>

          <h3 className="font-display font-bold text-lg text-text-dark mb-2">Newton&apos;s third law of motion</h3>

          {/* Fake Upload UI */}
          <div className="mt-4 flex-1 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center bg-gray-50 p-4">
            <FileText className="text-gray-400 mb-2 w-8 h-8" />
            <p className="text-xs text-text-gray font-medium">Drag PDF here</p>
          </div>

          <button className="mt-4 w-full bg-brand-coral-600 outline-none text-white py-3 rounded-xl font-semibold text-sm shadow-sm hover:bg-brand-coral-500 transition-colors">
            Start learning
          </button>

          {/* Custom Cursor animation placeholder */}
          <motion.div
            className="absolute right-8 bottom-16 z-20 pointer-events-none"
            animate={{ x: [-20, -60, -20], y: [40, -40, 40] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5.5 3.20996L10.5 21.21L12.5 13.21L20.5 11.21L5.5 3.20996Z" fill="#1A1A1A" stroke="white" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>

    </section>
  );
}
