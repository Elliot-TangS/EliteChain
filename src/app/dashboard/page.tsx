import type { Metadata } from "next";
import React from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { auth, currentUser } from "@clerk/nextjs/server";
import DashboardShell from "@/components/dashboard/DashboardShell";
import type { ProgressSummary } from "@/components/dashboard/DashboardShell";
import { reconstructCategories } from "@/lib/interests";
import { AppThemeProvider } from "@/lib/app-theme";
import { createPageMetadata } from "@/lib/seo";

// Force dynamic rendering — no caching, always fetch fresh data
export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "Dashboard",
  description: "Private dashboard for tracking learning progress, uploaded PDFs, and game world progress in EliteChain.",
  path: "/dashboard",
  index: false,
});

/* ── Auto-categorize by filename keywords ── */
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Economics: ["economics", "economic", "macro", "micro", "finance", "fiscal", "monetary"],
  Biology: ["biology", "cell", "genetics", "organism", "anatomy", "physiology", "immune"],
  History: ["history", "ancient", "medieval", "revolution", "civilization", "war"],
  Chemistry: ["chemistry", "chemical", "atom", "molecule", "reaction", "organic"],
  Physics: ["physics", "quantum", "mechanics", "thermodynamics", "relativity"],
  Mathematics: ["math", "calculus", "algebra", "geometry", "statistics", "probability"],
  "Computer Science": ["computer", "algorithm", "data structure", "programming", "software"],
  Psychology: ["psychology", "cognitive", "behavioral", "mental", "therapy"],
  Philosophy: ["philosophy", "ethics", "logic", "metaphysics", "epistemology"],
  Literature: ["literature", "novel", "poetry", "essay", "fiction", "narrative"],
  Astronomy: ["astronomy", "planet", "star", "galaxy", "cosmos", "space"],
  Sociology: ["sociology", "social", "society", "culture", "demographic"],
};

function categorize(fileName: string): string {
  const lower = fileName.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return category;
    }
  }
  return "Other";
}

interface DocRow {
  id: string;
  file_name: string;
  file_size: number;
  created_at: string;
}

export default async function DashboardPage() {
  const { userId } = await auth();
  const user = await currentUser();
  const supabase = createAdminClient();

  let docs: DocRow[] = [];
  let kysData = {
    education_level: "",
    learning_goal: "",
    preferred_modes: [] as string[],
    interests: [] as string[],
    interest_categories: {} as Record<string, string[]>,
  };
  let progressSummary: ProgressSummary | null = null;
  let islands: { id: string; pdf_id: string; name: string; description: string; theme: string; difficulty_rating: number; total_concepts: number; status: string; regions: unknown[]; created_at: string }[] = [];

  if (userId) {
    // Fetch core data (docs + KYS) — these tables always exist
    const [docsRes, kysRes] = await Promise.all([
      supabase
        .from("pdf_uploads")
        .select("id, file_name, file_size, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("kys_profiles")
        .select("education_level, learning_goal, preferred_modes, interests, interest_categories")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    docs = (docsRes.data || []) as DocRow[];

    if (kysRes.data) {
      const k = kysRes.data;
      const flatInterests = Array.isArray(k.interests) ? k.interests : [];
      const rawCategories = (k.interest_categories as Record<string, string[]>) ?? {};
      const hasCategories = Object.keys(rawCategories).length > 0;

      kysData = {
        education_level: k.education_level ?? "",
        learning_goal: k.learning_goal ?? "",
        preferred_modes: Array.isArray(k.preferred_modes) ? k.preferred_modes : [],
        interests: flatInterests,
        interest_categories: hasCategories ? rawCategories : reconstructCategories(flatInterests),
      };
    }
    console.log("[Dashboard] userId:", userId, "kysRes.data:", kysRes.data, "kysRes.error:", kysRes.error);

    // Fetch learning data from new tables (graceful fallback if tables don't exist yet)
    try {
      const [progressRes, quizRes, badgesRes, streakRes] = await Promise.all([
        supabase.from("user_progress").select("pdf_id, page_id").eq("user_id", userId),
        supabase.from("quiz_attempts").select("pdf_id, score_percentage").eq("user_id", userId),
        supabase.from("user_badges").select("*").eq("user_id", userId).maybeSingle(),
        supabase.from("learning_streaks").select("activity_date, xp_earned").eq("user_id", userId).order("activity_date", { ascending: false }).limit(30),
      ]);

      // Build progress map
      const progressMap: Record<string, number> = {};
      for (const row of progressRes.data || []) {
        progressMap[row.pdf_id] = (progressMap[row.pdf_id] || 0) + 1;
      }

      // Build quiz map
      const quizMap: Record<string, { count: number; avgScore: number }> = {};
      for (const row of quizRes.data || []) {
        if (!quizMap[row.pdf_id]) quizMap[row.pdf_id] = { count: 0, avgScore: 0 };
        quizMap[row.pdf_id].count++;
        quizMap[row.pdf_id].avgScore += Number(row.score_percentage);
      }
      for (const key of Object.keys(quizMap)) {
        quizMap[key].avgScore = Math.round(quizMap[key].avgScore / quizMap[key].count);
      }

      // Calculate current streak
      let currentStreak = 0;
      const streakData = streakRes.data || [];
      if (streakData.length) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        for (let i = 0; i < streakData.length; i++) {
          const d = new Date(streakData[i].activity_date);
          d.setHours(0, 0, 0, 0);
          const expected = new Date(today);
          expected.setDate(expected.getDate() - i);
          if (d.getTime() === expected.getTime()) {
            currentStreak++;
          } else {
            break;
          }
        }
      }

      progressSummary = {
        progressMap,
        quizMap,
        badges: badgesRes.data || { total_xp: 0, badges: [], current_streak_days: 0 },
        currentStreak,
      };
    } catch {
      // New tables may not exist yet — dashboard still works without them
      console.warn("Learning data tables not available yet. Run the SQL migration.");
    }

    // Fetch game world islands (graceful fallback)
    try {
      const islandsRes = await supabase
        .from("islands")
        .select("id, pdf_id, name, description, theme, difficulty_rating, total_concepts, status, regions, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      islands = (islandsRes.data || []) as typeof islands;
    } catch {
      console.warn("Islands table not available yet.");
    }
  }

  // Categorize & group
  const categorized = docs.map((d) => ({ ...d, category: categorize(d.file_name) }));

  const groups: Record<string, typeof categorized> = {};
  for (const doc of categorized) {
    if (!groups[doc.category]) groups[doc.category] = [];
    groups[doc.category].push(doc);
  }

  const sortedCategories = Object.keys(groups).sort((a, b) => {
    if (a === "Other") return 1;
    if (b === "Other") return -1;
    return a.localeCompare(b);
  });

  const totalDocs = docs.length;
  const totalSize = docs.reduce((sum, d) => sum + d.file_size, 0);
  const categoryCount = sortedCategories.length;

  const displayName =
    user?.firstName || user?.username || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "there";

  return (
    <AppThemeProvider>
      <main className="min-h-screen font-sans" style={{ background: "var(--a-bg)" }}>
        <DashboardShell
          displayName={displayName}
          docs={categorized}
          groups={groups}
          sortedCategories={sortedCategories}
          totalDocs={totalDocs}
          totalSize={totalSize}
          categoryCount={categoryCount}
          kysData={kysData}
          progressSummary={progressSummary}
          islands={islands as import("@/components/dashboard/IslandCard").IslandSummary[]}
        />
      </main>
    </AppThemeProvider>
  );
}
