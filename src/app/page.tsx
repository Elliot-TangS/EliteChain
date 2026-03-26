import type { Metadata } from "next";
import TopNav from "@/components/landing/TopNav";
import Hero from "@/components/landing/Hero";
import BentoFeatures from "@/components/landing/BentoFeatures";
import StatsStrip from "@/components/landing/StatsStrip";
import type { StatItem } from "@/components/landing/StatsStrip";
import HowItWorks from "@/components/landing/HowItWorks";
import ShowcaseSection from "@/components/landing/ShowcaseSection";
import InteractiveDemos from "@/components/landing/InteractiveDemos";
import Testimonials from "@/components/landing/Testimonials";
import CTASection from "@/components/landing/CTASection";
import Footer from "@/components/landing/Footer";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPageMetadata, getHomeStructuredData } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "AI Study Guides From Any PDF",
  description:
    "Upload any PDF and turn it into immersive reading, smart slides, audio lessons, adaptive quizzes, and study games with AI.",
  path: "/",
  keywords: [
    "AI PDF study guide",
    "PDF to flashcards",
    "PDF to quiz generator",
    "AI study app for students",
    "interactive learning platform",
  ],
});

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Economics: ["economics", "economic", "macro", "micro", "finance", "fiscal"],
  Biology: ["biology", "cell", "genetics", "organism", "anatomy", "physiology"],
  History: ["history", "ancient", "medieval", "revolution", "civilization"],
  Chemistry: ["chemistry", "chemical", "atom", "molecule", "reaction"],
  Physics: ["physics", "quantum", "mechanics", "thermodynamics"],
  Mathematics: ["math", "calculus", "algebra", "geometry", "statistics"],
  "Computer Science": ["computer", "algorithm", "data structure", "programming"],
  Psychology: ["psychology", "cognitive", "behavioral", "mental"],
  Philosophy: ["philosophy", "ethics", "logic", "metaphysics"],
  Literature: ["literature", "novel", "poetry", "essay", "fiction"],
  Astronomy: ["astronomy", "planet", "star", "galaxy", "cosmos"],
  Sociology: ["sociology", "social", "society", "culture"],
};

function countSubjects(fileNames: string[]): number {
  const found = new Set<string>();
  for (const name of fileNames) {
    const lower = name.toLowerCase();
    for (const [cat, kws] of Object.entries(CATEGORY_KEYWORDS)) {
      if (kws.some((kw) => lower.includes(kw))) {
        found.add(cat);
        break;
      }
    }
  }
  // At least count "Other" if there are files that didn't match
  if (fileNames.length > 0 && found.size === 0) return 1;
  return found.size;
}

function formatNumber(n: number): string {
  if (n >= 10000) return `${(n / 1000).toFixed(0)}K+`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K+`;
  return String(n);
}

async function getStats(): Promise<StatItem[]> {
  try {
    const supabase = createAdminClient();

    // Run queries in parallel
    const [uploadsRes, usersRes, namesRes] = await Promise.all([
      supabase.from("pdf_uploads").select("id", { count: "exact", head: true }),
      supabase.from("pdf_uploads").select("user_id"),
      supabase.from("pdf_uploads").select("file_name"),
    ]);

    const totalPdfs = uploadsRes.count ?? 0;

    // Distinct users
    const userIds = new Set((usersRes.data || []).map((r) => r.user_id));
    const totalUsers = userIds.size;

    // Distinct subjects
    const fileNames = (namesRes.data || []).map((r) => r.file_name);
    const subjects = countSubjects(fileNames);

    return [
      { value: formatNumber(totalPdfs), label: "PDFs Processed" },
      { value: "3", label: "Learning Modes" },
      { value: subjects > 0 ? `${subjects}+` : "0", label: "Subjects" },
      { value: formatNumber(totalUsers), label: "Active Learners" },
    ];
  } catch (err) {
    console.error("Failed to fetch stats:", err);
    return [
      { value: "—", label: "PDFs Processed" },
      { value: "3", label: "Learning Modes" },
      { value: "—", label: "Subjects" },
      { value: "—", label: "Active Learners" },
    ];
  }
}

export default async function Home() {
  const stats = await getStats();
  const structuredData = getHomeStructuredData();

  return (
    <main className="min-h-screen flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <TopNav />
      <Hero />

      {/* Features bento grid (dark) */}
      <BentoFeatures />
      <StatsStrip stats={stats} />

      {/* How it works (light contrast break) */}
      <HowItWorks />

      {/* Learning modes showcase (dark) */}
      <ShowcaseSection />

      {/* Interactive demos carousel (dark) */}
      <InteractiveDemos />

      {/* Social proof (light) */}
      <Testimonials />

      {/* Final CTA */}
      <CTASection />

      <Footer />
    </main>
  );
}
