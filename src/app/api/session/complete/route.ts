import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import {
  calculateMasteryUpdate,
  updateStreak,
  rollMysteryReward,
  evaluateAchievements,
  getOrCreateGamificationState,
  detectPhase,
} from "@/lib/gamification-engine";

interface Interaction {
  slotId: string;
  interactionType: string;
  conceptId: string;
  category: "consume" | "apply" | "create";
  isCorrect: boolean;
  timeSpentSec: number;
  difficulty: number;
  hintUsed: boolean;
  userResponse: unknown;
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { sessionId, pdfId, topicId, interactions, timeSpent } = body as {
      sessionId: string;
      pdfId: string;
      topicId: string;
      interactions: Interaction[];
      timeSpent: number;
    };

    const supabase = createAdminClient();
    await getOrCreateGamificationState(userId);

    // --- Process each interaction ---
    let totalXp = 0;
    const masteryUpdates: { conceptId: string; xp: number; masteryChange: number }[] = [];

    for (const ix of interactions) {
      const delta = calculateMasteryUpdate(ix.isCorrect, ix.difficulty, ix.category);
      totalXp += delta.xpEarned;
      masteryUpdates.push({ conceptId: ix.conceptId, xp: delta.xpEarned, masteryChange: delta.masteryChange });

      // Upsert concept_mastery
      const { data: existing } = await supabase
        .from("concept_mastery")
        .select("mastery_score, review_count")
        .eq("user_id", userId)
        .eq("concept_id", ix.conceptId)
        .maybeSingle();

      const prevScore = existing?.mastery_score ?? 0;
      const newScore = Math.max(0, Math.min(100, prevScore + delta.masteryChange));
      const reviewCount = (existing?.review_count ?? 0) + 1;
      const status = newScore >= 80 ? "mastered" : newScore >= 50 ? "learning" : "new";

      await supabase.from("concept_mastery").upsert(
        {
          user_id: userId,
          concept_id: ix.conceptId,
          pdf_id: pdfId,
          topic_id: topicId,
          mastery_score: newScore,
          review_count: reviewCount,
          status,
          last_reviewed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,concept_id" }
      );
    }

    // --- Streak ---
    const streakResult = await updateStreak(userId);

    // --- Mystery reward ---
    const mysteryReward = rollMysteryReward();
    await supabase.from("mystery_rewards").insert({
      user_id: userId,
      reward_type: mysteryReward.type,
      reward_value: mysteryReward.value ? { amount: mysteryReward.value } : {},
      source: "session_complete",
    });

    if (mysteryReward.type === "streak_freeze") {
      await supabase.from("streak_freezes").insert({ user_id: userId });
      const { data: gs } = await supabase
        .from("user_gamification_state")
        .select("streak_freezes_available")
        .eq("user_id", userId)
        .single();
      if (gs) {
        await supabase
          .from("user_gamification_state")
          .update({ streak_freezes_available: (gs.streak_freezes_available ?? 0) + 1 })
          .eq("user_id", userId);
      }
    }

    // --- Achievements ---
    const newAchievements = await evaluateAchievements(userId);
    for (const ach of newAchievements) {
      await supabase.from("user_achievements").insert({
        user_id: userId,
        achievement_id: ach.id,
        earned_at: new Date().toISOString(),
      });
      // Award achievement XP
      totalXp += ach.xpReward ?? 0;
    }

    // --- Session stats ---
    const correctCount = interactions.filter((i) => i.isCorrect).length;
    const accuracy = interactions.length > 0 ? correctCount / interactions.length : 0;
    const avgDifficulty =
      interactions.length > 0
        ? interactions.reduce((s, i) => s + i.difficulty, 0) / interactions.length
        : 0;
    const uniqueTypes = new Set(interactions.map((i) => i.interactionType)).size;
    const categoryMap: Record<string, number> = {};
    for (const ix of interactions) {
      categoryMap[ix.category] = (categoryMap[ix.category] ?? 0) + 1;
    }

    const phase = await detectPhase(userId, pdfId);

    await supabase.from("session_records").insert({
      user_id: userId,
      pdf_id: pdfId,
      topic_id: topicId,
      interactions,
      session_stats: { accuracy, avgDifficulty, interactionDiversity: uniqueTypes, categoryRatios: categoryMap },
      rewards_earned: { xp: totalXp, mysteryReward, achievements: newAchievements.map((a) => a.id) },
      phase,
    });

    // --- Update gamification state ---
    const { data: gState } = await supabase
      .from("user_gamification_state")
      .select("total_sessions, total_study_minutes")
      .eq("user_id", userId)
      .single();

    await supabase
      .from("user_gamification_state")
      .update({
        total_sessions: (gState?.total_sessions ?? 0) + 1,
        total_study_minutes: (gState?.total_study_minutes ?? 0) + timeSpent / 60,
        last_session_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    // --- Update user_badges XP ---
    const { data: badge } = await supabase
      .from("user_badges")
      .select("total_xp")
      .eq("user_id", userId)
      .maybeSingle();

    await supabase.from("user_badges").upsert(
      { user_id: userId, total_xp: (badge?.total_xp ?? 0) + totalXp },
      { onConflict: "user_id" }
    );

    // --- Update today's streak XP ---
    const todayISO = new Date().toISOString().slice(0, 10);
    const { data: todayStreak } = await supabase
      .from("learning_streaks")
      .select("id, xp_earned")
      .eq("user_id", userId)
      .eq("activity_date", todayISO)
      .maybeSingle();

    if (todayStreak) {
      await supabase
        .from("learning_streaks")
        .update({ xp_earned: (todayStreak.xp_earned ?? 0) + totalXp })
        .eq("id", todayStreak.id);
    }

    return NextResponse.json({
      xpEarned: totalXp,
      masteryUpdates,
      mysteryReward,
      newAchievements,
      streakResult,
    });
  } catch (err) {
    console.error("[session/complete]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
