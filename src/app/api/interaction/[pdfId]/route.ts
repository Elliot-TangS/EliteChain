import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pdfId: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { pdfId } = await params;
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("interaction_responses")
      .select("page_id, game_type, score, completed")
      .eq("user_id", userId)
      .eq("pdf_id", pdfId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ interactions: data || [] });
  } catch (err) {
    console.error("Interaction fetch error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
