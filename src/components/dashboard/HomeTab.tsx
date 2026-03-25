"use client";

import { motion } from "framer-motion";
import { Flame, Sparkles, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";
import { getLevel } from "@/lib/xp";
import { GLASS, glassStyle, fadeInUp, staggerContainer } from "@/lib/motion-variants";

interface DocRow {
  id: string;
  file_name: string;
  file_size: number;
  created_at: string;
  category?: string;
}

interface HomeTabProps {
  displayName: string;
  docs: DocRow[];
  totalXp: number;
  currentStreak: number;
  progressMap: Record<string, number>;
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function estimatePages(size: number): number {
  return Math.max(1, Math.round(size / 3000));
}

export default function HomeTab({
  displayName,
  docs,
  totalXp,
  currentStreak,
  progressMap,
}: HomeTabProps) {
  const level = getLevel(totalXp);

  const sorted = [...docs].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  const continueDoc =
    sorted.find((d) => {
      const p = progressMap[d.id] ?? 0;
      return p > 0 && p < estimatePages(d.file_size);
    }) ?? sorted[0] ?? null;

  const recentDocs = sorted.slice(0, 4);

  return (
    <motion.div className="space-y-8" variants={staggerContainer} initial="hidden" animate="visible">
      {/* Greeting */}
      <motion.h1
        variants={fadeInUp}
        className="font-display text-3xl sm:text-4xl font-semibold tracking-tight"
        style={{ color: "var(--a-text)" }}
      >
        {greeting()}, {displayName}
      </motion.h1>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div variants={fadeInUp} className={`${GLASS} p-5 flex items-center gap-3`} style={glassStyle}>
          <Flame className="w-5 h-5 text-orange-500" />
          <span className="font-medium text-sm" style={{ color: "var(--a-text)" }}>
            {currentStreak > 0 ? `${currentStreak}-day streak` : "Start a streak!"}
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} className={`${GLASS} p-5 flex items-center gap-3`} style={glassStyle}>
          <Sparkles className="w-5 h-5 text-indigo-500" />
          <span className="font-medium text-sm" style={{ color: "var(--a-text)" }}>
            {totalXp.toLocaleString()} XP
          </span>
          <span className="text-xs" style={{ color: "var(--a-text2)" }}>{level.title}</span>
        </motion.div>

        <motion.div variants={fadeInUp} className={`${GLASS} p-5 flex items-center gap-3`} style={glassStyle}>
          <FileText className="w-5 h-5 text-blue-500" />
          <span className="font-medium text-sm" style={{ color: "var(--a-text)" }}>
            {docs.length} Document{docs.length !== 1 && "s"}
          </span>
        </motion.div>
      </div>

      {/* Continue Learning */}
      <motion.div variants={fadeInUp}>
        <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--a-text)" }}>
          Continue Learning
        </h2>

        {continueDoc ? (
          <Link href={`/learn/${continueDoc.id}`}>
            <div
              className={`${GLASS} p-5 flex flex-col sm:flex-row sm:items-center gap-4`}
              style={{ ...glassStyle, borderLeftWidth: 3, borderLeftColor: "#6366F1" }}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate" style={{ color: "var(--a-text)" }}>
                  {continueDoc.file_name}
                </p>
                {continueDoc.category && (
                  <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full text-indigo-600" style={{ background: "var(--a-bg-el)" }}>
                    {continueDoc.category}
                  </span>
                )}
                {(() => {
                  const done = progressMap[continueDoc.id] ?? 0;
                  const total = estimatePages(continueDoc.file_size);
                  const pct = Math.min(100, Math.round((done / total) * 100));
                  return (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs mb-1" style={{ color: "var(--a-text2)" }}>
                        <span>{done} / {total} pages</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full" style={{ background: "var(--a-progress-track)" }}>
                        <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })()}
              </div>
              <span className="flex items-center gap-1 text-sm font-medium text-indigo-500 shrink-0">
                Continue <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        ) : (
          <div className={`${GLASS} p-8 text-center`} style={{ ...glassStyle, color: "var(--a-text2)" }}>
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p>No documents yet. Upload one to get started.</p>
          </div>
        )}
      </motion.div>

      {/* Recent Documents */}
      {recentDocs.length > 0 && (
        <motion.div variants={fadeInUp}>
          <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--a-text)" }}>
            Recent Documents
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentDocs.map((doc, i) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05, duration: 0.35 }}
              >
                <Link href={`/learn/${doc.id}`}>
                  <div className={`${GLASS} p-4`} style={glassStyle}>
                    <p className="text-sm font-medium truncate" style={{ color: "var(--a-text)" }}>
                      {doc.file_name}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      {doc.category && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full text-indigo-600" style={{ background: "var(--a-bg-el)" }}>
                          {doc.category}
                        </span>
                      )}
                      <span className="text-xs" style={{ color: "var(--a-text2)" }}>
                        {timeAgo(doc.created_at)}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
