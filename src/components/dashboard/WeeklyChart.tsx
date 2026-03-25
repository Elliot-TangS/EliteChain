"use client";

import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { GLASS, glassStyle } from "@/lib/motion-variants";

interface DayData {
  date: string;
  pages: number;
  quizzes: number;
  interactions: number;
  xp: number;
}

interface WeeklyChartProps {
  data: DayData[];
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeeklyChart({ data }: WeeklyChartProps) {
  // Pad to 7 days if needed
  const padded = [...data];
  while (padded.length < 7) {
    padded.unshift({ date: "", pages: 0, quizzes: 0, interactions: 0, xp: 0 });
  }

  const chartData = padded.slice(-7).map((day, i) => ({
    name: DAY_LABELS[i],
    xp: day.xp,
    pages: day.pages,
    quizzes: day.quizzes,
  }));

  return (
    <div className={`${GLASS} p-5`} style={glassStyle}>
      <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--a-text)" }}>This Week</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={chartData} barCategoryGap="20%">
          <CartesianGrid strokeDasharray="3 3" stroke="var(--a-chart-grid)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: "var(--a-chart-axis)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              background: "var(--a-tooltip-bg)",
              border: "none",
              borderRadius: "10px",
              fontSize: "12px",
              color: "var(--a-tooltip-text)",
              padding: "8px 12px",
            }}
            itemStyle={{ color: "var(--a-tooltip-text)" }}
            labelStyle={{ color: "var(--a-chart-axis)", fontSize: "11px", marginBottom: "4px" }}
            cursor={{ fill: "rgba(99,102,241,0.04)" }}
          />
          <Bar dataKey="xp" name="XP" fill="url(#barGrad)" radius={[6, 6, 0, 0]} maxBarSize={32} />
          <defs>
            <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
