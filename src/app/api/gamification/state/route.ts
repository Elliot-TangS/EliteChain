import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { getOrCreateGamificationState } from "@/lib/gamification-engine";
import { getLevel } from "@/lib/xp";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const supabase = createAdminClient();
    const state = await getOrCreateGamificationState(userId);

    const { data: badges } = await supabase
      .from("user_badges")
      .select("total_xp, current_streak_days, longest_streak_days, badges")
      .eq("user_id", userId)
      .maybeSingle();

    const { data: achievements } = await supabase
      .from("user_achievements")
      .select("achievement_id")
      .eq("user_id", userId);

    const { count: cardsCount } = await supabase
      .from("knowledge_cards")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId);

    const xp = badges?.total_xp ?? 0;
    const level = getLevel(xp);

    return NextResponse.json({
      state,
      xp,
      level,
      streak: {
        current: badges?.current_streak_days ?? 0,
        longest: badges?.longest_streak_days ?? 0,
      },
      achievements: achievements?.length ?? 0,
      cardsCount: cardsCount ?? 0,
      streakFreezes: state.streakFreezesAvailable,
    });
  } catch (err) {
    console.error("[gamification/state]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
