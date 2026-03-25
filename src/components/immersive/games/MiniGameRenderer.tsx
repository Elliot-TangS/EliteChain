"use client";

import React from "react";
import type { MiniGame } from "@/types/immersive-content";
import TapToReveal from "./TapToReveal";
import FillInBlank from "./FillInBlank";
import QuickPoll from "./QuickPoll";
import SliderGuess from "./SliderGuess";
import SpotTheError from "./SpotTheError";
import SwipeToLearn from "./SwipeToLearn";
import BubblePop from "./BubblePop";
import MatchPairsGame from "./MatchPairsGame";
import DragToSortGame from "./DragToSortGame";
import TypeRacerGame from "./TypeRacerGame";
import MemoryMatchGame from "./MemoryMatchGame";
import FlashcardSprintGame from "./FlashcardSprintGame";
import CauseEffectChainGame from "./CauseEffectChainGame";
import ScenarioSimulatorGame from "./ScenarioSimulatorGame";
import DailyChallengeGame from "./DailyChallengeGame";
import BossBattleGame from "./BossBattleGame";
import DebateModeGame from "./DebateModeGame";
import VennDiagramGame from "./VennDiagramGame";
import BuildTheConceptGame from "./BuildTheConceptGame";
import TimelineBuilderGame from "./TimelineBuilderGame";
import ChallengeAFriendGame from "./ChallengeAFriendGame";
import HotTakeGame from "./HotTakeGame";
import BreathingBreakGame from "./BreathingBreakGame";
import MicroStory from "./MicroStory";
import Categorize from "./Categorize";
import SpeedRound from "./SpeedRound";
import ConceptMapGame from "./ConceptMap";
import ExplainBack from "./ExplainBack";
import TeachAI from "./TeachAI";
import PixelRunnerGame from "./PixelRunnerGame";
import WordMeteorGame from "./WordMeteorGame";
import KnowledgeMazeGame from "./KnowledgeMazeGame";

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
    case "swipe_to_learn":
      return <SwipeToLearn data={game} onComplete={onComplete} />;
    case "bubble_pop":
      return <BubblePop data={game} onComplete={onComplete} />;
    case "match_pairs":
      return <MatchPairsGame data={game} onComplete={onComplete} />;
    case "drag_to_sort":
      return <DragToSortGame data={game} onComplete={onComplete} />;
    case "type_racer":
      return <TypeRacerGame data={game} onComplete={onComplete} />;
    case "memory_match":
      return <MemoryMatchGame data={game} onComplete={onComplete} />;
    case "flashcard_sprint":
      return <FlashcardSprintGame data={game} onComplete={onComplete} />;
    case "cause_effect_chain":
      return <CauseEffectChainGame data={game} onComplete={onComplete} />;
    case "scenario_simulator":
      return <ScenarioSimulatorGame data={game} onComplete={onComplete} />;
    case "daily_challenge":
      return <DailyChallengeGame data={game} onComplete={onComplete} />;
    case "boss_battle":
      return <BossBattleGame data={game} onComplete={onComplete} />;
    case "debate_mode":
      return <DebateModeGame data={game} onComplete={onComplete} />;
    case "venn_diagram":
      return <VennDiagramGame data={game} onComplete={onComplete} />;
    case "build_the_concept":
      return <BuildTheConceptGame data={game} onComplete={onComplete} />;
    case "timeline_builder":
      return <TimelineBuilderGame data={game} onComplete={onComplete} />;
    case "challenge_a_friend":
      return <ChallengeAFriendGame data={game} onComplete={onComplete} />;
    case "hot_take":
      return <HotTakeGame data={game} onComplete={onComplete} />;
    case "breathing_break":
      return <BreathingBreakGame data={game} onComplete={onComplete} />;
    case "micro_story":
      return <MicroStory data={game} onComplete={onComplete} />;
    case "categorize":
      return <Categorize data={game} onComplete={onComplete} />;
    case "speed_round":
      return <SpeedRound data={game} onComplete={onComplete} />;
    case "concept_map":
      return <ConceptMapGame data={game} onComplete={onComplete} />;
    case "explain_back":
      return <ExplainBack data={game} onComplete={onComplete} />;
    case "teach_ai":
      return <TeachAI data={game} onComplete={onComplete} />;
    case "pixel_runner":
      return <PixelRunnerGame data={game} onComplete={onComplete} />;
    case "word_meteor":
      return <WordMeteorGame data={game} onComplete={onComplete} />;
    case "knowledge_maze":
      return <KnowledgeMazeGame data={game} onComplete={onComplete} />;
    default:
      return null;
  }
}