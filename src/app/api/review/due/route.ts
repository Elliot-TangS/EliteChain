import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const pdfId = searchParams.get("pdfId");

    const supabase = createAdminClient();

    let query = supabase
      .from("wrong_answers")
      .select("*")
      .eq("user_id", userId)
      .or(`next_review_at.is.null,next_review_at.lte.${new Date().toISOString()}`)
      .order("next_review_at", { ascending: true, nullsFirst: true })
      .limit(limit);

    if (pdfId) {
      query = query.eq("pdf_id", pdfId);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ items: data || [], total: data?.length || 0 });
  } catch (err) {
    console.error("Review due error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
