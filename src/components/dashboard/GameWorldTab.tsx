"use client";

import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Globe, ArrowLeft, Loader2, Sparkles,
  Landmark, Building2, Castle, TreePine, FlaskConical, Waves, Star,
} from "lucide-react";
import { fadeInUp, staggerContainer, GLASS, glassStyle } from "@/lib/motion-variants";
import IslandCard from "./IslandCard";
import IslandMap from "./IslandMap";
import type { IslandSummary } from "./IslandCard";
import type { IslandTheme, Region, IslandPath } from "@/types/game-world";

interface DocRow {
  id: string;
  file_name: string;
  file_size: number;
  created_at: string;
  category?: string;
}

interface IslandFull {
  id: string;
  name: string;
  description: string;
  theme: IslandTheme;
  difficulty_rating: number;
  regions: Region[];
  paths: IslandPath[];
}

interface RegionProgress {
  region_id: string;
  status: string;
  encounters_completed: string[];
  boss_defeated: boolean;
  mastery: number;
}

interface GameWorldTabProps {
  islands: IslandSummary[];
  docs: DocRow[];
}

const THEME_ICONS: Record<IslandTheme, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  ruins: Landmark, town: Building2, castle: Castle,
  forest: TreePine, laboratory: FlaskConical, ocean: Waves,
};
export default function GameWorldTab({ islands: initialIslands, docs }: GameWorldTabProps) {
  const [islands, setIslands] = useState(initialIslands);
  const [selectedIslandId, setSelectedIslandId] = useState<string | null>(null);
  const [islandFull, setIslandFull] = useState<IslandFull | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, RegionProgress>>({});
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState<string | null>(null);

  // PDFs without islands
  const islandPdfIds = new Set(islands.map((i) => i.pdf_id));
  const unlinkedDocs = docs.filter((d) => !islandPdfIds.has(d.id));

  // Select island → fetch full data + progress
  const selectIsland = useCallback(async (islandId: string) => {
    setSelectedIslandId(islandId);
    setLoading(true);
    try {
      const [islandRes, progressRes] = await Promise.all([
        fetch(`/api/game-world/island/${islandId}`),
        fetch(`/api/game-world/progress/${islandId}`),
      ]);
      if (islandRes.ok) {
        const { island } = await islandRes.json();
        setIslandFull(island);
      }
      if (progressRes.ok) {
        const { progress } = await progressRes.json();
        const map: Record<string, RegionProgress> = {};
        (progress?.regionProgress || []).forEach((rp: RegionProgress) => { map[rp.region_id] = rp; });
        setProgressMap(map);
      }
    } catch { /* silent */ }
    setLoading(false);
  }, []);

  // Generate world for a PDF
  const generateWorld = useCallback(async (pdfId: string) => {
    setGenerating(pdfId);
    try {
      const res = await fetch("/api/game-world/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfId }),
      });
      if (res.ok) {
        const { island } = await res.json();
        if (island) {
          const summary: IslandSummary = {
            id: island.id, pdf_id: pdfId, name: island.name,
            description: island.description, theme: island.backgroundTheme || "ruins",
            difficulty_rating: island.difficultyRating || 3,
            total_concepts: island.totalConcepts || 0,
            status: "completed", regions: island.regions || [],
            created_at: new Date().toISOString(),
          };
          setIslands((prev) => [summary, ...prev]);
        }
      }
    } catch { /* silent */ }
    setGenerating(null);
  }, []);

  // ── Map View ──
  if (selectedIslandId && islandFull) {
    const ThemeIcon = THEME_ICONS[islandFull.theme] || Landmark;
    return (
      <div>
        <button
          onClick={() => { setSelectedIslandId(null); setIslandFull(null); }}
          className="flex items-center gap-2 text-sm font-sans mb-5 transition-colors"
          style={{ color: "var(--a-text2)" }}
        >
          <ArrowLeft className="w-4 h-4" /> Back to islands
        </button>
        {/* Island header */}
        <div className="flex items-center gap-3 mb-6">
          <ThemeIcon className="w-6 h-6" style={{ color: "#6366F1" }} />
          <div>
            <h2 className="text-lg font-display font-semibold" style={{ color: "var(--a-text)" }}>
              {islandFull.name}
            </h2>
            <p className="text-xs" style={{ color: "var(--a-text2)" }}>{islandFull.description}</p>
          </div>
          <div className="flex items-center gap-0.5 ml-auto">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5" style={{
                color: i < islandFull.difficulty_rating ? "#6366F1" : "var(--a-border)",
                fill: i < islandFull.difficulty_rating ? "#6366F1" : "none",
              }} />
            ))}
          </div>
        </div>
        {/* Map */}
        <div className={`${GLASS} p-4 overflow-hidden`} style={glassStyle}>
          <IslandMap regions={islandFull.regions} paths={islandFull.paths} progressMap={progressMap} />
        </div>
      </div>
    );
  }

  // ── Loading map ──
  if (selectedIslandId && loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--a-text2)" }} />
      </div>
    );
  }

  // ── List View ──
  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible">
      <motion.div variants={fadeInUp} className="mb-8">
        <h1 className="text-2xl font-display font-bold" style={{ color: "var(--a-text)" }}>
          Game World
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--a-text2)" }}>
          Explore your knowledge islands
        </p>
      </motion.div>

      {/* Islands grid */}
      {islands.length > 0 ? (
        <motion.div variants={staggerContainer} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {islands.map((island) => (
            <IslandCard key={island.id} island={island} onClick={() => selectIsland(island.id)} />
          ))}
        </motion.div>
      ) : (
        <motion.div
          variants={fadeInUp}
          className={`${GLASS} p-10 text-center mb-8`}
          style={glassStyle}
        >
          <Globe className="w-10 h-10 mx-auto mb-3" style={{ color: "var(--a-text3)" }} />
          <p className="text-sm font-sans" style={{ color: "var(--a-text2)" }}>
            No worlds yet. Generate one from your uploaded PDFs below.
          </p>
        </motion.div>
      )}

      {/* Unlinked PDFs */}
      {unlinkedDocs.length > 0 && (
        <motion.div variants={fadeInUp}>
          <h2 className="text-sm font-display font-semibold mb-3" style={{ color: "var(--a-text)" }}>
            Generate New World
          </h2>
          <div className="space-y-2">
            {unlinkedDocs.map((doc) => (
              <div
                key={doc.id}
                className={`${GLASS} flex items-center gap-3 px-4 py-3`}
                style={glassStyle}
              >
                <span className="text-sm truncate flex-1" style={{ color: "var(--a-text2)" }}>
                  {doc.file_name}
                </span>
                <button
                  onClick={() => generateWorld(doc.id)}
                  disabled={generating === doc.id}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-sans font-medium text-white bg-indigo-500 hover:bg-indigo-600 transition-colors disabled:opacity-50"
                >
                  {generating === doc.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  {generating === doc.id ? "Generating..." : "Generate"}
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
