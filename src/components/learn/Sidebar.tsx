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

export default function Sidebar({ sections, activePageId, completedPages, onSelectPage }: SidebarProps) {
  const allPages = sections.flatMap((s) => s.pages);
  const unlockedPages = new Set<string>();
  for (let i = 0; i < allPages.length; i++) {
    if (i === 0) { unlockedPages.add(allPages[i].id); }
    else if (completedPages.has(allPages[i - 1].id)) { unlockedPages.add(allPages[i].id); }
  }

  return (
    <aside
      className="w-[280px] shrink-0 h-[calc(100vh-105px)] overflow-y-auto hidden lg:block sticky top-[105px] transition-colors duration-300"
      style={{ background: "var(--l-bg-el)", borderRight: "1px solid var(--l-border)" }}
    >
      <div className="p-5 flex flex-col gap-1">
        <h3 className="text-[10px] font-semibold uppercase tracking-wider mb-3 px-2" style={{ color: "var(--l-text3)" }}>
          Contents
        </h3>

        {sections.map((section) => (
          <div key={section.id} className="mb-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider px-2 mb-1.5" style={{ color: "var(--l-concept-label)" }}>
              {section.title}
            </p>

            {section.pages.map((page) => {
              const isActive = activePageId === page.id;
              const isCompleted = completedPages.has(page.id);
              const isUnlocked = unlockedPages.has(page.id);

              return (
                <button
                  key={page.id}
                  onClick={() => isUnlocked && onSelectPage(page.id)}
                  disabled={!isUnlocked}
                  className="flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg transition-all text-[13px] leading-snug"
                  style={{
                    background: isActive ? "var(--l-concept-bg)" : undefined,
                    border: isActive ? "1px solid var(--l-concept-border)" : "1px solid transparent",
                    color: isActive ? "var(--l-text)" : isCompleted ? "var(--l-correct-text)" : isUnlocked ? "var(--l-text2)" : "var(--l-text4)",
                    fontWeight: isActive ? 500 : undefined,
                    cursor: isUnlocked ? "pointer" : "not-allowed",
                  }}
                >
                  <div className="shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4" style={{ color: "var(--l-correct-text)" }} />
                    ) : isUnlocked ? (
                      <Circle className="w-4 h-4" style={{ color: isActive ? "#818cf8" : "var(--l-text4)" }} />
                    ) : (
                      <Lock className="w-3.5 h-3.5" style={{ color: "var(--l-text4)" }} />
                    )}
                  </div>
                  <span className="flex-1 truncate">{page.title}</span>
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                    style={{
                      background: isActive ? "#6366f1" : "var(--l-bg-card)",
                      color: isActive ? "#fff" : "var(--l-text3)",
                    }}
                  >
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
