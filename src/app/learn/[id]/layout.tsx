import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  if (id === "demo") {
    return createPageMetadata({
      title: "Interactive AI Lesson Demo",
      description:
        "Try an EliteChain demo lesson with immersive reading, audio, quizzes, and interactive study content generated from a PDF.",
      path: "/learn/demo",
      keywords: [
        "AI lesson demo",
        "interactive study guide demo",
        "PDF learning demo",
      ],
    });
  }

  return createPageMetadata({
    title: "Learning Workspace",
    description: "Private learning workspace generated from your uploaded PDFs.",
    index: false,
  });
}

export default function LearnLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
