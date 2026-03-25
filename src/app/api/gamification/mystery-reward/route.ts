import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { rollMysteryReward } from "@/lib/gamification-engine";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json().catch(() => ({}));
    const source = (body as { source?: string }).source ?? "session_complete";
    const supabase = createAdminClient();

    const reward = rollMysteryReward();

    await supabase.from("mystery_rewards").insert({
      user_id: userId,
      reward_type: reward.type,
      reward_value: reward.value ? { amount: reward.value } : {},
      source,
    });

    if (reward.type === "streak_freeze") {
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

    if (reward.type === "skip_token") {
      const { data: gs } = await supabase
        .from("user_gamification_state")
        .select("skip_tokens_available")
        .eq("user_id", userId)
        .single();
      if (gs) {
        await supabase
          .from("user_gamification_state")
          .update({ skip_tokens_available: (gs.skip_tokens_available ?? 0) + 1 })
          .eq("user_id", userId);
      }
    }

    return NextResponse.json({ reward });
  } catch (err) {
    console.error("[gamification/mystery-reward]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
