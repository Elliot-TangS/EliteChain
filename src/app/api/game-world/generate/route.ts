import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { pdfId } = await req.json();
    if (!pdfId) return NextResponse.json({ error: "pdfId is required" }, { status: 400 });

    const supabase = createAdminClient();

    // Check if island already exists
    const { data: existing } = await supabase
      .from("islands")
      .select("id, status, name, regions, paths, total_concepts, difficulty_rating, theme")
      .eq("pdf_id", pdfId)
      .eq("user_id", userId)
      .maybeSingle();

    if (existing && existing.status === "completed") {
      return NextResponse.json({ success: true, island: existing, cached: true });
    }

    // Verify PDF exists and has text
    const { data: pdf, error: pdfErr } = await supabase
      .from("pdf_uploads")
      .select("id, extracted_text")
      .eq("id", pdfId)
      .eq("user_id", userId)
      .single();

    if (pdfErr || !pdf) {
      return NextResponse.json({ error: "PDF not found" }, { status: 404 });
    }
    if (!pdf.extracted_text) {
      return NextResponse.json({ error: "PDF text not yet extracted" }, { status: 400 });
    }

    // Generate island
    const { generateIsland } = await import("@/lib/world-generation-engine");
    const result = await generateIsland(pdfId, userId);

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Game world generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate game world" },
      { status: 500 }
    );
  }
}
