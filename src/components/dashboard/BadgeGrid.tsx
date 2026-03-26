"use client";

import React from "react";
import { BADGES } from "@/lib/xp";
import { GLASS, glassStyle } from "@/lib/motion-variants";

interface BadgeGridProps {
  earnedBadgeIds: string[];
}

export default function BadgeGrid({ earnedBadgeIds }: BadgeGridProps) {
  return (
    <div className={`${GLASS} p-5`} style={glassStyle}>
      <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--a-text)" }}>Badges</h3>
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
        {BADGES.map((badge) => {
          const earned = earnedBadgeIds.includes(badge.id);
          return (
            <div
              key={badge.id}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                earned ? "" : "opacity-40"
              }`}
              style={{
                ...(earned ? { background: "color-mix(in srgb, #6366F1 8%, var(--a-bg-card))" } : { background: "var(--a-bg-el)" }),
              }}
              title={`${badge.name}: ${badge.description}`}
            >
              <span className="text-2xl">{badge.icon}</span>
              <span className="text-[10px] font-medium text-center leading-tight" style={{ color: "var(--a-text)" }}>{badge.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
