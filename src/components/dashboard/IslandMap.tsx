"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Lock, HelpCircle, MapPin, Compass, CheckCircle2,
} from "lucide-react";
import type { Region, IslandPath } from "@/types/game-world";
import RegionDetail from "./RegionDetail";

type RegionStatus = "locked" | "fog" | "available" | "in_progress" | "conquered";

interface RegionProgress {
  region_id: string;
  status: string;
  encounters_completed: string[];
  boss_defeated: boolean;
  mastery: number;
}

interface IslandMapProps {
  regions: Region[];
  paths: IslandPath[];
  progressMap: Record<string, RegionProgress>;
}

const STATUS_CONFIG: Record<RegionStatus, {
  opacity: number;
  borderColor: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  glow?: boolean;
}> = {
  locked:      { opacity: 0.3, borderColor: "var(--a-border)",        icon: Lock },
  fog:         { opacity: 0.5, borderColor: "var(--a-border-strong)", icon: HelpCircle },
  available:   { opacity: 1,   borderColor: "#6366F1",               icon: MapPin, glow: true },
  in_progress: { opacity: 1,   borderColor: "#6366F1",               icon: Compass, glow: true },
  conquered:   { opacity: 1,   borderColor: "#22C55E",               icon: CheckCircle2 },
};

export default function IslandMap({ regions, paths, progressMap }: IslandMapProps) {
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const selectedRegion = regions.find((r) => r.id === selectedRegionId);

  const getStatus = (regionId: string): RegionStatus => {
    const p = progressMap[regionId];
    if (!p) return "locked";
    return (p.status as RegionStatus) || "locked";
  };

  return (
    <div className="relative w-full" style={{ aspectRatio: "4 / 3" }}>
      {/* SVG paths */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
        {paths.map((path, i) => {
          const from = regions.find((r) => r.id === path.from);
          const to = regions.find((r) => r.id === path.to);
          if (!from || !to) return null;
          return (
            <line
              key={i}
              x1={`${from.position.x}%`} y1={`${from.position.y}%`}
              x2={`${to.position.x}%`} y2={`${to.position.y}%`}
              stroke="var(--a-border-strong)"
              strokeWidth={path.type === "main" ? 2 : 1}
              strokeDasharray={path.type === "side" ? "6 4" : undefined}
              strokeLinecap="round"
              opacity={0.5}
            />
          );
        })}
      </svg>

      {/* Region nodes */}
      {regions.map((region) => {
        const status = getStatus(region.id);
        const config = STATUS_CONFIG[status];
        const StatusIcon = config.icon;
        const mastery = progressMap[region.id]?.mastery ?? 0;
        const isClickable = status !== "locked";

        return (
          <motion.button
            key={region.id}
            className="absolute flex flex-col items-center gap-1 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${region.position.x}%`, top: `${region.position.y}%`, opacity: config.opacity }}
            onClick={() => isClickable && setSelectedRegionId(region.id)}
            whileHover={isClickable ? { scale: 1.12 } : undefined}
            disabled={!isClickable}
          >
            <div
              className="w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center relative"
              style={{
                background: "var(--a-bg-card)",
                border: `2px solid ${config.borderColor}`,
                boxShadow: config.glow ? `0 0 12px ${config.borderColor}40` : undefined,
              }}
            >
              <StatusIcon className="w-4.5 h-4.5" style={{ color: config.borderColor }} />
              {/* Mastery arc */}
              {mastery > 0 && status !== "locked" && (
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 44 44">
                  <circle
                    cx="22" cy="22" r="20"
                    fill="none" stroke="#6366F1" strokeWidth="2"
                    strokeDasharray={`${(mastery / 100) * 125.6} 125.6`}
                    strokeLinecap="round" opacity={0.6}
                  />
                </svg>
              )}
            </div>
            <span
              className="text-[10px] font-sans font-medium max-w-16 md:max-w-20 truncate text-center"
              style={{ color: "var(--a-text2)" }}
            >
              {region.name}
            </span>
          </motion.button>
        );
      })}

      {/* Region detail panel */}
      {selectedRegion && (
        <RegionDetail
          region={selectedRegion}
          progress={progressMap[selectedRegion.id]}
          onClose={() => setSelectedRegionId(null)}
        />
      )}
    </div>
  );
}
