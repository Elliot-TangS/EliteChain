import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { createAdminClient } from "@/lib/supabase/admin";

interface ClerkUserEvent {
  data: {
    id: string;
    email_addresses: { email_address: string }[];
    first_name: string | null;
    last_name: string | null;
    username: string | null;
    image_url: string | null;
  };
  type: string;
}

export async function POST(request: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
  if (!WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  // Verify the webhook signature
  const svixId = request.headers.get("svix-id");
  const svixTimestamp = request.headers.get("svix-timestamp");
  const svixSignature = request.headers.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  const body = await request.text();

  let event: ClerkUserEvent;
  try {
    const wh = new Webhook(WEBHOOK_SECRET);
    event = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as ClerkUserEvent;
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: userData } = event;
  const email = userData.email_addresses?.[0]?.email_address || "";
  const displayName = [userData.first_name, userData.last_name].filter(Boolean).join(" ") || userData.username || email.split("@")[0];

  if (event.type === "user.created" || event.type === "user.updated") {
    const { error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userData.id,
          email,
          display_name: displayName,
          avatar_url: userData.image_url,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      console.error("Clerk webhook profile upsert error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (event.type === "user.deleted") {
    // Cascade delete handled by FK constraints, just remove the profile
    const { error } = await supabase.from("profiles").delete().eq("id", userData.id);
    if (error) {
      console.error("Clerk webhook profile delete error:", error);
    }
  }

  return NextResponse.json({ success: true });
}
