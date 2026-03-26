import type { Metadata } from "next";
import React from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { auth, currentUser } from "@clerk/nextjs/server";
import SettingsShell from "@/components/settings/SettingsShell";
import { reconstructCategories } from "@/lib/interests";
import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "Settings",
  description: "Private account and learning preference settings inside EliteChain.",
  path: "/settings",
  index: false,
});

export default async function SettingsPage() {
  const { userId } = await auth();
  const user = await currentUser();
  const supabase = createAdminClient();

  let kysData = {
    education_level: "",
    learning_goal: "",
    preferred_modes: [] as string[],
    interests: [] as string[],
    interest_categories: {} as Record<string, string[]>,
  };

  if (userId) {
    const { data } = await supabase
      .from("kys_profiles")
      .select("education_level, learning_goal, preferred_modes, interests, interest_categories")
      .eq("user_id", userId)
      .maybeSingle();

    if (data) {
      const flatInterests = Array.isArray(data.interests) ? data.interests : [];
      const rawCategories = (data.interest_categories as Record<string, string[]>) ?? {};
      // Backward compat: reconstruct categories from flat interests if empty
      const hasCategories = Object.keys(rawCategories).length > 0;

      kysData = {
        education_level: data.education_level ?? "",
        learning_goal: data.learning_goal ?? "",
        preferred_modes: Array.isArray(data.preferred_modes) ? data.preferred_modes : [],
        interests: flatInterests,
        interest_categories: hasCategories ? rawCategories : reconstructCategories(flatInterests),
      };
    }
  }

  const displayName = user?.firstName || user?.username || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "User";
  const email = user?.emailAddresses?.[0]?.emailAddress || "";

  return (
    <main className="min-h-screen font-sans" style={{ background: "var(--a-bg)" }}>
      <SettingsShell displayName={displayName} email={email} kysData={kysData} />
    </main>
  );
}
