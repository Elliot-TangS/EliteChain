import { geminiGenerateJSON } from "@/lib/gemini";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ContentGraph, Topic, Concept } from "@/types/gamification";

const SYSTEM_PROMPT = `You are an expert educational content analyzer. Extract a structured knowledge graph from the given text.

For each topic, identify:
- Core concepts (most important, must-know)
- Supporting concepts (helpful context)
- Bonus concepts (interesting extras)

For each concept, identify:
- Relationships to other concepts (prerequisite, related, contrast)
- Fun facts or real-world applications
- Common student misconceptions

Output valid JSON matching this schema:
{
  "topics": [
    {
      "id": "topic_<slug>",
      "title": "Topic Title",
      "parentId": null,
      "concepts": [
        {
          "id": "concept_<slug>",
          "text": "Clear definition of the concept",
          "importance": "core|supporting|bonus",
          "relationships": [{ "targetConceptId": "concept_<other>", "relationType": "prerequisite|related|contrast" }],
          "facts": [{ "text": "Interesting fact", "type": "fun_fact|real_world|analogy" }],
          "commonErrors": [{ "misconception": "Students often think...", "correction": "Actually..." }]
        }
      ]
    }
  ]
}

Extract 3-8 topics with 2-6 concepts each. Use descriptive slug IDs.`;

export async function extractContentGraph(
  pdfText: string,
  pdfId: string,
  userId: string
): Promise<ContentGraph> {
  const truncated = pdfText.slice(0, 15000);
  const raw = (await geminiGenerateJSON(SYSTEM_PROMPT, truncated)) as {
    topics: Array<{
      id: string;
      title: string;
      parentId: string | null;
      concepts: Concept[];
    }>;
  };

  if (!raw?.topics || !Array.isArray(raw.topics)) {
    throw new Error("Gemini returned invalid content graph: missing topics array");
  }

  // Add default mastery fields to each topic
  const topics: Topic[] = raw.topics.map((t, i) => ({
    ...t,
    masteryScore: 0,
    decayRate: 0.05,
    lastReviewed: null,
    status: i === 0 ? ("available" as const) : ("locked" as const),
  }));

  const supabase = createAdminClient();

  const { error } = await supabase.from("content_graph").upsert(
    { pdf_id: pdfId, user_id: userId, topics, extracted_at: new Date().toISOString() },
    { onConflict: "pdf_id,user_id" }
  );
  if (error) throw new Error(`Failed to upsert content_graph: ${error.message}`);

  await initializeConceptMastery(pdfId, userId, topics);

  return { id: `${pdfId}_${userId}`, pdfId, userId, topics, extractedAt: new Date().toISOString() };
}

export async function getContentGraph(
  pdfId: string,
  userId: string
): Promise<ContentGraph | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("content_graph")
    .select("*")
    .eq("pdf_id", pdfId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;

  return {
    id: data.id ?? `${pdfId}_${userId}`,
    pdfId: data.pdf_id,
    userId: data.user_id,
    topics: data.topics as Topic[],
    extractedAt: data.extracted_at,
  };
}

export async function initializeConceptMastery(
  pdfId: string,
  userId: string,
  topics: Topic[]
): Promise<void> {
  const rows: Array<{
    user_id: string;
    pdf_id: string;
    concept_id: string;
    topic_id: string;
    mastery_score: number;
    status: string;
  }> = [];

  for (const topic of topics) {
    for (const concept of topic.concepts) {
      rows.push({
        user_id: userId,
        pdf_id: pdfId,
        concept_id: concept.id,
        topic_id: topic.id,
        mastery_score: 0,
        status: topic.status === "available" ? "available" : "locked",
      });
    }
  }

  if (rows.length === 0) return;

  const supabase = createAdminClient();

  const { error } = await supabase
    .from("concept_mastery")
    .upsert(rows, { onConflict: "user_id,pdf_id,concept_id" });

  if (error) throw new Error(`Failed to upsert concept_mastery: ${error.message}`);
}
