import { createAdminClient } from "@/lib/supabase/admin";
import type {
  Phase,
  InteractionCategory,
  MasteryDelta,
  DecayResult,
  MysteryReward,
  RewardType,
  StreakResult,
  UserGamificationState,
  AchievementDefinition,
} from "@/types/gamification";

// ── 1. Mastery Update (Spec 9.1) ────────────────────────────

export function calculateMasteryUpdate(
  isCorrect: boolean,
  difficulty: number,
  category: InteractionCategory
): MasteryDelta {
  if (!isCorrect) return { xpEarned: 0, masteryChange: -3 };

  switch (category) {
    case "consume":
      return { xpEarned: 5, masteryChange: 2 };
    case "apply":
      return difficulty >= 4
        ? { xpEarned: 25, masteryChange: 12 }
        : { xpEarned: 15, masteryChange: 8 };
    case "create":
      return { xpEarned: 30, masteryChange: 15 };
  }
}

// ── 2. Decay (Spec 9.2) ─────────────────────────────────────

export function calculateDecay(
  mastery: number,
  lastReviewedAt: Date | null,
  reviewCount: number
): DecayResult {
  let newMastery = mastery;

  if (lastReviewedAt) {
    const hoursSince =
      (Date.now() - lastReviewedAt.getTime()) / (1000 * 60 * 60);
    const stability = 1 + reviewCount * 0.5;
    const decayRate = 0.05 / stability;
    newMastery = mastery * Math.exp(-decayRate * hoursSince);
  }

  const status = newMastery >= 80 ? "green" : newMastery >= 50 ? "yellow" : "red";
  return { newMastery, status };
}

// ── 3. Streak Update (Spec 9.3) ─────────────────────────────

export async function updateStreak(userId: string): Promise<StreakResult> {
  const supabase = createAdminClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = today.toISOString().slice(0, 10);

  const { data: badge } = await supabase
    .from("user_badges")
    .select("*")
    .eq("user_id", userId)
    .single();

  const currentStreak = badge?.streak_days ?? 0;
  const lastActivity = badge?.last_activity_date
    ? new Date(badge.last_activity_date)
    : null;

  const { data: todayActivity } = await supabase
    .from("learning_streaks")
    .select("id")
    .eq("user_id", userId)
    .eq("activity_date", todayISO)
    .maybeSingle();

  if (todayActivity) {
    return {
      streakDays: currentStreak,
      streakMaintained: true,
      freezeUsed: false,
      streakBroken: false,
      milestoneReached: null,
    };
  }

  let newStreak = 1;
  let freezeUsed = false;
  let streakBroken = false;

  if (lastActivity) {
    lastActivity.setHours(0, 0, 0, 0);
    const diffDays = Math.round(
      (today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 1) {
      newStreak = currentStreak + 1;
    } else if (diffDays === 2) {
      const { data: freeze } = await supabase
        .from("streak_freezes")
        .select("id")
        .eq("user_id", userId)
        .eq("used", false)
        .limit(1)
        .maybeSingle();

      if (freeze) {
        await supabase
          .from("streak_freezes")
          .update({ used: true, used_at: new Date().toISOString() })
          .eq("id", freeze.id);
        newStreak = currentStreak + 1;
        freezeUsed = true;
      } else {
        newStreak = 1;
        streakBroken = true;
      }
    } else {
      newStreak = 1;
      streakBroken = true;
    }
  }

  const milestones = [7, 14, 30];
  const milestoneReached =
    milestones.find((m) => newStreak >= m && currentStreak < m) ?? null;

  await supabase
    .from("user_badges")
    .upsert({
      user_id: userId,
      streak_days: newStreak,
      last_activity_date: todayISO,
    }, { onConflict: "user_id" });

  return {
    streakDays: newStreak,
    streakMaintained: !streakBroken,
    freezeUsed,
    streakBroken,
    milestoneReached,
  };
}

// ── 4. Mystery Reward (Spec 9.4) ─────────────────────────────

const REWARD_TABLE: { type: RewardType; weight: number; label: string; emoji: string }[] = [
  { type: "bonus_xp",       weight: 35, label: "Bonus XP!",            emoji: "⭐" },
  { type: "card_common",    weight: 25, label: "Knowledge Card",       emoji: "🃏" },
  { type: "card_rare",      weight: 8,  label: "Rare Card!",           emoji: "✨" },
  { type: "card_legendary", weight: 2,  label: "LEGENDARY Card!",      emoji: "🌟" },
  { type: "streak_freeze",  weight: 10, label: "Streak Freeze",        emoji: "🧊" },
  { type: "fun_fact",       weight: 12, label: "Bonus Fun Fact",       emoji: "🤯" },
  { type: "skip_token",     weight: 5,  label: "Skip Token",           emoji: "⏭️" },
  { type: "nothing",        weight: 3,  label: "Better luck next time!", emoji: "🎲" },
];

export function rollMysteryReward(): MysteryReward {
  const totalWeight = REWARD_TABLE.reduce((sum, r) => sum + r.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const entry of REWARD_TABLE) {
    roll -= entry.weight;
    if (roll <= 0) {
      return {
        type: entry.type,
        value: entry.type === "bonus_xp" ? Math.floor(Math.random() * 41) + 10 : null,
        label: entry.label,
        emoji: entry.emoji,
      };
    }
  }

  const last = REWARD_TABLE[REWARD_TABLE.length - 1];
  return { type: last.type, value: null, label: last.label, emoji: last.emoji };
}

// ── 5. Phase Detection (Spec Section 4) ──────────────────────

export async function detectPhase(userId: string, pdfId: string): Promise<Phase> {
  const supabase = createAdminClient();

  const { count: sessionCount } = await supabase
    .from("session_records")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("pdf_id", pdfId);

  const sessions = sessionCount ?? 0;
  if (sessions === 0) return "discovery";
  if (sessions <= 3) return "onboarding";

  const { count: masteredCount } = await supabase
    .from("concept_mastery")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("pdf_id", pdfId)
    .eq("status", "mastered");

  const { count: totalCount } = await supabase
    .from("concept_mastery")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("pdf_id", pdfId);

  const total = totalCount ?? 1;
  const mastered = masteredCount ?? 0;
  const ratio = mastered / total;

  if (ratio < 0.15) return "early_scaffolding";
  if (ratio < 0.80) return "deep_scaffolding";
  return "endgame";
}

// ── 6. Achievement Evaluation ────────────────────────────────

export async function evaluateAchievements(
  userId: string
): Promise<AchievementDefinition[]> {
  const supabase = createAdminClient();

  const { data: allDefs } = await supabase
    .from("achievement_definitions")
    .select("*");

  const { data: earned } = await supabase
    .from("user_achievements")
    .select("achievement_id")
    .eq("user_id", userId);

  const earnedIds = new Set((earned ?? []).map((e) => e.achievement_id));
  const unearned = (allDefs ?? []).filter((d) => !earnedIds.has(d.id));
  if (unearned.length === 0) return [];

  const { data: state } = await supabase
    .from("user_gamification_state")
    .select("*")
    .eq("user_id", userId)
    .single();

  const { data: badges } = await supabase
    .from("user_badges")
    .select("*")
    .eq("user_id", userId)
    .single();

  const { count: sessionCount } = await supabase
    .from("session_records")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  const { count: cardCount } = await supabase
    .from("knowledge_cards")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  const stats: Record<string, number> = {
    total_xp: state?.total_xp ?? 0,
    total_sessions: sessionCount ?? 0,
    total_concepts_mastered: state?.total_concepts_mastered ?? 0,
    total_study_minutes: state?.total_study_minutes ?? 0,
    streak_days: badges?.streak_days ?? 0,
    cards_collected: cardCount ?? 0,
  };

  const newlyEarned: AchievementDefinition[] = [];

  for (const def of unearned) {
    const value = stats[def.condition_type] ?? 0;
    if (value >= def.condition_threshold) {
      newlyEarned.push({
        id: def.id,
        name: def.name,
        description: def.description,
        icon: def.icon,
        category: def.category,
        conditionType: def.condition_type,
        conditionThreshold: def.condition_threshold,
        xpReward: def.xp_reward,
        rarity: def.rarity,
      });
    }
  }

  return newlyEarned;
}

// ── 7. Get or Create Gamification State ──────────────────────

export async function getOrCreateGamificationState(
  userId: string
): Promise<UserGamificationState> {
  const supabase = createAdminClient();

  const { data: existing } = await supabase
    .from("user_gamification_state")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (existing) {
    return mapState(existing);
  }

  const defaults = {
    user_id: userId,
    current_phase: "discovery" as Phase,
    total_concepts_mastered: 0,
    total_study_minutes: 0,
    total_sessions: 0,
    cards_collected: 0,
    streak_freezes_available: 0,
    skip_tokens_available: 0,
    last_session_at: null,
    last_mystery_reward_at: null,
    difficulty_level: 1,
  };

  const { data: inserted } = await supabase
    .from("user_gamification_state")
    .insert(defaults)
    .select()
    .single();

  return mapState(inserted!);
}

function mapState(row: Record<string, unknown>): UserGamificationState {
  return {
    userId: row.user_id as string,
    currentPhase: row.current_phase as Phase,
    totalConceptsMastered: row.total_concepts_mastered as number,
    totalStudyMinutes: row.total_study_minutes as number,
    totalSessions: row.total_sessions as number,
    cardsCollected: row.cards_collected as number,
    streakFreezesAvailable: row.streak_freezes_available as number,
    skipTokensAvailable: row.skip_tokens_available as number,
    lastSessionAt: row.last_session_at as string | null,
    lastMysteryRewardAt: row.last_mystery_reward_at as string | null,
    difficultyLevel: row.difficulty_level as number,
  };
}