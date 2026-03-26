import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pdfId: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { pdfId } = await params;
    const supabase = createAdminClient();

    // Fetch all generated sections for this PDF
    const { data, error } = await supabase
      .from("generated_content")
      .select("*")
      .eq("pdf_id", pdfId)
      .eq("user_id", userId)
      .eq("content_type", "immersive_text")
      .order("chapter_index", { ascending: true });

    if (error) {
      console.error("Content fetch error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Extract sections from the stored content
    const sections = (data || []).map((row) => ({
      chapter_index: row.chapter_index,
      section: row.content?.section || row.content,
      status: row.status,
    }));

    return NextResponse.json({
      success: true,
      sections,
    });
  } catch (error) {
    console.error("Content route error:", error);
    return NextResponse.json(
      { error: "Failed to fetch content" },
      { status: 500 }
    );
  }
}
