"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Landmark, Building2, Castle, TreePine, FlaskConical, Waves,
  Star, MapPin, Loader2, AlertCircle,
} from "lucide-react";
import { fadeInUp, GLASS, glassStyle, glassHoverStyle } from "@/lib/motion-variants";
import type { IslandTheme } from "@/types/game-world";

const THEME_ICONS: Record<IslandTheme, React.ComponentType<{ className?: string }>> = {
  ruins: Landmark, town: Building2, castle: Castle,
  forest: TreePine, laboratory: FlaskConical, ocean: Waves,
};

const THEME_COLORS: Record<IslandTheme, string> = {
  ruins: "#D97706", town: "#6366F1", castle: "#8B5CF6",
  forest: "#22C55E", laboratory: "#06B6D4", ocean: "#3B82F6",
};

export interface IslandSummary {
  id: string;
  pdf_id: string;
  name: string;
  description: string;
  theme: IslandTheme;
  difficulty_rating: number;
  total_concepts: number;
  status: "generating" | "completed" | "error";
  regions: unknown[];
  created_at: string;
}

interface IslandCardProps {
  island: IslandSummary;
  onClick: () => void;
}

export default function IslandCard({ island, onClick }: IslandCardProps) {
  const ThemeIcon = THEME_ICONS[island.theme] || Landmark;
  const themeColor = THEME_COLORS[island.theme] || "#6366F1";
  const regionCount = Array.isArray(island.regions) ? island.regions.length : 0;
  const isReady = island.status === "completed";

  return (
    <motion.button
      variants={fadeInUp}
      whileHover={isReady ? { y: -3 } : undefined}
      onClick={isReady ? onClick : undefined}
      className={`${GLASS} p-5 text-left w-full ${isReady ? "cursor-pointer" : "cursor-default"}`}
      style={glassStyle}
      onMouseEnter={(e) => { if (isReady) Object.assign(e.currentTarget.style, glassHoverStyle); }}
      onMouseLeave={(e) => { if (isReady) Object.assign(e.currentTarget.style, glassStyle); }}
    >
      {/* Header: icon + name */}
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: `${themeColor}18`, color: themeColor }}
        >
          <ThemeIcon className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-display font-semibold truncate" style={{ color: "var(--a-text)" }}>
            {island.name}
          </h3>
          <p className="text-xs mt-0.5 line-clamp-2" style={{ color: "var(--a-text2)" }}>
            {island.description}
          </p>
        </div>
      </div>

      {/* Status badges */}
      {island.status === "generating" && (
        <div className="flex items-center gap-2 mb-3 text-xs font-sans" style={{ color: "var(--a-text3)" }}>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Generating world...
        </div>
      )}
      {island.status === "error" && (
        <div className="flex items-center gap-2 mb-3 text-xs font-sans text-red-500">
          <AlertCircle className="w-3.5 h-3.5" />
          Generation failed
        </div>
      )}

      {/* Stats row */}
      {isReady && (
        <div className="flex items-center gap-3 text-xs font-sans" style={{ color: "var(--a-text3)" }}>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {regionCount} regions
          </span>
          <span>{island.total_concepts} concepts</span>
          <span className="flex items-center gap-0.5 ml-auto">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className="w-3 h-3"
                style={{
                  color: i < island.difficulty_rating ? themeColor : "var(--a-border)",
                  fill: i < island.difficulty_rating ? themeColor : "none",
                }}
              />
            ))}
          </span>
        </div>
      )}
    </motion.button>
  );
}
