"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  Upload,
  BookOpen,
  Search,
  LayoutGrid,
  List,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import DocumentCard from "./DocumentCard";
import {
  GLASS,
  glassStyle,
  glassHoverStyle,
  fadeInUp,
  staggerContainer,
  viewportOnce,
} from "@/lib/motion-variants";

interface DocRow {
  id: string;
  file_name: string;
  file_size: number;
  created_at: string;
  category?: string;
}

interface LibraryTabProps {
  docs: DocRow[];
  groups: Record<string, DocRow[]>;
  sortedCategories: string[];
  totalDocs: number;
  totalSize: number;
  categoryCount: number;
  progressMap: Record<string, number>;
  quizMap: Record<string, { count: number; avgScore: number }>;
}

type SortMode = "Recent" | "Name" | "Progress";
type ViewMode = "grid" | "list";

const SORT_OPTIONS: SortMode[] = ["Recent", "Name", "Progress"];

export default function LibraryTab({
  docs,
  groups,
  sortedCategories,
  totalDocs,
  totalSize,
  categoryCount,
  progressMap,
  quizMap,
}: LibraryTabProps) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("Recent");
  const [view, setView] = useState<ViewMode>("grid");
  const [searchFocused, setSearchFocused] = useState(false);

  /* ── Filtered + sorted data ── */
  const { filteredGroups, filteredCategories, matchCount } = useMemo(() => {
    const q = query.trim().toLowerCase();

    // Build filtered groups
    const fg: Record<string, DocRow[]> = {};
    for (const cat of sortedCategories) {
      const filtered = (groups[cat] || []).filter(
        (d) => !q || d.file_name.toLowerCase().includes(q)
      );
      if (filtered.length > 0) fg[cat] = filtered;
    }

    // Sort within each group
    const sorted: Record<string, DocRow[]> = {};
    for (const [cat, items] of Object.entries(fg)) {
      const copy = [...items];
      if (sort === "Name") {
        copy.sort((a, b) => a.file_name.localeCompare(b.file_name));
      } else if (sort === "Progress") {
        copy.sort((a, b) => (progressMap[b.id] || 0) - (progressMap[a.id] || 0));
      } else {
        copy.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
      sorted[cat] = copy;
    }

    const cats = sortedCategories.filter((c) => sorted[c]);
    const count = Object.values(sorted).reduce((s, arr) => s + arr.length, 0);
    return { filteredGroups: sorted, filteredCategories: cats, matchCount: count };
  }, [query, sort, groups, sortedCategories, progressMap]);

  return (
    <>
      {/* ── Search + Sort + View Toggle ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: "var(--a-text2)" }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search documents..."
            className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none transition-all"
            style={{
              background: "var(--a-bg-input)",
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: "var(--a-border)",
              color: "var(--a-text)",
              boxShadow: searchFocused ? "0 0 0 3px var(--a-glow)" : "none",
            }}
          />
        </div>

        {/* Sort pills */}
        <div className="flex items-center gap-1">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => setSort(opt)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                sort === opt
                  ? "bg-indigo-500 text-white shadow-sm"
                  : ""
              }`}
              style={
                sort === opt
                  ? undefined
                  : { ...glassStyle, color: "var(--a-text2)" }
              }
            >
              {opt}
            </button>
          ))}
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: "var(--a-bg-el)" }}>
          <button
            onClick={() => setView("grid")}
            className={`p-1.5 rounded-md transition-all cursor-pointer ${
              view === "grid" ? "shadow-sm" : ""
            }`}
            style={
              view === "grid"
                ? { background: "var(--a-bg-card)", color: "var(--a-text)" }
                : { color: "var(--a-text2)" }
            }
            title="Grid view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView("list")}
            className={`p-1.5 rounded-md transition-all cursor-pointer ${
              view === "list" ? "shadow-sm" : ""
            }`}
            style={
              view === "list"
                ? { background: "var(--a-bg-card)", color: "var(--a-text)" }
                : { color: "var(--a-text2)" }
            }
            title="List view"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-3 gap-4 mb-12">
        <div className={GLASS} style={glassStyle}>
          <div className="p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl" style={{ background: "var(--a-bg-el)" }}>
                <FileText className="w-4 h-4 text-indigo-500" />
              </div>
              <span className="text-xs font-medium uppercase tracking-wide" style={{ color: "var(--a-text2)" }}>
                Documents
              </span>
            </div>
            <p className="font-display text-2xl font-bold" style={{ color: "var(--a-text)" }}>{totalDocs}</p>
          </div>
        </div>
        <div className={GLASS} style={glassStyle}>
          <div className="p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl" style={{ background: "var(--a-bg-el)" }}>
                <BookOpen className="w-4 h-4 text-violet-500" />
              </div>
              <span className="text-xs font-medium uppercase tracking-wide" style={{ color: "var(--a-text2)" }}>
                Subjects
              </span>
            </div>
            <p className="font-display text-2xl font-bold" style={{ color: "var(--a-text)" }}>{categoryCount}</p>
          </div>
        </div>
        <div className={GLASS} style={glassStyle}>
          <div className="p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl" style={{ background: "var(--a-bg-el)" }}>
                <Upload className="w-4 h-4 text-cyan-500" />
              </div>
              <span className="text-xs font-medium uppercase tracking-wide" style={{ color: "var(--a-text2)" }}>
                Total Size
              </span>
            </div>
            <p className="font-display text-2xl font-bold" style={{ color: "var(--a-text)" }}>
              {totalSize > 1024 * 1024 * 1024
                ? `${(totalSize / (1024 * 1024 * 1024)).toFixed(1)} GB`
                : `${(totalSize / (1024 * 1024)).toFixed(1)} MB`}
            </p>
          </div>
        </div>
      </div>

      {/* ── Documents by Category ── */}
      {totalDocs > 0 ? (
        matchCount > 0 ? (
          <div className="space-y-10">
            <AnimatePresence mode="popLayout">
              {filteredCategories.map((category) => (
                <motion.section
                  key={category}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <h2 className="font-display font-semibold text-lg" style={{ color: "var(--a-text)" }}>
                      {category}
                    </h2>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full" style={{ color: "var(--a-text2)", background: "var(--a-bg-el)" }}>
                      {filteredGroups[category].length}
                    </span>
                  </div>
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewportOnce}
                    className={
                      view === "grid"
                        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                        : "flex flex-col gap-3"
                    }
                  >
                    {filteredGroups[category].map((doc) => (
                      <motion.div key={doc.id} variants={fadeInUp}>
                        <DocumentCard
                          doc={doc}
                          pagesCompleted={progressMap[doc.id] || 0}
                          quizInfo={quizMap[doc.id]}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.section>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          /* Search yielded no results */
          <div className={`${GLASS} border-dashed p-16 flex flex-col items-center text-center`} style={{ ...glassStyle, borderStyle: "dashed" }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: "var(--a-bg-el)" }}>
              <Search className="w-6 h-6" style={{ color: "var(--a-text2)" }} />
            </div>
            <p className="text-sm font-medium" style={{ color: "var(--a-text)" }}>No matches found</p>
            <p className="text-xs mt-1" style={{ color: "var(--a-text2)" }}>
              Try a different search term.
            </p>
          </div>
        )
      ) : (
        /* Empty library */
        <div className={`${GLASS} border-dashed p-16 flex flex-col items-center text-center`} style={{ ...glassStyle, borderStyle: "dashed" }}>
          <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: "var(--a-bg-el)" }}>
            <FileText className="w-6 h-6" style={{ color: "var(--a-text2)" }} />
          </div>
          <p className="text-sm font-medium" style={{ color: "var(--a-text)" }}>No documents yet</p>
          <p className="text-xs mt-1 mb-5" style={{ color: "var(--a-text2)" }}>
            Upload your first PDF to get started.
          </p>
          <Link href="/upload">
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer" style={{ background: "var(--a-text)", color: "var(--a-bg-card)" }}>
              <Upload className="w-4 h-4" />
              Upload PDF
            </button>
          </Link>
        </div>
      )}
    </>
  );
}
