import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const supabase = createAdminClient();

    // Fetch progress counts grouped by pdf_id
    const { data: progressData } = await supabase
      .from("user_progress")
      .select("pdf_id, page_id")
      .eq("user_id", userId);

    // Group by pdf_id
    const progressMap: Record<string, number> = {};
    for (const row of progressData || []) {
      progressMap[row.pdf_id] = (progressMap[row.pdf_id] || 0) + 1;
    }

    // Fetch quiz stats grouped by pdf_id
    const { data: quizData } = await supabase
      .from("quiz_attempts")
      .select("pdf_id, score_percentage")
      .eq("user_id", userId);

    const quizMap: Record<string, { count: number; avgScore: number }> = {};
    for (const row of quizData || []) {
      if (!quizMap[row.pdf_id]) quizMap[row.pdf_id] = { count: 0, avgScore: 0 };
      quizMap[row.pdf_id].count++;
      quizMap[row.pdf_id].avgScore += Number(row.score_percentage);
    }
    for (const key of Object.keys(quizMap)) {
      quizMap[key].avgScore = Math.round(quizMap[key].avgScore / quizMap[key].count);
    }

    // Fetch user badges
    const { data: badges } = await supabase
      .from("user_badges")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    // Fetch current streak
    const { data: streakData } = await supabase
      .from("learning_streaks")
      .select("activity_date, xp_earned")
      .eq("user_id", userId)
      .order("activity_date", { ascending: false })
      .limit(30);

    // Calculate current streak
    let currentStreak = 0;
    if (streakData?.length) {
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

    return NextResponse.json({
      progressMap,
      quizMap,
      badges: badges || { total_xp: 0, badges: [], current_streak_days: 0 },
      currentStreak,
    });
  } catch (err) {
    console.error("Progress summary error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
