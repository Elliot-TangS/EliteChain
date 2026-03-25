"use client";

import React from "react";
import { getLevel } from "@/lib/xp";

interface StreakBannerProps {
  totalXp: number;
  currentStreak: number;
}

export default function StreakBanner({ totalXp, currentStreak }: StreakBannerProps) {
  const { level, title, nextLevelXp } = getLevel(totalXp);
  const prevLevelXp = level > 0 ? [0, 50, 150, 400, 800, 1500, 3000][level] : 0;
  const progress = nextLevelXp > prevLevelXp
    ? Math.min(((totalXp - prevLevelXp) / (nextLevelXp - prevLevelXp)) * 100, 100)
    : 100;

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 rounded-2xl p-5 text-white mb-8">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg font-bold">
            {level}
          </div>
          <div>
            <p className="font-bold text-sm">{title}</p>
            <p className="text-white/70 text-xs">{totalXp} XP total</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {currentStreak > 0 && (
            <div className="text-right">
              <p className="text-2xl font-bold leading-none">{currentStreak}</p>
              <p className="text-white/70 text-xs">day streak</p>
            </div>
          )}
        </div>
      </div>
      {/* XP progress bar */}
      <div className="h-2 bg-white/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-white/80 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-white/60 text-xs mt-1.5">
        {nextLevelXp > totalXp ? `${nextLevelXp - totalXp} XP to next level` : "Max level reached"}
      </p>
    </div>
  );
}
