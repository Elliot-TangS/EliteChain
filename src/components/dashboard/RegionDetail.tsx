"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, MessageCircle, Swords, ScrollText, Landmark, Package,
  Shield, CheckCircle2,
} from "lucide-react";
import { GLASS, glassStyle } from "@/lib/motion-variants";
import type { Region, EncounterPoint } from "@/types/game-world";

interface RegionProgress {
  status: string;
  encounters_completed: string[];
  boss_defeated: boolean;
  mastery: number;
}

interface RegionDetailProps {
  region: Region;
  progress?: RegionProgress;
  onClose: () => void;
}

const ENCOUNTER_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  npc: MessageCircle, monster: Swords, scroll: ScrollText,
  ruin: Landmark, chest: Package,
};

export default function RegionDetail({ region, progress, onClose }: RegionDetailProps) {
  const mastery = progress?.mastery ?? region.mastery ?? 0;
  const completedSet = new Set(progress?.encounters_completed || []);
  const bossDefeated = progress?.boss_defeated ?? region.bossDefeated ?? false;

  const grouped = region.encounterPoints.reduce<Record<string, EncounterPoint[]>>((acc, ep) => {
    (acc[ep.type] = acc[ep.type] || []).push(ep);
    return acc;
  }, {});

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={`${GLASS} fixed md:absolute right-0 top-0 bottom-0 w-full md:w-80 z-30 overflow-y-auto p-5`}
        style={{ ...glassStyle, background: "var(--a-bg)" }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-base font-display font-semibold" style={{ color: "var(--a-text)" }}>
              {region.name}
            </h3>
            <p className="text-xs mt-1" style={{ color: "var(--a-text2)" }}>
              {region.description}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: "var(--a-text3)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mastery bar */}
        <div className="mb-5">
          <div className="flex items-center justify-between text-xs font-sans mb-1.5">
            <span style={{ color: "var(--a-text2)" }}>Mastery</span>
            <span style={{ color: "var(--a-text)" }}>{Math.round(mastery)}%</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--a-progress-track)" }}>
            <motion.div
              className="h-full rounded-full bg-indigo-500"
              initial={{ width: 0 }}
              animate={{ width: `${mastery}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Encounters */}
        <div className="space-y-3 mb-5">
          <h4 className="text-xs font-sans font-medium uppercase tracking-wider" style={{ color: "var(--a-text3)" }}>
            Encounters
          </h4>
          {Object.entries(grouped).map(([type, encounters]) => {
            const Icon = ENCOUNTER_ICONS[type] || Package;
            const completed = encounters.filter((e) => completedSet.has(e.id)).length;
            return (
              <div key={type} className="flex items-center gap-3 text-sm" style={{ color: "var(--a-text2)" }}>
                <Icon className="w-4 h-4 shrink-0" />
                <span className="capitalize">{type}s</span>
                <span className="ml-auto text-xs font-mono" style={{ color: completed === encounters.length ? "#22C55E" : "var(--a-text3)" }}>
                  {completed}/{encounters.length}
                </span>
              </div>
            );
          })}
        </div>

        {/* Boss */}
        {region.boss && (
          <div className="p-3 rounded-xl mb-4" style={{ background: "var(--a-bg-card)", border: "1px solid var(--a-border)" }}>
            <div className="flex items-center gap-2 text-sm">
              <Shield className="w-4 h-4 text-red-500" />
              <span className="font-display font-medium" style={{ color: "var(--a-text)" }}>
                {region.boss.name}
              </span>
              {bossDefeated && <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />}
            </div>
            <p className="text-xs mt-1" style={{ color: "var(--a-text3)" }}>
              Lv.{region.boss.level} · {region.boss.phases?.length || 3} phases
            </p>
          </div>
        )}

        {/* Source pages */}
        {region.sourcePageRange && (
          <p className="text-xs font-sans" style={{ color: "var(--a-text3)" }}>
            Source: pages {region.sourcePageRange}
          </p>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
