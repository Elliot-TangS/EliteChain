import { createAdminClient } from "@/lib/supabase/admin";
import { calculateDecay } from "@/lib/gamification-engine";
import type { Recommendation } from "@/types/gamification";

export async function getRecommendations(userId: string): Promise<Recommendation[]> {
  const supabase = createAdminClient();
  const recommendations: Recommendation[] = [];

  // Fetch all concept mastery rows with concept text from content_graph
  const { data: masteryRows } = await supabase
    .from("concept_mastery")
    .select("concept_id, pdf_id, topic_id, mastery_score, decay_rate, last_reviewed_at, review_count, status")
    .eq("user_id", userId);

  if (!masteryRows?.length) return [];

  // Apply decay and classify
  const withDecay = masteryRows.map((row) => {
    const decay = calculateDecay(
      row.mastery_score as number,
      row.last_reviewed_at ? new Date(row.last_reviewed_at as string) : null,
      (row.review_count as number) ?? 0
    );
    return { ...row, decayedScore: decay.newMastery, decayStatus: decay.status };
  });

  // Priority 1: Urgent decaying (red status)
  const redConcepts = withDecay.filter((c) => c.decayStatus === "red");
  if (redConcepts.length > 0) {
    const byPdf = groupBy(redConcepts, "pdf_id");
    for (const [pdfId, concepts] of Object.entries(byPdf)) {
      const top3 = concepts.slice(0, 3);
      recommendations.push({
        pdfId,
        concepts: top3.map((c) => ({
          id: c.concept_id as string,
          text: "",
          masteryScore: c.decayedScore,
        })),
        reason: "rescue",
        priority: 1,
        message: `⚠️ ${top3.length} concept${top3.length > 1 ? "s are" : " is"} fading — quick review?`,
      });
    }
  }

  // Priority 2: Spaced repetition due
  const { data: reviewItems } = await supabase
    .from("spaced_review_queue")
    .select("concept_id, pdf_id")
    .eq("user_id", userId)
    .eq("status", "pending")
    .lte("next_review_at", new Date().toISOString());

  if (reviewItems?.length) {
    const byPdf = groupBy(reviewItems, "pdf_id");
    for (const [pdfId, items] of Object.entries(byPdf)) {
      recommendations.push({
        pdfId,
        concepts: items.map((i) => ({
          id: i.concept_id as string,
          text: "",
          masteryScore: 0,
        })),
        reason: "review",
        priority: 2,
        message: `📝 ${items.length} item${items.length > 1 ? "s" : ""} due for spaced review`,
      });
    }
  }

  // Priority 3: Next unlocked topic (available but not started)
  const availableConcepts = withDecay.filter((c) => c.status === "available");
  if (availableConcepts.length > 0) {
    const byPdf = groupBy(availableConcepts, "pdf_id");
    for (const [pdfId, concepts] of Object.entries(byPdf)) {
      const first = concepts[0];
      recommendations.push({
        pdfId,
        concepts: [{ id: first.concept_id as string, text: "", masteryScore: 0 }],
        reason: "new",
        priority: 3,
        message: `🆕 Ready for new material`,
      });
    }
  }

  return recommendations.sort((a, b) => a.priority - b.priority).slice(0, 5);
}

function groupBy<T extends Record<string, unknown>>(arr: T[], key: string): Record<string, T[]> {
  const map: Record<string, T[]> = {};
  for (const item of arr) {
    const k = item[key] as string;
    (map[k] ??= []).push(item);
  }
  return map;
}