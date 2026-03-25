import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const supabase = createAdminClient();

    const { data: state, error: stateErr } = await supabase
      .from("user_gamification_state")
      .select("streak_freezes_available")
      .eq("user_id", userId)
      .single();

    if (stateErr) throw stateErr;

    const currentCount = state.streak_freezes_available ?? 0;
    if (currentCount <= 0) {
      return NextResponse.json({ error: "No streak freezes available" }, { status: 400 });
    }

    const { data: freeze, error: freezeErr } = await supabase
      .from("streak_freezes")
      .select("id")
      .eq("user_id", userId)
      .eq("used", false)
      .order("acquired_at", { ascending: true })
      .limit(1)
      .single();

    if (freezeErr) throw freezeErr;

    const { error: updateErr } = await supabase
      .from("streak_freezes")
      .update({ used: true, used_at: new Date().toISOString() })
      .eq("id", freeze.id);

    if (updateErr) throw updateErr;

    const { error: decErr } = await supabase
      .from("user_gamification_state")
      .update({ streak_freezes_available: currentCount - 1 })
      .eq("user_id", userId);

    if (decErr) throw decErr;

    return NextResponse.json({ success: true, remaining: currentCount - 1 });
  } catch (err) {
    console.error("POST /api/streak/freeze error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
