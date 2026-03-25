import { geminiGenerateJSON } from "@/lib/gemini";
import { createAdminClient } from "@/lib/supabase/admin";
import { detectPhase, calculateDecay } from "@/lib/gamification-engine";
import { getContentGraph } from "@/lib/content-graph";
import type {
  SessionBlueprint,
  InteractionSlot,
  GamificationBeat,
  SessionOptions,
  Phase,
  InteractionType,
  InteractionCategory,
} from "@/types/gamification";
import { INTERACTION_CATEGORIES, PHASE_CONFIGS } from "@/types/gamification";

const CONSUME_TYPES: InteractionType[] = ["key_concept", "fun_fact", "quick_poll", "slider_guess", "micro_story"];
const APPLY_TYPES: InteractionType[] = ["fill_blank", "matching", "sort_rank", "categorize", "speed_round", "quiz_4choice"];
const CREATE_TYPES: InteractionType[] = ["concept_map", "explain_back", "scenario_builder", "teach_ai"];

const CATEGORY_TYPES: Record<InteractionCategory, InteractionType[]> = {
  consume: CONSUME_TYPES,
  apply: APPLY_TYPES,
  create: CREATE_TYPES,
};

interface ConceptWithDecay {
  id: string;
  text: string;
  topicId: string;
  masteryScore: number;
  decayedScore: number;
  status: string;
  decayStatus: "green" | "yellow" | "red";
  lastReviewedAt: string | null;
}

// ── Main ──────────────────────────────────────────────────────

export async function generateSession(
  userId: string,
  pdfId: string,
  options?: SessionOptions
): Promise<SessionBlueprint> {
  const graph = await getContentGraph(pdfId, userId);
  if (!graph) throw new Error("Content graph not found for this PDF");

  const phase = await detectPhase(userId, pdfId);
  const config = PHASE_CONFIGS[phase];
  const duration = options?.duration ?? 10;

  // ── Select concepts ──
  const concepts = await selectConcepts(userId, pdfId, duration, options);
  if (concepts.length === 0) throw new Error("No concepts available for session");

  // ── Build interaction sequence ──
  const totalSlots = concepts.length;
  const budgets = {
    consume: Math.round(totalSlots * config.consumeRatio),
    apply: Math.round(totalSlots * config.applyRatio),
    create: Math.max(1, Math.round(totalSlots * config.createRatio)),
  };

  const recentTypes: InteractionType[] = [];
  let quizCount = 0;
  let hasCreate = false;
  const interactions: InteractionSlot[] = [];

  for (let i = 0; i < concepts.length; i++) {
    const concept = concepts[i];
    let category: InteractionCategory;

    if (i === 0) {
      category = "consume";
    } else if (i === concepts.length - 1 && !hasCreate) {
      category = "create";
    } else {
      category = pickCategory(budgets, recentTypes);
    }

    const type = selectInteractionType(category, recentTypes, quizCount);
    if (type === "quiz_4choice") quizCount++;
    if (INTERACTION_CATEGORIES[type] === "create") hasCreate = true;
    budgets[category] = Math.max(0, budgets[category] - 1);
    recentTypes.push(type);

    const difficulty = computeDifficulty(concept.decayedScore, phase);
    const data = await generateInteractionData(concept, type, difficulty, graph);

    interactions.push({
      id: crypto.randomUUID(),
      conceptId: concept.id,
      conceptText: concept.text,
      interactionType: type,
      category: INTERACTION_CATEGORIES[type],
      difficulty,
      data,
    });
  }

  // ── Insert gamification beats ──
  const beats: GamificationBeat[] = [
    { position: 0, type: "hook", data: { message: "Did you know this concept connects to something surprising?" } },
    { position: Math.floor(interactions.length / 2), type: "mystery_reward", data: { message: "Mystery reward unlocked! Finish to reveal it." } },
    { position: interactions.length - 1, type: "cliffhanger", data: { message: "You're close to mastering this — one more session could lock it in." } },
  ];

  return {
    id: crypto.randomUUID(),
    pdfId,
    topicId: concepts[0].topicId,
    phase,
    interactions,
    beats,
    estimatedMinutes: duration,
    targetAccuracy: phase === "discovery" ? 0.6 : phase === "endgame" ? 0.85 : 0.7,
  };
}

// ── Select concepts by priority ───────────────────────────────

async function selectConcepts(
  userId: string,
  pdfId: string,
  duration: number,
  options?: SessionOptions
): Promise<ConceptWithDecay[]> {
  const supabase = createAdminClient();
  const maxConcepts = Math.min(8, Math.max(4, Math.floor(duration / 2)));

  if (options?.focusConceptIds?.length) {
    const { data } = await supabase
      .from("concept_mastery")
      .select("concept_id, topic_id, mastery_score, decay_rate, last_reviewed_at, status")
      .eq("user_id", userId)
      .eq("pdf_id", pdfId)
      .in("concept_id", options.focusConceptIds);

    return (data ?? []).map(mapConceptRow);
  }

  const { data: rows } = await supabase
    .from("concept_mastery")
    .select("concept_id, topic_id, mastery_score, decay_rate, last_reviewed_at, status")
    .eq("user_id", userId)
    .eq("pdf_id", pdfId);

  if (!rows?.length) return [];

  const withDecay = rows.map(mapConceptRow);

  const decaying = withDecay.filter((c) => c.decayStatus === "red" || c.decayStatus === "yellow");
  const available = withDecay.filter((c) => c.status === "available");
  const review = withDecay.filter((c) => c.status === "mastered" && c.decayStatus !== "green");

  const selected: ConceptWithDecay[] = [];
  for (const pool of [decaying, available, review]) {
    for (const c of pool) {
      if (selected.length >= maxConcepts) break;
      if (!selected.find((s) => s.id === c.id)) selected.push(c);
    }
  }

  return selected.slice(0, maxConcepts);
}

function mapConceptRow(row: Record<string, unknown>): ConceptWithDecay {
  const mastery = row.mastery_score as number;
  const decay = calculateDecay(mastery, row.last_reviewed_at ? new Date(row.last_reviewed_at as string) : null, (row.review_count as number) ?? 0);
  return {
    id: row.concept_id as string,
    text: "", // filled by content graph join if needed
    topicId: row.topic_id as string,
    masteryScore: mastery,
    decayedScore: decay.newMastery,
    status: row.status as string,
    decayStatus: decay.status,
    lastReviewedAt: row.last_reviewed_at as string | null,
  };
}

function pickCategory(
  budgets: Record<InteractionCategory, number>,
  recentTypes: InteractionType[]
): InteractionCategory {
  const recentCats = recentTypes.slice(-2).map((t) => INTERACTION_CATEGORIES[t]);
  const allSame = recentCats.length === 2 && recentCats[0] === recentCats[1];

  const candidates: InteractionCategory[] = (["consume", "apply", "create"] as const).filter((c) => {
    if (budgets[c] <= 0) return false;
    if (allSame && c === recentCats[0]) return false;
    return true;
  });

  if (candidates.length === 0) return "apply";
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function selectInteractionType(
  category: InteractionCategory,
  recentTypes: InteractionType[],
  quizCount: number
): InteractionType {
  const last3 = new Set(recentTypes.slice(-3));
  let pool = CATEGORY_TYPES[category].filter((t) => !last3.has(t));
  if (category === "apply" && quizCount >= 2) {
    pool = pool.filter((t) => t !== "quiz_4choice");
  }
  if (pool.length === 0) pool = CATEGORY_TYPES[category];
  return pool[Math.floor(Math.random() * pool.length)];
}

async function generateInteractionData(
  concept: ConceptWithDecay,
  type: InteractionType,
  difficulty: number,
  graph: Awaited<ReturnType<typeof getContentGraph>>
): Promise<unknown> {
  const topicConcepts = graph?.topics
    .flatMap((t) => t.concepts)
    .find((c) => c.id === concept.id);

  const factsContext = topicConcepts?.facts?.map((f) => f.text).join("\n") ?? "";
  const errorsContext = topicConcepts?.commonErrors?.map((e) => e.misconception).join("\n") ?? "";

  const systemPrompt = `Generate a learning interaction of type "${type}" for the concept: "${concept.text}". Difficulty: ${difficulty}/5. Output valid JSON matching the interaction schema.`;
  const userPrompt = [
    `Concept: ${concept.text}`,
    factsContext && `Related facts:\n${factsContext}`,
    errorsContext && `Common errors:\n${errorsContext}`,
    `Type: ${type}`,
    `Difficulty: ${difficulty}/5`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return geminiGenerateJSON(systemPrompt, userPrompt);
}

function computeDifficulty(decayedScore: number, phase: Phase): number {
  if (phase === "discovery") return 1;
  if (decayedScore >= 0.8) return 4;
  if (decayedScore >= 0.5) return 3;
  if (decayedScore >= 0.2) return 2;
  return 1;
}