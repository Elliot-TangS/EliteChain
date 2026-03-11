"use client";

import React from "react";
import type { MiniGame } from "@/types/immersive-content";
import TapToReveal from "./TapToReveal";
import FillInBlank from "./FillInBlank";
import QuickPoll from "./QuickPoll";
import SliderGuess from "./SliderGuess";
import SpotTheError from "./SpotTheError";

interface MiniGameRendererProps {
  game: MiniGame;
  onComplete?: () => void;
}

export default function MiniGameRenderer({ game, onComplete }: MiniGameRendererProps) {
  switch (game.type) {
    case "tap_to_reveal":
      return <TapToReveal data={game} onComplete={onComplete} />;
    case "fill_in_blank":
      return <FillInBlank data={game} onComplete={onComplete} />;
    case "quick_poll":
      return <QuickPoll data={game} onComplete={onComplete} />;
    case "slider_guess":
      return <SliderGuess data={game} onComplete={onComplete} />;
    case "spot_the_error":
      return <SpotTheError data={game} onComplete={onComplete} />;
    case "drag_to_sort":
    case "match_pairs":
    case "type_racer":
      // P1/P2 — placeholder
      return (
        <div className="my-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200 p-6 text-center">
          <p className="text-gray-400 text-sm font-medium">
            🎮 {game.type.replace(/_/g, " ")} — coming soon
          </p>
        </div>
      );
    default:
      return null;
  }
}
