"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, CheckCircle2, Circle, ChevronRight, Loader2 } from "lucide-react";
import {
  GLASS, glassStyle, fadeInUp, staggerContainer, viewportOnce,
} from "@/lib/motion-variants";

interface TopicNode {
  id: string;
  title: string;
  status: "locked" | "available" | "in_progress" | "mastered";
  masteryScore: number;
  conceptCount: number;
  masteredConcepts: number;
}

interface SkillTreeProps {
  pdfId: string;
  onTopicSelect?: (topicId: string) => void;
}

export default function SkillTree({ pdfId, onTopicSelect }: SkillTreeProps) {
  const [topics, setTopics] = useState<TopicNode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/content-graph/${pdfId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.topics) {
          const nodes: TopicNode[] = data.topics.map((t: Record<string, unknown>) => ({
            id: t.id as string,
            title: t.title as string,
            status: (t.status as string) || "locked",
            masteryScore: (t.mastery_score as number) || (t.masteryScore as number) || 0,
            conceptCount: Array.isArray(t.concepts) ? t.concepts.length : 0,
            masteredConcepts: 0,
          }));
          setTopics(nodes);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [pdfId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--a-text2)" }} />
      </div>
    );
  }

  if (topics.length === 0) {
    return (
      <div className={`${GLASS} p-12 text-center`} style={glassStyle}>
        <p className="text-sm" style={{ color: "var(--a-text2)" }}>No skill tree available yet. Start learning to build your tree.</p>
      </div>
    );
  }

  const mastered = topics.filter((t) => t.status === "mastered").length;
  const totalPct = topics.length > 0 ? Math.round((mastered / topics.length) * 100) : 0;

  return (
    <motion.div
      className="space-y-4"
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      {/* Header */}
      <motion.div className={`${GLASS} p-5`} style={glassStyle} variants={fadeInUp}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: "var(--a-text)" }}>Skill Tree</h3>
          <span className="text-xs font-bold px-2 py-1 rounded-lg" style={{ background: "var(--a-bg-el)", color: "var(--a-text2)" }}>
            {mastered}/{topics.length} mastered
          </span>
        </div>
        {/* Overall progress bar */}
        <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "var(--a-bg-el)" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #6366F1, #A78BFA)", width: `${totalPct}%` }}
            initial={{ width: 0 }}
            animate={{ width: `${totalPct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </motion.div>

      {/* Topic nodes */}
      {topics.map((topic, i) => {
        const isLast = i === topics.length - 1;
        const statusConfig = getStatusConfig(topic.status);

        return (
          <motion.div key={topic.id} variants={fadeInUp}>
            <div className="flex items-stretch gap-3">
              {/* Vertical connector */}
              <div className="flex flex-col items-center w-8 shrink-0">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: statusConfig.bg, border: `2px solid ${statusConfig.border}` }}
                >
                  {statusConfig.icon}
                </div>
                {!isLast && (
                  <div className="w-0.5 flex-1 min-h-[16px]" style={{ background: "var(--a-border)" }} />
                )}
              </div>

              {/* Topic card */}
              <button
                onClick={() => topic.status !== "locked" && onTopicSelect?.(topic.id)}
                disabled={topic.status === "locked"}
                className={`${GLASS} flex-1 p-4 text-left transition-all ${
                  topic.status === "locked" ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                }`}
                style={{
                  ...glassStyle,
                  ...(topic.status === "mastered" ? { borderColor: "#6366F1", boxShadow: "0 0 12px rgba(99,102,241,0.15)" } : {}),
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold" style={{ color: "var(--a-text)" }}>{topic.title}</span>
                  {topic.status !== "locked" && (
                    <ChevronRight className="w-4 h-4" style={{ color: "var(--a-text3)" }} />
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs" style={{ color: statusConfig.labelColor }}>{statusConfig.label}</span>
                  {topic.status !== "locked" && (
                    <>
                      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--a-bg-el)" }}>
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ background: statusConfig.barColor, width: `${topic.masteryScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold" style={{ color: "var(--a-text2)" }}>{topic.masteryScore}%</span>
                    </>
                  )}
                </div>
              </button>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

function getStatusConfig(status: string) {
  switch (status) {
    case "mastered":
      return {
        icon: <CheckCircle2 className="w-4 h-4" style={{ color: "#6366F1" }} />,
        bg: "rgba(99,102,241,0.15)",
        border: "#6366F1",
        label: "Mastered",
        labelColor: "#6366F1",
        barColor: "#6366F1",
      };
    case "in_progress":
      return {
        icon: <Circle className="w-4 h-4" style={{ color: "#F59E0B" }} />,
        bg: "rgba(245,158,11,0.15)",
        border: "#F59E0B",
        label: "In Progress",
        labelColor: "#F59E0B",
        barColor: "#F59E0B",
      };
    case "available":
      return {
        icon: <Circle className="w-4 h-4" style={{ color: "#10B981" }} />,
        bg: "rgba(16,185,129,0.15)",
        border: "#10B981",
        label: "Available",
        labelColor: "#10B981",
        barColor: "#10B981",
      };
    default:
      return {
        icon: <Lock className="w-3.5 h-3.5" style={{ color: "var(--a-text3)" }} />,
        bg: "var(--a-bg-el)",
        border: "var(--a-border)",
        label: "Locked",
        labelColor: "var(--a-text3)",
        barColor: "var(--a-border)",
      };
  }
}
