// ============================================================
// Gamification System Types
// Based on AI-Edu-Gamification-Complete-Scheme.md
// ============================================================

// ── Content Graph ──────────────────────────────────────────

export interface ContentGraph {
  id: string;
  pdfId: string;
  userId: string;
  topics: Topic[];
  extractedAt: string;
}

export interface Topic {
  id: string;
  title: string;
  parentId: string | null;
  concepts: Concept[];
  masteryScore: number;
  decayRate: number;
  lastReviewed: string | null;
  status: "locked" | "available" | "in_progress" | "mastered";
}

export interface Concept {
  id: string;
  text: string;
  importance: "core" | "supporting" | "bonus";
  relationships: ConceptRelationship[];
  facts: ConceptFact[];
  commonErrors: CommonError[];
}

export interface ConceptRelationship {
  targetConceptId: string;
  relationType: "prerequisite" | "related" | "contrast";
}

export interface ConceptFact {
  text: string;
  type: "fun_fact" | "real_world" | "analogy";
}

export interface CommonError {
  misconception: string;
  correction: string;
}

// ── Concept Mastery ────────────────────────────────────────

export interface ConceptMastery {
  id: string;
  userId: string;
  pdfId: string;
  conceptId: string;
  topicId: string;
  masteryScore: number;
  reviewCount: number;
  consecutiveCorrect: number;
  lastReviewedAt: string | null;
  decayRate: number;
  status: "locked" | "available" | "in_progress" | "mastered";
}

export type DecayStatus = "green" | "yellow" | "red";

export interface MasteryDelta {
  xpEarned: number;
  masteryChange: number;
}

export interface DecayResult {
  newMastery: number;
  status: DecayStatus;
}

// ── Phases ─────────────────────────────────────────────────

export type Phase = "discovery" | "onboarding" | "early_scaffolding" | "deep_scaffolding" | "endgame";

export interface PhaseConfig {
  consumeRatio: number;
  applyRatio: number;
  createRatio: number;
}

export const PHASE_CONFIGS: Record<Phase, PhaseConfig> = {
  discovery:          { consumeRatio: 0.70, applyRatio: 0.20, createRatio: 0.10 },
  onboarding:         { consumeRatio: 0.60, applyRatio: 0.30, createRatio: 0.10 },
  early_scaffolding:  { consumeRatio: 0.40, applyRatio: 0.40, createRatio: 0.20 },
  deep_scaffolding:   { consumeRatio: 0.25, applyRatio: 0.40, createRatio: 0.35 },
  endgame:            { consumeRatio: 0.20, applyRatio: 0.30, createRatio: 0.50 },
};

// ── Session ────────────────────────────────────────────────

export type InteractionCategory = "consume" | "apply" | "create";

export type InteractionType =
  | "key_concept" | "fun_fact" | "quick_poll" | "slider_guess" | "micro_story"
  | "fill_blank" | "matching" | "sort_rank" | "categorize" | "speed_round" | "quiz_4choice"
  | "concept_map" | "explain_back" | "scenario_builder" | "teach_ai";

export const INTERACTION_CATEGORIES: Record<InteractionType, InteractionCategory> = {
  key_concept: "consume", fun_fact: "consume", quick_poll: "consume",
  slider_guess: "consume", micro_story: "consume",
  fill_blank: "apply", matching: "apply", sort_rank: "apply",
  categorize: "apply", speed_round: "apply", quiz_4choice: "apply",
  concept_map: "create", explain_back: "create",
  scenario_builder: "create", teach_ai: "create",
};

export interface InteractionSlot {
  id: string;
  conceptId: string;
  conceptText: string;
  interactionType: InteractionType;
  category: InteractionCategory;
  difficulty: number;
  data: unknown; // Gemini-generated interaction data
}

export interface GamificationBeat {
  position: number; // index in the interaction sequence
  type: "hook" | "mystery_reward" | "cliffhanger" | "streak_bonus";
  data: { message: string; [key: string]: unknown };
}

export interface SessionBlueprint {
  id: string;
  pdfId: string;
  topicId: string;
  phase: Phase;
  interactions: InteractionSlot[];
  beats: GamificationBeat[];
  estimatedMinutes: number;
  targetAccuracy: number;
}

export interface SessionOptions {
  duration?: 5 | 10 | 15;
  topicId?: string;
  focusConceptIds?: string[];
}

// ── Session Record ─────────────────────────────────────────

export interface InteractionResult {
  slotId: string;
  interactionType: InteractionType;
  conceptId: string;
  category: InteractionCategory;
  isCorrect: boolean | null;
  timeSpentSec: number;
  difficulty: number;
  hintUsed: boolean;
  userResponse: unknown;
}

export interface SessionStats {
  accuracy: number;
  avgDifficulty: number;
  interactionDiversity: number;
  consumeRatio: number;
  applyRatio: number;
  createRatio: number;
}

export interface SessionRecord {
  id: string;
  userId: string;
  pdfId: string;
  topicId: string;
  startedAt: string;
  endedAt: string;
  interactions: InteractionResult[];
  sessionStats: SessionStats;
  rewardsEarned: RewardEarned[];
  phase: Phase;
}

export interface RewardEarned {
  type: "xp" | "card" | "achievement" | "mystery";
  value: unknown;
}

// ── Knowledge Cards ────────────────────────────────────────

export type CardRarity = "common" | "rare" | "legendary";

export interface KnowledgeCard {
  id: string;
  userId: string;
  pdfId: string;
  conceptId: string;
  conceptTitle: string;
  conceptDefinition: string | null;
  rarity: CardRarity;
  visualHint: string | null;
  collectedAt: string;
}

// ── Achievements ───────────────────────────────────────────

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  conditionType: string;
  conditionThreshold: number;
  xpReward: number;
  rarity: string;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  earnedAt: string;
  definition?: AchievementDefinition;
}

// ── Mystery Rewards ────────────────────────────────────────

export type RewardType = "bonus_xp" | "card_common" | "card_rare" | "card_legendary" | "streak_freeze" | "fun_fact" | "skip_token" | "nothing";

export interface MysteryReward {
  type: RewardType;
  value: unknown;
  label: string;
  emoji: string;
}

// ── Streaks ────────────────────────────────────────────────

export interface StreakResult {
  streakDays: number;
  streakMaintained: boolean;
  freezeUsed: boolean;
  streakBroken: boolean;
  milestoneReached: number | null; // 7, 14, 30 etc.
}

// ── Spaced Review ──────────────────────────────────────────

export interface SpacedReviewItem {
  id: string;
  userId: string;
  pdfId: string;
  conceptId: string;
  interactionType: string | null;
  originalError: { question: string; userAnswer: string; correctAnswer: string; explanation: string } | null;
  variations: unknown[];
  consecutiveCorrect: number;
  nextReviewAt: string;
  lastReviewedAt: string | null;
  status: "pending" | "reviewed" | "mastered";
}

// ── User Gamification State ────────────────────────────────

export interface UserGamificationState {
  userId: string;
  currentPhase: Phase;
  totalConceptsMastered: number;
  totalStudyMinutes: number;
  totalSessions: number;
  cardsCollected: number;
  streakFreezesAvailable: number;
  skipTokensAvailable: number;
  lastSessionAt: string | null;
  lastMysteryRewardAt: string | null;
  difficultyLevel: number;
}

// ── Recommendations ────────────────────────────────────────

export interface Recommendation {
  pdfId: string;
  concepts: { id: string; text: string; masteryScore: number }[];
  reason: "rescue" | "review" | "new" | "social";
  priority: number;
  message: string;
}
