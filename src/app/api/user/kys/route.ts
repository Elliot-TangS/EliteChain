import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { flattenInterestCategories } from "@/lib/interests";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();

  try {
    const { data, error } = await supabase
      .from("kys_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is no rows
      throw error;
    }

    return NextResponse.json({ kys: data });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch KYS profile" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();

  try {
    const body = await request.json();

    // If interest_categories is provided, derive flat interests[] for backward compat
    if (body.interest_categories) {
      body.interests = flattenInterestCategories(body.interest_categories);
    }

    const { data, error } = await supabase
      .from("kys_profiles")
      .upsert({
        user_id: userId,
        ...body,
        completed: true,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ kys: data });
  } catch (error) {
    console.error("[KYS PUT] error:", error);
    return NextResponse.json({ error: "Failed to save KYS profile" }, { status: 500 });
  }
}
