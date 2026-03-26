"use client";

import React, { useState, useEffect, useCallback, useMemo, use } from "react";
import { LearnThemeProvider } from "@/lib/learn-theme";
import TopNavTabs, { TabType } from "@/components/learn/TopNavTabs";
import Sidebar, { SidebarSection } from "@/components/learn/Sidebar";
import ImmersiveText from "@/components/learn/ImmersiveText";
import SlidesNarration from "@/components/learn/SlidesNarration";
import AudioLesson from "@/components/learn/AudioLesson";
import MindmapView from "@/components/learn/MindmapView";
import SourceView from "@/components/learn/SourceView";
import QuizModal from "@/components/quiz/QuizModal";
import { mockImmersiveContent } from "@/data/mock-immersive";
import type { ImmersiveContent, Section, QuizSet } from "@/types/immersive-content";
import { splitIntoPages } from "@/lib/pages";
import { Loader2 } from "lucide-react";

export default function LearnPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: pdfId } = use(params);
  const [activeTab, setActiveTab] = useState<TabType>("text");
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<QuizSet | null>(null);
  const [activeQuizSectionId, setActiveQuizSectionId] = useState<string>("");
  const [content, setContent] = useState<ImmersiveContent | null>(null);
  const [loadingState, setLoadingState] = useState<"loading" | "loaded" | "error">("loading");
  const [generatingChapters, setGeneratingChapters] = useState<Set<number>>(new Set());
  const [pageImages, setPageImages] = useState<Record<number, string>>({});

  // Page-level state
  const [activePageId, setActivePageId] = useState("");
  const [completedPages, setCompletedPages] = useState<Set<string>>(new Set());

  // Keep track of placeholder chapter titles for generating state
  const [placeholderChapters, setPlaceholderChapters] = useState<{ id: string; title: string }[]>([]);

  // Chapters data for slides/audio generation
  const [chaptersData, setChaptersData] = useState<{ index: number; title: string; text: string }[] | null>(null);

  // Restore completed pages from DB on mount
  useEffect(() => {
    if (pdfId === "demo") return;
    fetch(`/api/progress/${pdfId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.completedPages?.length) {
          setCompletedPages(new Set(data.completedPages));
        }
      })
      .catch(() => {});
  }, [pdfId]);

  // Load chapters from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem("chapters");
    if (stored) {
      try {
        setChaptersData(JSON.parse(stored));
      } catch { /* ignore */ }
    }
  }, []);

  // Build sidebar sections from content using splitIntoPages
  const sidebarSections: SidebarSection[] = useMemo(() => {
    if (!content) {
      // Show placeholder sections while generating
      return placeholderChapters.map((ch) => ({
        id: ch.id,
        title: ch.title,
        pages: [],
      }));
    }

    // Deduplicate section IDs by appending index when collisions exist
    const seenIds = new Set<string>();
    return content.sections.map((section, idx) => {
      let sectionId = section.id;
      if (seenIds.has(sectionId)) {
        sectionId = `${sectionId}_${idx}`;
      }
      seenIds.add(sectionId);

      const pages = splitIntoPages(section.blocks, sectionId);

      // Add quiz page at the end if the section has a quiz
      if (section.end_quiz && section.end_quiz.questions.length > 0) {
        pages.push({
          id: `${sectionId}-quiz`,
          pageIndex: pages.length,
          title: "📝 Chapter Quiz",
          blocks: [],
          hasGate: false,
          isQuizPage: true,
        });
      }

      return {
        id: sectionId,
        title: section.title,
        pages,
      };
    });
  }, [content, placeholderChapters]);

  // Set initial active page — jump to first uncompleted page if progress was restored
  useEffect(() => {
    const allPages = sidebarSections.flatMap((s) => s.pages);
    if (allPages.length > 0 && !activePageId) {
      const firstUncompleted = allPages.find((p) => !completedPages.has(p.id));
      setActivePageId(firstUncompleted?.id || allPages[0].id);
    }
  }, [sidebarSections, activePageId, completedPages]);

  // Load content from API or fall back to mock
  const loadContent = useCallback(async () => {
    if (pdfId === "demo") {
      setContent(mockImmersiveContent);
      setLoadingState("loaded");
      return;
    }

    try {
      const res = await fetch(`/api/content/${pdfId}`);
      const data = await res.json();

      if (!res.ok || !data.sections || data.sections.length === 0) {
        const storedChapters = sessionStorage.getItem("chapters");
        if (storedChapters) {
          const chaptersData = JSON.parse(storedChapters);
          setPlaceholderChapters(
            chaptersData.map((ch: { title: string }, i: number) => ({
              id: `ch-${i}`,
              title: ch.title,
            }))
          );
          generateMissingSections(chaptersData, pdfId);
        }
        setLoadingState("loaded");
        return;
      }

      const sections: Section[] = data.sections.map(
        (item: { section: Section; chapter_index: number }) => item.section
      );

      setContent({
        title: sections[0]?.title || "Your Learning Material",
        sections,
      });
      setLoadingState("loaded");
    } catch (err) {
      console.error("Failed to load content:", err);
      setContent(mockImmersiveContent);
      setLoadingState("loaded");
    }
  }, [pdfId]);

  const generateMissingSections = async (
    chaptersData: { index: number; title: string; text: string }[],
    currentPdfId: string
  ) => {
    for (let i = 0; i < chaptersData.length; i++) {
      setGeneratingChapters((prev) => new Set(prev).add(i));

      try {
        const res = await fetch("/api/generate/section", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pdf_id: currentPdfId,
            chapter_index: i,
            chapter_text: chaptersData[i].text,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.section) {
            setContent((prev) => {
              const newSection = data.section as Section;
              if (!prev) {
                return {
                  title: newSection.title || "Your Learning Material",
                  sections: [newSection],
                };
              }
              const existing = prev.sections.findIndex(
                (s) => s.id === newSection.id
              );
              const newSections =
                existing >= 0
                  ? prev.sections.map((s, idx) =>
                      idx === existing ? newSection : s
                    )
                  : [...prev.sections, newSection];

              return { ...prev, sections: newSections };
            });
          }
        }
      } catch (err) {
        console.warn(`Failed to generate section ${i}:`, err);
      }

      setGeneratingChapters((prev) => {
        const next = new Set(prev);
        next.delete(i);
        return next;
      });
    }
  };

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  // Load page images from sessionStorage
  useEffect(() => {
    const loadPageImages = () => {
      const stored = sessionStorage.getItem("page_images");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setPageImages(parsed);
        } catch { /* ignore parse errors */ }
      }
    };

    loadPageImages();
    const interval = setInterval(loadPageImages, 3000);
    const timeout = setTimeout(() => clearInterval(interval), 30000);
    return () => { clearInterval(interval); clearTimeout(timeout); };
  }, []);

  // Persist page completion to DB (fire-and-forget)
  const savePageProgress = useCallback((pageId: string) => {
    if (pdfId === "demo") return;
    // Find which section this page belongs to
    const section = sidebarSections.find((s) => s.pages.some((p) => p.id === pageId));
    const sectionId = section?.id || "unknown";
    fetch("/api/progress/page", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pdfId, pageId, sectionId }),
    }).catch(() => {});
  }, [pdfId, sidebarSections]);

  const handleGateComplete = (pageId: string) => {
    setCompletedPages((prev) => {
      const next = new Set(prev);
      next.add(pageId);
      return next;
    });
    savePageProgress(pageId);
  };

  const handleNextPage = () => {
    const allPages = sidebarSections.flatMap((s) => s.pages);
    const currentIndex = allPages.findIndex((p) => p.id === activePageId);

    // Mark current page as completed (for non-gated pages)
    setCompletedPages((prev) => {
      const next = new Set(prev);
      next.add(activePageId);
      return next;
    });
    savePageProgress(activePageId);

    if (currentIndex >= 0 && currentIndex < allPages.length - 1) {
      setActivePageId(allPages[currentIndex + 1].id);
    }
  };

  const handleSelectPage = (pageId: string) => {
    // Find the page
    const allPages = sidebarSections.flatMap((s) => s.pages);
    const page = allPages.find((p) => p.id === pageId);
    if (!page) return;

    // Check if it's a quiz page
    if (page.isQuizPage) {
      // Find the parent section by index and start quiz
      for (let i = 0; i < sidebarSections.length; i++) {
        if (sidebarSections[i].pages.some((p) => p.id === pageId)) {
          const section = content?.sections[i];
          if (section) {
            setActiveQuiz(section.end_quiz);
            setActiveQuizSectionId(sidebarSections[i].id);
            setIsQuizOpen(true);
          }
          break;
        }
      }
      return;
    }

    setActivePageId(pageId);
  };

  const handleQuizClose = () => {
    setIsQuizOpen(false);
    setActiveQuiz(null);

    // Mark the quiz page as completed by finding which section's quiz matches
    for (let i = 0; i < sidebarSections.length; i++) {
      const section = content?.sections[i];
      if (section && section.end_quiz === activeQuiz) {
        const quizPage = sidebarSections[i].pages.find((p) => p.isQuizPage);
        if (quizPage) {
          setCompletedPages((prev) => {
            const next = new Set(prev);
            next.add(quizPage.id);
            return next;
          });
        }
        break;
      }
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "source":
        return <SourceView pdfId={pdfId} />;
      case "text": {
        if (loadingState === "loading") {
          return (
            <div className="w-full max-w-3xl mx-auto px-6 py-16 flex flex-col items-center gap-4">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: "var(--l-text3)" }} />
              <p className="font-medium" style={{ color: "var(--l-text3)" }}>Loading your learning experience...</p>
            </div>
          );
        }

        // Check if active page belongs to a generating chapter
        const activeSidebarSection = sidebarSections.find((s) =>
          s.pages.some((p) => p.id === activePageId)
        );
        const chapterIndex = sidebarSections.indexOf(activeSidebarSection!);
        const isGenerating = generatingChapters.has(chapterIndex);
        const hasNoPages = activeSidebarSection && activeSidebarSection.pages.length === 0;

        if (isGenerating || hasNoPages) {
          return (
            <div className="w-full max-w-3xl mx-auto px-6 py-16">
              <div className="space-y-6 animate-pulse">
                <div className="h-8 bg-white/[0.04] rounded-lg w-3/4" />
                <div className="bg-white/[0.03] rounded-xl p-5 border border-white/[0.06]">
                  <div className="h-4 bg-white/[0.04] rounded w-1/3 mb-3" />
                  <div className="space-y-2">
                    <div className="h-3 bg-white/[0.04] rounded w-full" />
                    <div className="h-3 bg-white/[0.04] rounded w-5/6" />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="h-4 bg-white/[0.04] rounded w-full" />
                  <div className="h-4 bg-white/[0.04] rounded w-5/6" />
                  <div className="h-4 bg-white/[0.04] rounded w-4/5" />
                </div>
                <div className="bg-white/[0.03] rounded-2xl p-6 border border-white/[0.06]">
                  <div className="h-4 bg-white/[0.04] rounded w-2/3 mb-3" />
                  <div className="grid grid-cols-3 gap-3">
                    <div className="h-24 bg-white/[0.04] rounded-xl" />
                    <div className="h-24 bg-white/[0.04] rounded-xl" />
                    <div className="h-24 bg-white/[0.04] rounded-xl" />
                  </div>
                </div>
              </div>
              <p className="text-center text-indigo-400 font-medium mt-8 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating this chapter...
              </p>
            </div>
          );
        }

        // Check if active page is a quiz page
        const activePage = sidebarSections
          .flatMap((s) => s.pages)
          .find((p) => p.id === activePageId);

        if (activePage?.isQuizPage) {
          // Find parent section for quiz by index
          for (let sIdx = 0; sIdx < sidebarSections.length; sIdx++) {
            if (sidebarSections[sIdx].pages.some((p) => p.id === activePageId)) {
              const section = content?.sections[sIdx];
              if (section) {
                return (
                  <div className="w-full max-w-3xl mx-auto px-6 py-16 text-center">
                    <div className="rounded-2xl p-8" style={{ background: "var(--l-concept-bg)", border: "1px solid var(--l-concept-border)" }}>
                      <h3 className="text-2xl font-bold mb-2" style={{ color: "var(--l-text)" }}>
                        {section.end_quiz.title}
                      </h3>
                      <p className="mb-1" style={{ color: "var(--l-text2)" }}>
                        You&apos;ve finished this section.
                      </p>
                      <p className="mb-6" style={{ color: "var(--l-text2)" }}>
                        Test your understanding with a quick quiz.
                      </p>
                      <div className="flex items-center justify-center gap-6 text-sm font-medium mb-6" style={{ color: "var(--l-text3)" }}>
                        <span>{section.end_quiz.questions.length} questions</span>
                        <span>~2 min</span>
                        <span>Up to {section.end_quiz.questions.reduce((sum, q) => sum + q.points, 0)} pts</span>
                      </div>
                      <button
                        onClick={() => {
                          setActiveQuiz(section.end_quiz);
                          setActiveQuizSectionId(sidebarSections[sIdx].id);
                          setIsQuizOpen(true);
                        }}
                        className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-medium px-8 py-3.5 rounded-full hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] transition-all active:scale-95"
                      >
                        Start Quiz
                      </button>
                    </div>
                  </div>
                );
              }
            }
          }
        }

        if (content) {
          return (
            <ImmersiveText
              content={content}
              sidebarSections={sidebarSections}
              activePageId={activePageId}
              completedPages={completedPages}
              onGateComplete={handleGateComplete}
              onNextPage={handleNextPage}
              pageImages={pageImages}
            />
          );
        }

        return null;
      }
      case "slides":
        return <SlidesNarration pdfId={pdfId} chapters={chaptersData ?? undefined} />;
      case "audio":
        return <AudioLesson pdfId={pdfId} chapters={chaptersData ?? undefined} />;
      case "mindmap":
        return (
          <MindmapView
            content={content}
            completedPages={completedPages}
            onNavigate={(sectionIndex) => {
              // Find the first page of the target section
              const section = sidebarSections[sectionIndex];
              if (section?.pages.length) {
                setActivePageId(section.pages[0].id);
                setActiveTab("text");
              }
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <LearnThemeProvider>
    <main className="h-screen w-full flex flex-col font-sans overflow-hidden" style={{ background: "var(--l-bg)" }}>
      <TopNavTabs activeTab={activeTab} setActiveTab={setActiveTab} documentTitle={content?.title} />

      <div className="flex-1 flex overflow-hidden">
        {activeTab === "text" && (
          <Sidebar
            sections={sidebarSections}
            activePageId={activePageId}
            completedPages={completedPages}
            onSelectPage={handleSelectPage}
          />
        )}

        <section
          className="flex-1 relative overflow-y-auto"
          style={{ background: activeTab === "mindmap" ? undefined : "var(--l-bg)" }}
        >
          {renderContent()}
        </section>
      </div>

      {isQuizOpen && activeQuiz && (
        <QuizModal quiz={activeQuiz} pdfId={pdfId} sectionId={activeQuizSectionId} onClose={handleQuizClose} />
      )}
    </main>
    </LearnThemeProvider>
  );
}
