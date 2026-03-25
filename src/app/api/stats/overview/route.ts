import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const supabase = createAdminClient();

    const [progressRes, quizRes, wrongRes, interactionRes, streakRes, badgesRes] = await Promise.all([
      supabase.from("user_progress").select("id", { count: "exact" }).eq("user_id", userId),
      supabase.from("quiz_attempts").select("score_percentage, created_at").eq("user_id", userId).order("created_at", { ascending: true }),
      supabase.from("wrong_answers").select("id, variant_status", { count: "exact" }).eq("user_id", userId),
      supabase.from("interaction_responses").select("id", { count: "exact" }).eq("user_id", userId),
      supabase.from("learning_streaks").select("activity_date, pages_completed, quizzes_completed, interactions_completed, xp_earned").eq("user_id", userId).order("activity_date", { ascending: false }).limit(90),
      supabase.from("user_badges").select("*").eq("user_id", userId).maybeSingle(),
    ]);

    const totalPages = progressRes.count || 0;
    const quizAttempts = quizRes.data || [];
    const totalQuizzes = quizAttempts.length;
    const avgScore = totalQuizzes > 0
      ? Math.round(quizAttempts.reduce((s, q) => s + Number(q.score_percentage), 0) / totalQuizzes)
      : 0;
    const perfectQuizzes = quizAttempts.filter((q) => Number(q.score_percentage) >= 100).length;

    // Score trend (last 10 quizzes)
    const scoreTrend = quizAttempts.slice(-10).map((q) => ({
      score: Number(q.score_percentage),
      date: q.created_at,
    }));

    // Weekly activity (last 7 days)
    const weeklyActivity = (streakRes.data || []).slice(0, 7).reverse().map((d) => ({
      date: d.activity_date,
      pages: d.pages_completed || 0,
      quizzes: d.quizzes_completed || 0,
      interactions: d.interactions_completed || 0,
      xp: d.xp_earned || 0,
    }));

    // Heatmap data (last 90 days)
    const heatmap = (streakRes.data || []).map((d) => ({
      date: d.activity_date,
      xp: d.xp_earned || 0,
    }));

    const totalWrong = wrongRes.count || 0;
    const mastered = (wrongRes.data || []).filter((w) => w.variant_status === "mastered").length;
    const totalInteractions = interactionRes.count || 0;

    return NextResponse.json({
      totalPages,
      totalQuizzes,
      avgScore,
      perfectQuizzes,
      totalWrong,
      mastered,
      totalInteractions,
      scoreTrend,
      weeklyActivity,
      heatmap,
      badges: badgesRes.data || { total_xp: 0, badges: [], current_streak_days: 0, longest_streak_days: 0 },
    });
  } catch (err) {
    console.error("Stats overview error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
