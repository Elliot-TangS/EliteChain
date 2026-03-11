"use client";

import React from "react";
import { CheckCircle2, Circle, Lock } from "lucide-react";
import type { LearningPage } from "@/lib/pages";

export interface SidebarSection {
  id: string;
  title: string;
  pages: LearningPage[];
}

interface SidebarProps {
  sections: SidebarSection[];
  activePageId: string;
  completedPages: Set<string>;
  onSelectPage: (pageId: string) => void;
}

export default function Sidebar({
  sections,
  activePageId,
  completedPages,
  onSelectPage,
}: SidebarProps) {

  // Compute which pages are unlocked
  const allPages = sections.flatMap((s) => s.pages);
  const unlockedPages = new Set<string>();
  for (let i = 0; i < allPages.length; i++) {
    const pageId = allPages[i].id;
    if (i === 0) {
      unlockedPages.add(pageId); // First page always unlocked
    } else {
      const prevId = allPages[i - 1].id;
      if (completedPages.has(prevId)) {
        unlockedPages.add(pageId);
      }
    }
  }

  return (
    <aside className="w-[280px] shrink-0 h-[calc(100vh-113px)] bg-white border-r border-gray-200 overflow-y-auto hidden lg:block sticky top-[113px]">
      <div className="p-5 flex flex-col gap-1">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-2">
          Table of Contents
        </h3>

        {sections.map((section) => (
          <div key={section.id} className="mb-4">
            {/* Section header */}
            <p className="text-[11px] font-bold text-brand-coral-500 uppercase tracking-wider px-2 mb-1.5">
              {section.title}
            </p>

            {/* Pages within section */}
            {section.pages.map((page) => {
              const isActive = activePageId === page.id;
              const isCompleted = completedPages.has(page.id);
              const isUnlocked = unlockedPages.has(page.id);

              return (
                <button
                  key={page.id}
                  onClick={() => isUnlocked && onSelectPage(page.id)}
                  disabled={!isUnlocked}
                  className={`
                    flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg transition-all text-[13px] leading-snug
                    ${isActive
                      ? "bg-orange-50 border border-brand-coral-200 font-semibold text-text-dark"
                      : isCompleted
                      ? "text-green-700 hover:bg-green-50"
                      : isUnlocked
                      ? "text-text-gray hover:bg-gray-50 cursor-pointer"
                      : "text-gray-300 cursor-not-allowed"
                    }
                  `}
                >
                  {/* Status icon */}
                  <div className="shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : isUnlocked ? (
                      <Circle className={`w-4 h-4 ${isActive ? "text-brand-coral-500" : "text-gray-300"}`} />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-gray-300" />
                    )}
                  </div>

                  {/* Page title */}
                  <span className="flex-1 truncate">{page.title}</span>

                  {/* Step number badge */}
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    isActive ? "bg-brand-coral-500 text-white" : "bg-gray-100 text-gray-400"
                  }`}>
                    {page.pageIndex + 1}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </aside>
  );
}
