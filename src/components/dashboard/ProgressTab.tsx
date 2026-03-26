"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import WeeklyChart from "./WeeklyChart";
import BadgeGrid from "./BadgeGrid";
import {
  GLASS, glassStyle, glassHoverStyle, fadeInUp, staggerContainer, viewportOnce,
} from "@/lib/motion-variants";

interface StatsData {
  totalPages: number;
  totalQuizzes: number;
  avgScore: number;
  perfectQuizzes: number;
  totalWrong: number;
  mastered: number;
  totalInteractions: number;
  scoreTrend: { score: number; date: string }[];
  weeklyActivity: { date: string; pages: number; quizzes: number; interactions: number; xp: number }[];
  heatmap: { date: string; xp: number }[];
  badges: { total_xp: number; badges: string[]; current_streak_days: number; longest_streak_days: number };
}

export default function ProgressTab() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats/overview")
      .then((r) => r.json())
      .then((data) => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--a-text2)" }} />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="rounded-2xl p-12 text-center" style={{ background: "var(--a-bg-card)", borderWidth: 1, borderStyle: "solid", borderColor: "var(--a-border)" }}>
        <p className="text-sm" style={{ color: "var(--a-text2)" }}>Failed to load stats.</p>
      </div>
    );
  }

  const masteryPercent = stats.totalWrong > 0
    ? Math.round((stats.mastered / stats.totalWrong) * 100)
    : 0;

  return (
    <motion.div
      className="space-y-6"
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      {/* Overview cards */}
      <motion.div className="grid grid-cols-2 sm:grid-cols-4 gap-4" variants={staggerContainer}>
        <StatCard label="Pages Completed" value={stats.totalPages} icon="&#128214;" />
        <StatCard label="Quizzes Taken" value={stats.totalQuizzes} icon="&#9997;&#65039;" />
        <StatCard label="Avg Score" value={`${stats.avgScore}%`} icon="&#128200;" />
        <StatCard label="Perfect Scores" value={stats.perfectQuizzes} icon="&#128175;" />
      </motion.div>

      {/* Weekly chart */}
      <WeeklyChart data={stats.weeklyActivity} />

      {/* Mastery + Score trend row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Mastery ring */}
        <motion.div className={`${GLASS} p-5`} style={glassStyle} variants={fadeInUp}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--a-text)" }}>Mastery</h3>
          <div className="flex items-center gap-6">
            <div className="relative w-20 h-20">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="var(--a-chart-grid)" strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="url(#grad)" strokeWidth="3"
                  strokeDasharray={`${masteryPercent}, 100`}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="grad"><stop offset="0%" stopColor="#818CF8" /><stop offset="100%" stopColor="#A78BFA" /></linearGradient>
                </defs>
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold" style={{ color: "var(--a-text)" }}>
                {masteryPercent}%
              </span>
            </div>
            <div className="text-sm space-y-1" style={{ color: "var(--a-text2)" }}>
              <p>{stats.mastered} of {stats.totalWrong} wrong answers mastered</p>
              <p>{stats.totalInteractions} interactions completed</p>
            </div>
          </div>
        </motion.div>

        {/* Score trend */}
        <motion.div className={`${GLASS} p-5`} style={glassStyle} variants={fadeInUp}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--a-text)" }}>Score Trend</h3>
          {stats.scoreTrend.length > 1 ? (
            <ResponsiveContainer width="100%" height={100}>
              <LineChart data={stats.scoreTrend.map((s) => ({ date: s.date.slice(5), score: s.score }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--a-chart-grid)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--a-chart-axis)" }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} hide />
                <Tooltip
                  contentStyle={{ background: "var(--a-tooltip-bg)", border: "none", borderRadius: "10px", fontSize: "12px", color: "var(--a-tooltip-text)", padding: "8px 12px" }}
                  labelStyle={{ color: "var(--a-tooltip-label)", fontSize: "11px" }}
                  formatter={(value) => [`${value}%`, "Score"]}
                />
                <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={2} dot={{ r: 3, fill: "#10B981" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : stats.scoreTrend.length === 1 ? (
            <p className="text-2xl font-bold" style={{ color: "var(--a-text)" }}>{stats.scoreTrend[0].score}%</p>
          ) : (
            <p className="text-xs" style={{ color: "var(--a-text2)" }}>Complete quizzes to see your trend.</p>
          )}
        </motion.div>
      </div>

      {/* Heatmap */}
      <motion.div className={`${GLASS} p-5`} style={glassStyle} variants={fadeInUp}>
        <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--a-text)" }}>Activity Heatmap</h3>
        <div className="flex flex-wrap gap-1">
          {generateHeatmapDays(stats.heatmap).map((day, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: getHeatColor(day.xp) }}
              title={day.date ? `${day.date}: ${day.xp} XP` : "No activity"}
            />
          ))}
        </div>
        <div className="flex items-center gap-1 mt-2">
          <span className="text-[10px]" style={{ color: "var(--a-text2)" }}>Less</span>
          {[0, 10, 25, 50, 100].map((v) => (
            <div key={v} className="w-3 h-3 rounded-sm" style={{ backgroundColor: getHeatColor(v) }} />
          ))}
          <span className="text-[10px]" style={{ color: "var(--a-text2)" }}>More</span>
        </div>
      </motion.div>

      {/* Badges */}
      <BadgeGrid earnedBadgeIds={Array.isArray(stats.badges.badges) ? stats.badges.badges : []} />
    </motion.div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <motion.div className={`${GLASS} p-4`} style={glassStyle} variants={fadeInUp} whileHover={{ y: -3, transition: { duration: 0.25 } }}>
      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style={{ background: "var(--a-bg-el)" }}>
        <span>{icon}</span>
      </div>
      <p className="font-display text-xl font-bold mt-2" style={{ color: "var(--a-text)" }}>{value}</p>
      <p className="text-xs mt-0.5" style={{ color: "var(--a-text2)" }}>{label}</p>
    </motion.div>
  );
}

function generateHeatmapDays(data: { date: string; xp: number }[]): { date: string; xp: number }[] {
  const map = new Map(data.map((d) => [d.date, d.xp]));
  const days: { date: string; xp: number }[] = [];
  const today = new Date();
  for (let i = 89; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    days.push({ date: key, xp: map.get(key) || 0 });
  }
  return days;
}

function getHeatColor(xp: number): string {
  if (xp === 0) return "var(--a-heatmap-0)";
  if (xp < 15) return "var(--a-heatmap-1)";
  if (xp < 30) return "var(--a-heatmap-2)";
  if (xp < 60) return "var(--a-heatmap-3)";
  return "var(--a-heatmap-4)";
}
