"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Loader2, Droplets } from "lucide-react";
import {
  GLASS, glassStyle, fadeInUp, staggerContainer, viewportOnce,
} from "@/lib/motion-variants";

interface PlantData {
  conceptId: string;
  title: string;
  mastery: number;
  status: "locked" | "available" | "in_progress" | "mastered";
  decayStatus: "green" | "yellow" | "red";
  lastReviewed: string | null;
}

export default function KnowledgeGarden() {
  const [plants, setPlants] = useState<PlantData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/gamification/state")
      .then((r) => r.json())
      .then(async (state) => {
        // Fetch concept mastery data from all user PDFs
        const res = await fetch("/api/stats/overview");
        const stats = await res.json();
        // Build plant data from gamification state
        if (state.conceptMasteries) {
          const p: PlantData[] = state.conceptMasteries.map((c: Record<string, unknown>) => ({
            conceptId: c.concept_id as string,
            title: (c.concept_text as string) || "Concept",
            mastery: (c.mastery_score as number) || 0,
            status: (c.status as string) || "locked",
            decayStatus: getMasteryColor(c.mastery_score as number),
            lastReviewed: c.last_reviewed_at as string | null,
          }));
          setPlants(p);
        }
        setLoading(false);
        void stats; // consumed
      })
      .catch(() => setLoading(false));
  }, []);

  const { mastered, growing, wilting, seeds } = useMemo(() => ({
    mastered: plants.filter((p) => p.status === "mastered"),
    growing: plants.filter((p) => p.status === "in_progress"),
    wilting: plants.filter((p) => p.decayStatus === "red" || p.decayStatus === "yellow"),
    seeds: plants.filter((p) => p.status === "available"),
  }), [plants]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--a-text2)" }} />
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-4"
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      {/* Garden header */}
      <motion.div className={`${GLASS} p-5`} style={glassStyle} variants={fadeInUp}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: "var(--a-text)" }}>Knowledge Garden</h3>
          <span className="text-xs" style={{ color: "var(--a-text2)" }}>
            {plants.length} concepts planted
          </span>
        </div>
        <div className="grid grid-cols-4 gap-3 text-center">
          <GardenStat emoji="🌳" label="Mastered" count={mastered.length} color="#10B981" />
          <GardenStat emoji="🌱" label="Growing" count={growing.length} color="#F59E0B" />
          <GardenStat emoji="🥀" label="Wilting" count={wilting.length} color="#EF4444" />
          <GardenStat emoji="🫘" label="Seeds" count={seeds.length} color="var(--a-text3)" />
        </div>
      </motion.div>

      {/* Wilting alert */}
      {wilting.length > 0 && (
        <motion.div
          className={`${GLASS} p-4 flex items-center gap-3`}
          style={{ ...glassStyle, borderColor: "#F59E0B" }}
          variants={fadeInUp}
        >
          <Droplets className="w-5 h-5 shrink-0" style={{ color: "#F59E0B" }} />
          <div className="flex-1">
            <p className="text-sm font-semibold" style={{ color: "var(--a-text)" }}>
              {wilting.length} concept{wilting.length > 1 ? "s" : ""} need{wilting.length === 1 ? "s" : ""} watering!
            </p>
            <p className="text-xs" style={{ color: "var(--a-text2)" }}>Review them before they fade.</p>
          </div>
        </motion.div>
      )}

      {/* Garden grid */}
      <motion.div
        className={`${GLASS} p-5`}
        style={glassStyle}
        variants={fadeInUp}
      >
        {plants.length === 0 ? (
          <p className="text-center text-sm py-8" style={{ color: "var(--a-text2)" }}>
            Start learning to plant your first seeds!
          </p>
        ) : (
          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
            {plants.map((plant) => (
              <motion.div
                key={plant.conceptId}
                className="aspect-square rounded-xl flex items-center justify-center text-lg cursor-default relative group"
                style={{ background: "var(--a-bg-el)" }}
                whileHover={{ scale: 1.1 }}
                title={`${plant.title} (${plant.mastery}%)`}
              >
                {getPlantEmoji(plant)}
                {/* Tooltip on hover */}
                <div
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded-lg text-[10px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"
                  style={{ background: "var(--a-tooltip-bg)", color: "var(--a-tooltip-text)" }}
                >
                  {plant.title} · {plant.mastery}%
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function GardenStat({ emoji, label, count, color }: { emoji: string; label: string; count: number; color: string }) {
  return (
    <div>
      <span className="text-xl">{emoji}</span>
      <p className="text-lg font-bold mt-1" style={{ color }}>{count}</p>
      <p className="text-[10px]" style={{ color: "var(--a-text3)" }}>{label}</p>
    </div>
  );
}

function getPlantEmoji(plant: PlantData): string {
  if (plant.status === "locked") return "🫘";
  if (plant.status === "mastered") {
    if (plant.decayStatus === "red") return "🥀";
    if (plant.decayStatus === "yellow") return "🍂";
    return "🌳";
  }
  if (plant.status === "in_progress") {
    if (plant.mastery >= 60) return "🌿";
    if (plant.mastery >= 30) return "🌱";
    return "☘️";
  }
  // available
  return "🌰";
}

function getMasteryColor(mastery: number): "green" | "yellow" | "red" {
  if (mastery >= 80) return "green";
  if (mastery >= 50) return "yellow";
  return "red";
}
