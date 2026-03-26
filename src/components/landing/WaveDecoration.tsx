"use client";

import React from "react";

export default function WaveDecoration() {
  return (
    <>
      {/* Subtle top-left radial glow */}
      <div
        className="absolute top-[-20%] left-[-10%] w-[60%] h-[50%] z-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 30% 30%, rgba(99,102,241,0.06) 0%, transparent 70%)",
        }}
      />
      {/* Subtle bottom-right radial glow */}
      <div
        className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[40%] z-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 70% 70%, rgba(139,92,246,0.04) 0%, transparent 70%)",
        }}
      />
    </>
  );
}
