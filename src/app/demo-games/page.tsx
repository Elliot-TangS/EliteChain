"use client";

import React, { useState } from "react";
import MiniGameRenderer from "@/components/immersive/games/MiniGameRenderer";
import type { MiniGame } from "@/types/immersive-content";

// ── Test data for all new & enhanced games ──

const PIXEL_RUNNER_DATA: MiniGame = {
  type: "pixel_runner",
  prompt: "Collect the correct economic concepts!",
  items: [
    { text: "Supply & Demand", is_correct: true },
    { text: "Elasticity", is_correct: true },
    { text: "GDP", is_correct: true },
    { text: "Inflation", is_correct: true },
    { text: "Fiscal Policy", is_correct: true },
    { text: "Photosynthesis", is_correct: false },
    { text: "Mitosis", is_correct: false },
    { text: "Quantum Leap", is_correct: false },
    { text: "DNA Helix", is_correct: false },
    { text: "Tectonic Plates", is_correct: false },
  ],
  speed: 3,
};

const WORD_METEOR_DATA: MiniGame = {
  type: "word_meteor",
  prompt: "Defend against the meteor shower — catch only biology terms!",
  correct_words: [
    "Mitochondria",
    "Chromosome",
    "Enzyme",
    "Ribosome",
    "Nucleus",
    "Genome",
    "Protein",
    "Cell Membrane",
  ],
  wrong_words: [
    "Velocity",
    "Derivative",
    "Parliament",
    "Sonnet",
    "Capitalism",
    "Voltage",
    "Algorithm",
    "Treaty",
  ],
  lives: 3,
};

const KNOWLEDGE_MAZE_DATA: MiniGame = {
  type: "knowledge_maze",
  prompt: "Navigate the maze of Computer Science knowledge!",
  questions: [
    {
      question: "What data structure uses FIFO ordering?",
      options: ["Stack", "Queue", "Tree", "Graph"],
      correct: 1,
      hint: "Think about waiting in line...",
    },
    {
      question: "What is the time complexity of binary search?",
      options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
      correct: 2,
      hint: "It halves the search space each step",
    },
    {
      question: "Which sorting algorithm has O(n log n) average case?",
      options: ["Bubble Sort", "Merge Sort", "Selection Sort", "Insertion Sort"],
      correct: 1,
    },
    {
      question: "What does HTTP stand for?",
      options: [
        "HyperText Transfer Protocol",
        "High Tech Transfer Process",
        "HyperText Transmission Protocol",
        "Home Tool Transfer Protocol",
      ],
      correct: 0,
    },
    {
      question: "What is a primary key in a database?",
      options: [
        "The first column",
        "A unique identifier for each record",
        "The most important data",
        "An encryption key",
      ],
      correct: 1,
      hint: "It uniquely identifies each row",
    },
  ],
  grid_size: 5,
};

const BOSS_BATTLE_DATA: MiniGame = {
  type: "boss_battle",
  prompt: "Defeat the Physics Guardian!",
  boss_name: "Lord Newton",
  boss_hp: 60,
  questions: [
    {
      question: "What is Newton's First Law also known as?",
      options: ["Law of Gravity", "Law of Inertia", "Law of Acceleration", "Law of Reaction"],
      correct: 1,
      damage: 15,
    },
    {
      question: "F = ma represents which of Newton's laws?",
      options: ["First Law", "Second Law", "Third Law", "Law of Gravitation"],
      correct: 1,
      damage: 15,
    },
    {
      question: "What is the SI unit of force?",
      options: ["Joule", "Watt", "Newton", "Pascal"],
      correct: 2,
      damage: 15,
    },
    {
      question: "Which law states 'every action has an equal and opposite reaction'?",
      options: ["First Law", "Second Law", "Third Law", "Conservation of Energy"],
      correct: 2,
      damage: 20,
    },
    {
      question: "What force keeps planets in orbit?",
      options: ["Electromagnetic", "Nuclear", "Gravitational", "Friction"],
      correct: 2,
      damage: 20,
    },
  ],
};

const SCENARIO_MULTI_DATA: MiniGame & { scenarios: unknown[] } = {
  type: "scenario_simulator",
  prompt: "Navigate the Startup Dilemma — Multi-step Scenario",
  scenario: "",
  choices: [],
  debrief: "Great work! Building a startup requires balancing speed, quality, and team morale. Every decision has trade-offs.",
  scenarios: [
    {
      situation: "Your startup just received seed funding. You have 18 months of runway. Your MVP is getting some traction with 500 daily users, but churn is high at 40%.",
      question: "What should be your first priority?",
      choices: [
        {
          text: "Focus on acquiring more users through aggressive marketing",
          outcome: "You burn through cash quickly. More users come, but they also churn at 40%. Revenue stays flat.",
          is_best: false,
          feedback: "Growing a leaky bucket doesn't solve the underlying problem.",
        },
        {
          text: "Analyze churn data and improve retention first",
          outcome: "You discover key friction points. After fixing them, churn drops to 15%. Organic growth starts picking up.",
          is_best: true,
          feedback: "Fixing retention before scaling is the foundation of sustainable growth.",
        },
        {
          text: "Pivot to a different product entirely",
          outcome: "You reset progress to zero. Team morale drops. By the time the new product launches, you only have 8 months left.",
          is_best: false,
          feedback: "Pivoting without data suggests panic, not strategy.",
        },
      ],
    },
    {
      situation: "After improving retention, your product is growing steadily. A large enterprise client approaches you, offering a $200K contract — but they want significant custom features.",
      question: "How do you respond?",
      choices: [
        {
          text: "Accept the contract and build all custom features",
          outcome: "The $200K helps runway, but the custom work takes 4 months and alienates your core users.",
          is_best: false,
          feedback: "Enterprise distractions can kill startups that haven't found PMF.",
        },
        {
          text: "Negotiate to build only features that overlap with your roadmap",
          outcome: "The client agrees to $120K for a subset. You build features that benefit all users. Win-win.",
          is_best: true,
          feedback: "Finding alignment between enterprise needs and product vision is the sweet spot.",
        },
        {
          text: "Decline the contract entirely",
          outcome: "You maintain focus, but miss out on revenue and a potential reference client.",
          is_best: false,
          feedback: "Completely refusing enterprise interest may be too rigid.",
        },
      ],
    },
    {
      situation: "Your team is now 8 people. Two key engineers are showing signs of burnout after 3 months of intense sprints. A critical feature launch is 2 weeks away.",
      question: "What do you do?",
      choices: [
        {
          text: "Push through — the launch deadline is critical",
          outcome: "The feature ships on time, but one engineer quits. Hiring a replacement takes 3 months.",
          is_best: false,
          feedback: "Short-term shipping speed isn't worth losing talent.",
        },
        {
          text: "Delay the launch by 2 weeks and give the team a break",
          outcome: "The team comes back refreshed. They find and fix bugs they would have missed. The launch goes smoothly.",
          is_best: true,
          feedback: "Sustainable pace produces better output than crunch.",
        },
        {
          text: "Hire contractors to cover the gap",
          outcome: "Onboarding contractors takes time and adds complexity. Quality issues arise from unfamiliar codebase.",
          is_best: false,
          feedback: "Contractors can't ramp up on a complex codebase in 2 weeks.",
        },
      ],
    },
  ],
};

const GAMES: { id: string; title: string; icon: string; data: MiniGame; description: string }[] = [
  {
    id: "pixel-runner",
    title: "Pixel Runner",
    icon: "🎮",
    data: PIXEL_RUNNER_DATA,
    description: "Canvas pixel-art collecting game — move your cursor to catch correct knowledge items!",
  },
  {
    id: "word-meteor",
    title: "Word Meteor",
    icon: "🌠",
    data: WORD_METEOR_DATA,
    description: "Click falling correct terms before they hit the defense line. Avoid wrong ones!",
  },
  {
    id: "knowledge-maze",
    title: "Knowledge Maze",
    icon: "🏰",
    data: KNOWLEDGE_MAZE_DATA,
    description: "Navigate a fog-of-war maze, answering questions at each gate. Use arrow keys or click to move.",
  },
  {
    id: "boss-battle",
    title: "Boss Battle (Enhanced)",
    icon: "⚔️",
    data: BOSS_BATTLE_DATA,
    description: "Enhanced with combo counter, screen shake, boss taunts, and damage multiplier!",
  },
  {
    id: "scenario-multi",
    title: "Multi-Step Scenario",
    icon: "📖",
    data: SCENARIO_MULTI_DATA as unknown as MiniGame,
    description: "Enhanced scenario simulator with multi-step narrative flow, progress tracking, and results.",
  },
];

export default function DemoGamesPage() {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [completedGames, setCompletedGames] = useState<Set<string>>(new Set());

  const handleComplete = (gameId: string) => {
    setCompletedGames((prev) => new Set(prev).add(gameId));
  };

  return (
    <div data-learn-theme="dark" className="min-h-screen" style={{ background: "#0A0A0B" }}>
      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-2" style={{ color: "rgba(255,255,255,0.9)", fontFamily: "var(--font-display)" }}>
            AI Study Games Demo
          </h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
            Explore interactive learning games, quiz mechanics, and game-based study experiences inside EliteChain.
          </p>
        </div>

        {/* Game selector */}
        {!activeGame && (
          <div className="grid gap-3">
            {GAMES.map((game) => (
              <button
                key={game.id}
                onClick={() => setActiveGame(game.id)}
                className="w-full text-left p-5 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01]"
                style={{
                  background: completedGames.has(game.id) ? "rgba(78,205,196,0.06)" : "rgba(255,255,255,0.03)",
                  borderColor: completedGames.has(game.id) ? "rgba(78,205,196,0.2)" : "rgba(255,255,255,0.06)",
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{game.icon}</span>
                  <div className="flex-1">
                    <h3 className="text-base font-bold" style={{ color: "rgba(255,255,255,0.9)" }}>
                      {game.title}
                      {completedGames.has(game.id) && (
                        <span className="ml-2 text-xs font-normal" style={{ color: "#4ECDC4" }}>
                          ✓ Completed
                        </span>
                      )}
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>
                      {game.description}
                    </p>
                  </div>
                  <span style={{ color: "rgba(255,255,255,0.3)" }}>→</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Active game */}
        {activeGame && (
          <div>
            <button
              onClick={() => setActiveGame(null)}
              className="flex items-center gap-2 text-sm mb-4 cursor-pointer transition-colors"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              ← Back to game list
            </button>

            {GAMES.filter((g) => g.id === activeGame).map((game) => (
              <MiniGameRenderer
                key={game.id}
                game={game.data}
                onComplete={() => handleComplete(game.id)}
              />
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12 pt-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
            EliteChain — Visual Games Demo
          </p>
        </div>
      </div>
    </div>
  );
}
