"use client";

import React, { useState } from "react";
import DashboardSidebar from "./DashboardSidebar";
import HomeTab from "./HomeTab";
import LibraryTab from "./LibraryTab";
import SettingsPanel from "./SettingsPanel";
import StreakBanner from "./StreakBanner";
import ReviewTab from "./ReviewTab";
import ProgressTab from "./ProgressTab";
import DailyChallengeTab from "./DailyChallengeTab";
import GameWorldTab from "./GameWorldTab";
import type { KYSData } from "./SettingsPanel";
import type { IslandSummary } from "./IslandCard";

interface DocRow {
  id: string;
  file_name: string;
  file_size: number;
  created_at: string;
  category?: string;
}

export interface ProgressSummary {
  progressMap: Record<string, number>;
  quizMap: Record<string, { count: number; avgScore: number }>;
  badges: { total_xp: number; badges: string[]; current_streak_days: number };
  currentStreak: number;
}

interface DashboardShellProps {
  displayName: string;
  docs: DocRow[];
  groups: Record<string, DocRow[]>;
  sortedCategories: string[];
  totalDocs: number;
  totalSize: number;
  categoryCount: number;
  kysData: KYSData;
  progressSummary: ProgressSummary | null;
  islands: IslandSummary[];
}

type Tab = "home" | "library" | "review" | "stats" | "challenge" | "world" | "settings";

export default function DashboardShell({
  displayName,
  docs,
  groups,
  sortedCategories,
  totalDocs,
  totalSize,
  categoryCount,
  kysData,
  progressSummary,
  islands,
}: DashboardShellProps) {
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const totalXp = progressSummary?.badges?.total_xp || 0;
  const currentStreak = progressSummary?.currentStreak || 0;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <DashboardSidebar
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab as Tab)}
        displayName={displayName}
        totalXp={totalXp}
        currentStreak={currentStreak}
      />

      {/* Main content */}
      <main className="flex-1 md:ml-64 pb-24 md:pb-8">
        <div className="max-w-5xl mx-auto px-6 pt-8">
          {/* Streak Banner (shown on non-home tabs) */}
          {activeTab !== "home" && (totalXp > 0 || currentStreak > 0) && (
            <div className="mb-6">
              <StreakBanner totalXp={totalXp} currentStreak={currentStreak} />
            </div>
          )}

          {/* Tab Content */}
          {activeTab === "home" && (
            <HomeTab
              displayName={displayName}
              docs={docs}
              totalXp={totalXp}
              currentStreak={currentStreak}
              progressMap={progressSummary?.progressMap || {}}
            />
          )}
          {activeTab === "library" && (
            <LibraryTab
              docs={docs}
              groups={groups}
              sortedCategories={sortedCategories}
              totalDocs={totalDocs}
              totalSize={totalSize}
              categoryCount={categoryCount}
              progressMap={progressSummary?.progressMap || {}}
              quizMap={progressSummary?.quizMap || {}}
            />
          )}
          {activeTab === "review" && <ReviewTab />}
          {activeTab === "stats" && <ProgressTab />}
          {activeTab === "challenge" && <DailyChallengeTab />}
          {activeTab === "world" && <GameWorldTab islands={islands} docs={docs} />}
          {activeTab === "settings" && <SettingsPanel initial={kysData} />}
        </div>
      </main>
    </div>
  );
}
