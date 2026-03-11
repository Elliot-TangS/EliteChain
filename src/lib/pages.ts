import type { ContentBlock } from "@/types/immersive-content";

/**
 * A "Page" is a small learning step within a section.
 * Each page has 1-3 content blocks and optionally ends with an interactive gate.
 */
export interface LearningPage {
  id: string;
  pageIndex: number;
  title: string;          // Short label like "Concept: GDP" or "Interactive: Quick Poll"
  blocks: ContentBlock[];
  hasGate: boolean;       // true if the last block is an interactive (must complete to proceed)
  isQuizPage: boolean;    // true if this is the final quiz page for the section
}

/**
 * Split a section's blocks into discrete learning pages.
 * Logic: group blocks, splitting at every `interactive` block.
 * Each interactive becomes the last block of its page (the "gate").
 */
export function splitIntoPages(
  blocks: ContentBlock[],
  sectionId: string
): LearningPage[] {
  const pages: LearningPage[] = [];
  let currentBlocks: ContentBlock[] = [];
  let pageCount = 0;

  for (const block of blocks) {
    currentBlocks.push(block);

    // Split at every interactive block
    if (block.type === "interactive") {
      pageCount++;
      pages.push({
        id: `${sectionId}-p${pageCount}`,
        pageIndex: pageCount - 1,
        title: derivePageTitle(currentBlocks, pageCount),
        blocks: [...currentBlocks],
        hasGate: true,
        isQuizPage: false,
      });
      currentBlocks = [];
    }
  }

  // Remaining blocks become the last page (no gate)
  if (currentBlocks.length > 0) {
    pageCount++;
    pages.push({
      id: `${sectionId}-p${pageCount}`,
      pageIndex: pageCount - 1,
      title: derivePageTitle(currentBlocks, pageCount),
      blocks: [...currentBlocks],
      hasGate: false,
      isQuizPage: false,
    });
  }

  return pages;
}

/**
 * Derive a short title for a page based on its content blocks.
 */
function derivePageTitle(blocks: ContentBlock[], pageNum: number): string {
  // Look for a key_concept block first
  const concept = blocks.find((b) => b.type === "key_concept");
  if (concept && concept.type === "key_concept") {
    return concept.term;
  }

  // Look for an interactive block
  const interactive = blocks.find((b) => b.type === "interactive");
  if (interactive && interactive.type === "interactive") {
    const gameLabels: Record<string, string> = {
      tap_to_reveal: "🃏 Tap to Reveal",
      fill_in_blank: "✏️ Fill in the Blank",
      quick_poll: "💬 Quick Poll",
      slider_guess: "🎯 Slider Guess",
      spot_the_error: "🔍 Spot the Error",
      drag_to_sort: "📦 Drag to Sort",
      match_pairs: "🔗 Match Pairs",
      type_racer: "⌨️ Type Racer",
    };
    return gameLabels[interactive.game.type] || `Step ${pageNum}`;
  }

  // Use first paragraph text (abridged)
  const para = blocks.find((b) => b.type === "paragraph");
  if (para && para.type === "paragraph") {
    // Extract first sentence or first 30 chars
    const text = para.text.replace(/\*\*/g, "").replace(/__/g, "");
    const firstSentence = text.split(/[.!?]/)[0];
    return firstSentence.length > 35
      ? firstSentence.slice(0, 35) + "..."
      : firstSentence || `Step ${pageNum}`;
  }

  return `Step ${pageNum}`;
}
