"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { getSoundVolume, setSoundVolume, onVolumeChange } from "@/lib/game-sounds";
import ElasticSlider from "@/components/ui/ElasticSlider";

interface SoundVolumeControlProps {
  /** CSS variable prefix: "l" for learn page, "a" for app pages, or "landing" for landing */
  variant?: "learn" | "app" | "landing";
}

export default function SoundVolumeControl({ variant = "learn" }: SoundVolumeControlProps) {
  const [volume, setVolume] = useState(50);
  const [showSlider, setShowSlider] = useState(false);

  useEffect(() => {
    setVolume(getSoundVolume());
    return onVolumeChange((v) => setVolume(v));
  }, []);

  const handleVolumeChange = useCallback((v: number) => {
    setSoundVolume(v);
  }, []);

  // Theme-aware colors
  const colors = variant === "landing"
    ? {
        btnColor: "rgba(255,255,255,0.5)",
        btnBg: "rgba(255,255,255,0.06)",
        popBg: "#1a1a1c",
        popBorder: "rgba(255,255,255,0.1)",
        iconColor: "rgba(255,255,255,0.4)",
        trackBg: "rgba(255,255,255,0.08)",
        trackFill: "#818cf8",
      }
    : variant === "app"
    ? {
        btnColor: "var(--a-text2)",
        btnBg: "var(--a-bg-el)",
        popBg: "var(--a-bg-card)",
        popBorder: "var(--a-border-strong)",
        iconColor: "var(--a-text3)",
        trackBg: "var(--a-progress-track)",
        trackFill: "#6366F1",
      }
    : {
        btnColor: "var(--l-text3)",
        btnBg: "var(--l-bg-card)",
        popBg: "var(--l-bg-card-solid)",
        popBorder: "var(--l-border-strong)",
        iconColor: "var(--l-text3)",
        trackBg: "var(--l-progress-track)",
        trackFill: "var(--l-concept-accent)",
      };

  return (
    <div className="relative">
      <button
        onClick={() => setShowSlider(!showSlider)}
        className="p-2 rounded-lg transition-all duration-200 cursor-pointer"
        style={{ color: colors.btnColor, background: colors.btnBg }}
        title={volume === 0 ? "Sound muted" : `Volume: ${volume}%`}
      >
        {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>
      {showSlider && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowSlider(false)} />
          <div
            className="absolute right-0 top-full mt-2 z-50 rounded-xl p-4 shadow-lg"
            style={{ background: colors.popBg, border: `1px solid ${colors.popBorder}` }}
          >
            <ElasticSlider
              defaultValue={volume}
              startingValue={0}
              maxValue={100}
              leftIcon={<VolumeX className="w-4 h-4" style={{ color: colors.iconColor }} />}
              rightIcon={<Volume2 className="w-4 h-4" style={{ color: colors.iconColor }} />}
              onChange={handleVolumeChange}
              trackBg={colors.trackBg}
              trackFill={colors.trackFill}
            />
          </div>
        </>
      )}
    </div>
  );
}
