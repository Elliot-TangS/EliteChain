"use client";

import React from "react";
import type { ContentBlock } from "@/types/immersive-content";
import Paragraph from "./Paragraph";
import KeyConceptCard from "./KeyConceptCard";
import AnalogyBlock from "./AnalogyBlock";
import ImageBlock from "./ImageBlock";
import PdfImage from "./PdfImage";
import Callout from "./Callout";
import MiniGameRenderer from "./games/MiniGameRenderer";

interface BlockRendererProps {
  block: ContentBlock;
  pageImages?: Record<number, string>;
  onInteractiveComplete?: () => void;
}

export default function BlockRenderer({ block, pageImages, onInteractiveComplete }: BlockRendererProps) {
  switch (block.type) {
    case "paragraph":
      return <Paragraph text={block.text} />;
    case "key_concept":
      return <KeyConceptCard term={block.term} definition={block.definition} />;
    case "analogy":
      return <AnalogyBlock text={block.text} interestTag={block.interest_tag} />;
    case "image_placeholder":
      return <ImageBlock description={block.description} />;
    case "pdf_image":
      return <PdfImage page={block.page} caption={block.caption} pageImages={pageImages} />;
    case "callout":
      return <Callout style={block.style} text={block.text} />;
    case "interactive":
      return <MiniGameRenderer game={block.game} onComplete={onInteractiveComplete} />;
    default:
      return null;
  }
}
