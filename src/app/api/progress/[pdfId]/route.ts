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
      .from("user_progress")
      .select("page_id, section_id, completed_at")
      .eq("user_id", userId)
      .eq("pdf_id", pdfId);

    if (error) {
      console.error("Progress fetch error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      completedPages: (data || []).map((r) => r.page_id),
      details: data || [],
    });
  } catch (err) {
    console.error("Progress route error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
