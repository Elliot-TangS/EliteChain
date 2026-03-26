"use client";

import React from "react";
import type { ImmersiveContent, Section } from "@/types/immersive-content";
import type { LearningPage } from "@/lib/pages";
import type { SidebarSection } from "@/components/learn/Sidebar";
import PageRenderer from "./PageRenderer";

interface ImmersiveTextProps {
  content: ImmersiveContent;
  sidebarSections: SidebarSection[];
  activePageId: string;
  completedPages: Set<string>;
  onGateComplete: (pageId: string) => void;
  onNextPage: () => void;
  pageImages?: Record<number, string>;
}

export default function ImmersiveText({
  content,
  sidebarSections,
  activePageId,
  completedPages,
  onGateComplete,
  onNextPage,
  pageImages,
}: ImmersiveTextProps) {
  // Find the active page and its parent section
  let activePage: LearningPage | null = null;
  let parentSection: Section | null = null;
  let isFirstPageInSection = false;
  let isLastPage = false;

  const allPages = sidebarSections.flatMap((s) => s.pages);
  const activePageGlobalIndex = allPages.findIndex((p) => p.id === activePageId);

  for (let sIdx = 0; sIdx < sidebarSections.length; sIdx++) {
    const sSection = sidebarSections[sIdx];
    const pageIndex = sSection.pages.findIndex((p) => p.id === activePageId);
    if (pageIndex >= 0) {
      activePage = sSection.pages[pageIndex];
      // Match by index since sidebar section IDs may be deduplicated
      parentSection = content.sections[sIdx] || null;
      isFirstPageInSection = pageIndex === 0;
      isLastPage = activePageGlobalIndex === allPages.length - 1;
      break;
    }
  }

  if (!activePage || !parentSection) {
    return null;
  }

  return (
    <PageRenderer
      key={activePage.id}
      page={activePage}
      sectionTitle={parentSection.title}
      learningObjectives={isFirstPageInSection ? parentSection.learning_objectives : undefined}
      isFirstPage={isFirstPageInSection}
      isCompleted={completedPages.has(activePage.id)}
      isNextLocked={false}
      isLastPage={isLastPage}
      onGateComplete={() => onGateComplete(activePage!.id)}
      onNextPage={onNextPage}
      pageImages={pageImages}
    />
  );
}
