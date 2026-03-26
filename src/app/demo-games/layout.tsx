import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "AI Study Games Demo",
  description:
    "Explore interactive study games, quiz mechanics, and game-based learning demos built into EliteChain's AI learning platform.",
  path: "/demo-games",
  keywords: [
    "study games demo",
    "educational games for students",
    "AI learning games",
    "interactive quiz demo",
  ],
});

export default function DemoGamesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
