import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const supabase = createAdminClient();

    const { data: cards, error } = await supabase
      .from("knowledge_cards")
      .select("*")
      .eq("user_id", userId)
      .order("collected_at", { ascending: false });

    if (error) throw error;

    const common = cards?.filter((c) => c.rarity === "common").length ?? 0;
    const rare = cards?.filter((c) => c.rarity === "rare").length ?? 0;
    const legendary = cards?.filter((c) => c.rarity === "legendary").length ?? 0;

    return NextResponse.json({
      cards,
      stats: { total: common + rare + legendary, common, rare, legendary },
    });
  } catch (err) {
    console.error("GET /api/gamification/cards error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
