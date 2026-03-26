import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { pdfId } = await req.json();
    const supabase = createAdminClient();

    const { data: pdf, error: pdfError } = await supabase
      .from("pdf_uploads")
      .select("extracted_text")
      .eq("id", pdfId)
      .single();

    if (pdfError || !pdf) {
      return NextResponse.json({ error: "PDF not found" }, { status: 404 });
    }

    const { data: existing } = await supabase
      .from("content_graph")
      .select("id")
      .eq("pdf_id", pdfId)
      .eq("user_id", userId)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ success: true, message: "already_exists" });
    }

    const { extractContentGraph } = await import("@/lib/content-graph");
    const graph = await extractContentGraph(pdf.extracted_text, pdfId, userId);

    return NextResponse.json({ success: true, graph });
  } catch (error) {
    console.error("Content graph extraction error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
