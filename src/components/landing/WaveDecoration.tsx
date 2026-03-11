"use client";

import React from "react";
import { motion } from "framer-motion";

export default function WaveDecoration() {
  return (
    <>
      {/* Top Left Wave */}
      <motion.div
        className="absolute top-[-10%] left-[-10%] w-[50%] h-[60%] bg-brand-coral-500 opacity-60 z-0 pointer-events-none"
        style={{
          clipPath:
            "polygon(0% 0%, 100% 0%, 80% 80%, 30% 100%, 0% 80%)", // simplified for now, will replace with SVG or better clip-path later
          filter: "blur(60px)",
        }}
        animate={{
          scale: [1, 1.05, 1],
          rotate: [0, 2, 0],
          opacity: [0.5, 0.6, 0.5],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* Middle Right Wave */}
      <motion.div
        className="absolute top-[30%] right-[-5%] w-[40%] h-[50%] bg-brand-coral-500 opacity-50 z-0 pointer-events-none"
        style={{
          clipPath: "ellipse(60% 50% at 70% 30%)",
          filter: "blur(80px)",
        }}
        animate={{
          scale: [1, 1.1, 1],
          y: [0, 20, 0],
          opacity: [0.4, 0.5, 0.4],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
    </>
  );
}
