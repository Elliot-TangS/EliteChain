"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playCorrect, playWrong, playComplete, playClick } from "@/lib/game-sounds";
import { spawnParticles, updateParticles, drawParticles, type Particle } from "@/lib/game-particles";
import { drawSkyBackground, drawPixelText } from "@/lib/pixel-sprites";

interface KnowledgeMazeData {
  type: "knowledge_maze";
  prompt: string;
  questions: { question: string; options: string[]; correct: number; hint?: string }[];
  grid_size: number;
}

interface Props {
  data: KnowledgeMazeData;
  onComplete?: () => void;
}

interface Cell {
  row: number;
  col: number;
  walls: { top: boolean; right: boolean; bottom: boolean; left: boolean };
  visited: boolean;
  revealed: boolean;
  hasQuestion: boolean;
  questionIdx: number;
  isStart: boolean;
  isExit: boolean;
  answered: boolean;
}

const CANVAS_W = 480;
const CANVAS_H = 480;

function generateMaze(size: number, questionCount: number): Cell[][] {
  const grid: Cell[][] = [];
  for (let r = 0; r < size; r++) {
    grid[r] = [];
    for (let c = 0; c < size; c++) {
      grid[r][c] = {
        row: r,
        col: c,
        walls: { top: true, right: true, bottom: true, left: true },
        visited: false,
        revealed: false,
        hasQuestion: false,
        questionIdx: -1,
        isStart: r === size - 1 && c === 0,
        isExit: r === 0 && c === size - 1,
        answered: false,
      };
    }
  }

  // DFS maze generation
  const stack: [number, number][] = [];
  const start = grid[size - 1][0];
  start.visited = true;
  stack.push([size - 1, 0]);

  while (stack.length > 0) {
    const [cr, cc] = stack[stack.length - 1];
    const neighbors: [number, number, string, string][] = [];

    if (cr > 0 && !grid[cr - 1][cc].visited) neighbors.push([cr - 1, cc, "top", "bottom"]);
    if (cr < size - 1 && !grid[cr + 1][cc].visited) neighbors.push([cr + 1, cc, "bottom", "top"]);
    if (cc > 0 && !grid[cr][cc - 1].visited) neighbors.push([cr, cc - 1, "left", "right"]);
    if (cc < size - 1 && !grid[cr][cc + 1].visited) neighbors.push([cr, cc + 1, "right", "left"]);

    if (neighbors.length > 0) {
      const [nr, nc, wall1, wall2] = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[cr][cc].walls[wall1 as keyof Cell["walls"]] = false;
      grid[nr][nc].walls[wall2 as keyof Cell["walls"]] = false;
      grid[nr][nc].visited = true;
      stack.push([nr, nc]);
    } else {
      stack.pop();
    }
  }

  // Place questions at strategic points (not start/exit)
  const availableCells: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c].isStart && !grid[r][c].isExit) {
        availableCells.push([r, c]);
      }
    }
  }
  availableCells.sort(() => Math.random() - 0.5);
  const qCells = availableCells.slice(0, Math.min(questionCount, availableCells.length));
  qCells.forEach(([r, c], i) => {
    grid[r][c].hasQuestion = true;
    grid[r][c].questionIdx = i;
  });

  // Reveal start area
  grid[size - 1][0].revealed = true;
  if (size > 1) {
    if (grid[size - 1][1]) grid[size - 1][1].revealed = true;
    if (grid[size - 2]) grid[size - 2][0].revealed = true;
  }

  // Reset visited for gameplay
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      grid[r][c].visited = false;
    }
  }

  return grid;
}

export default function KnowledgeMazeGame({ data, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridSize = Math.max(4, Math.min(6, data.grid_size || 5));
  const [maze] = useState(() => generateMaze(gridSize, data.questions.length));
  const [playerPos, setPlayerPos] = useState<[number, number]>([gridSize - 1, 0]);
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [questionsCorrect, setQuestionsCorrect] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);
  const completedRef = useRef(false);

  const cellSize = Math.floor((CANVAS_W - 40) / gridSize);
  const offsetX = 20;
  const offsetY = 40;

  // Reveal cells around player
  const revealAround = useCallback(
    (r: number, c: number) => {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < gridSize && nc >= 0 && nc < gridSize) {
            maze[nr][nc].revealed = true;
          }
        }
      }
    },
    [maze, gridSize]
  );

  // Try to move player
  const tryMove = useCallback(
    (dr: number, dc: number) => {
      if (activeQuestion !== null || gameWon) return;
      const [r, c] = playerPos;
      const nr = r + dr;
      const nc = c + dc;

      if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) return;

      // Check wall
      const cell = maze[r][c];
      if (dr === -1 && cell.walls.top) return;
      if (dr === 1 && cell.walls.bottom) return;
      if (dc === -1 && cell.walls.left) return;
      if (dc === 1 && cell.walls.right) return;

      playClick();
      setPlayerPos([nr, nc]);
      revealAround(nr, nc);
      maze[nr][nc].visited = true;

      // Check for question
      const nextCell = maze[nr][nc];
      if (nextCell.hasQuestion && !nextCell.answered && nextCell.questionIdx < data.questions.length) {
        setActiveQuestion(nextCell.questionIdx);
        setSelectedAnswer(null);
        setAnswerRevealed(false);
        setShowHint(false);
      }

      // Check for exit
      if (nextCell.isExit) {
        setGameWon(true);
        particlesRef.current.push(
          ...spawnParticles(
            offsetX + nc * cellSize + cellSize / 2,
            offsetY + nr * cellSize + cellSize / 2,
            "confetti",
            30
          )
        );
        playComplete();
        if (!completedRef.current) {
          completedRef.current = true;
          setTimeout(() => onComplete?.(), 1500);
        }
      }
    },
    [playerPos, maze, gridSize, activeQuestion, gameWon, data.questions.length, revealAround, cellSize, onComplete]
  );

  // Keyboard controls
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (activeQuestion !== null) return;
      switch (e.key) {
        case "ArrowUp":
        case "w":
          tryMove(-1, 0);
          break;
        case "ArrowDown":
        case "s":
          tryMove(1, 0);
          break;
        case "ArrowLeft":
        case "a":
          tryMove(0, -1);
          break;
        case "ArrowRight":
        case "d":
          tryMove(0, 1);
          break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [tryMove, activeQuestion]);

  // Canvas click for movement
  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (activeQuestion !== null || gameWon) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_W / rect.width;
      const scaleY = CANVAS_H / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      const [pr, pc] = playerPos;
      const px = offsetX + pc * cellSize + cellSize / 2;
      const py = offsetY + pr * cellSize + cellSize / 2;

      const dx = mx - px;
      const dy = my - py;

      if (Math.abs(dx) > Math.abs(dy)) {
        tryMove(0, dx > 0 ? 1 : -1);
      } else {
        tryMove(dy > 0 ? 1 : -1, 0);
      }
    },
    [playerPos, cellSize, activeQuestion, gameWon, tryMove]
  );

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctxRaw = canvas.getContext("2d");
    if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw;

    function render() {
      if (!ctx) return;
      // Update particles
      particlesRef.current = updateParticles(particlesRef.current);

      // Background
      drawSkyBackground(ctx, CANVAS_W, CANVAS_H, "#0F0F23", "#1A1A3E");

      // Title
      drawPixelText(ctx, "Knowledge Maze", CANVAS_W / 2, 20, "#A29BFE", 14);

      // Draw maze
      for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
          const cell = maze[r][c];
          const x = offsetX + c * cellSize;
          const y = offsetY + r * cellSize;

          if (!cell.revealed) {
            // Fog of war
            ctx.fillStyle = "rgba(15,15,35,0.95)";
            ctx.fillRect(x, y, cellSize, cellSize);

            // Fog pattern
            ctx.fillStyle = "rgba(50,50,80,0.3)";
            ctx.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
            continue;
          }

          // Floor
          const isPlayerHere = playerPos[0] === r && playerPos[1] === c;
          ctx.fillStyle = cell.isStart
            ? "rgba(78,205,196,0.12)"
            : cell.isExit
            ? "rgba(255,215,0,0.15)"
            : cell.visited
            ? "rgba(100,100,200,0.08)"
            : "rgba(40,40,70,0.5)";
          ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);

          // Walls
          ctx.strokeStyle = "#6366F1";
          ctx.lineWidth = 2;

          if (cell.walls.top) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + cellSize, y);
            ctx.stroke();
          }
          if (cell.walls.right) {
            ctx.beginPath();
            ctx.moveTo(x + cellSize, y);
            ctx.lineTo(x + cellSize, y + cellSize);
            ctx.stroke();
          }
          if (cell.walls.bottom) {
            ctx.beginPath();
            ctx.moveTo(x, y + cellSize);
            ctx.lineTo(x + cellSize, y + cellSize);
            ctx.stroke();
          }
          if (cell.walls.left) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + cellSize);
            ctx.stroke();
          }

          // Question marker
          if (cell.hasQuestion && !cell.answered) {
            ctx.fillStyle = "#FF6B6B";
            ctx.font = `bold ${Math.max(12, cellSize * 0.3)}px 'Courier New', monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("?", x + cellSize / 2, y + cellSize / 2);
          }

          // Answered marker
          if (cell.hasQuestion && cell.answered) {
            ctx.fillStyle = "#4ECDC4";
            ctx.font = `bold ${Math.max(12, cellSize * 0.3)}px 'Courier New', monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("✓", x + cellSize / 2, y + cellSize / 2);
          }

          // Start marker
          if (cell.isStart && !isPlayerHere) {
            ctx.fillStyle = "rgba(78,205,196,0.6)";
            ctx.font = `${Math.max(10, cellSize * 0.2)}px 'Courier New', monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("START", x + cellSize / 2, y + cellSize / 2);
          }

          // Exit marker
          if (cell.isExit) {
            ctx.fillStyle = "#FFD700";
            ctx.shadowColor = "#FFD700";
            ctx.shadowBlur = 10;
            ctx.font = `bold ${Math.max(14, cellSize * 0.35)}px 'Courier New', monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("★", x + cellSize / 2, y + cellSize / 2);
            ctx.shadowBlur = 0;
          }

          // Player
          if (isPlayerHere) {
            // Glow
            ctx.save();
            ctx.shadowColor = "#6366F1";
            ctx.shadowBlur = 12;
            ctx.fillStyle = "#6366F1";
            const ps = cellSize * 0.25;
            ctx.beginPath();
            ctx.arc(x + cellSize / 2, y + cellSize / 2, ps, 0, Math.PI * 2);
            ctx.fill();

            // Inner bright
            ctx.fillStyle = "#A29BFE";
            ctx.beginPath();
            ctx.arc(x + cellSize / 2, y + cellSize / 2, ps * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.restore();
          }
        }
      }

      // Draw particles
      drawParticles(ctx, particlesRef.current);

      // HUD
      const hudY = offsetY + gridSize * cellSize + 12;
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.font = "11px 'Courier New', monospace";
      ctx.textAlign = "left";
      ctx.fillText(`Questions: ${questionsAnswered}/${data.questions.length}`, offsetX, hudY);
      ctx.textAlign = "right";
      ctx.fillText(`Correct: ${questionsCorrect}`, CANVAS_W - offsetX, hudY);

      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.fillText("Arrow keys or click to move", CANVAS_W / 2, hudY + 16);

      animFrameRef.current = requestAnimationFrame(render);
    }

    animFrameRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [maze, gridSize, playerPos, cellSize, questionsAnswered, questionsCorrect, data.questions.length, gameWon]);

  // Handle question answer
  const handleAnswer = (answerIdx: number) => {
    if (answerRevealed || activeQuestion === null) return;
    const q = data.questions[activeQuestion];
    const correct = answerIdx === q.correct;

    setSelectedAnswer(answerIdx);
    setAnswerRevealed(true);

    if (correct) {
      playCorrect();
      setQuestionsCorrect((n) => n + 1);
      const [pr, pc] = playerPos;
      particlesRef.current.push(
        ...spawnParticles(
          offsetX + pc * cellSize + cellSize / 2,
          offsetY + pr * cellSize + cellSize / 2,
          "sparkle",
          10
        )
      );
    } else {
      playWrong();
    }

    setQuestionsAnswered((n) => n + 1);

    // Mark cell as answered
    const [pr, pc] = playerPos;
    maze[pr][pc].answered = true;

    // Close question after delay
    setTimeout(() => {
      setActiveQuestion(null);
      setSelectedAnswer(null);
      setAnswerRevealed(false);
      setShowHint(false);

      if (!correct) {
        // Move player back to start (penalty)
        setPlayerPos([gridSize - 1, 0]);
      }
    }, 1500);
  };

  return (
    <div
      className="my-8 rounded-2xl p-5 transition-colors duration-300"
      style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}
    >
      <p className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        🏰 {data.prompt}
      </p>

      {!gameWon ? (
        <div className="relative">
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onClick={handleCanvasClick}
              className="rounded-xl cursor-pointer"
              style={{
                width: "100%",
                maxWidth: `${CANVAS_W}px`,
                height: "auto",
              }}
            />
          </div>

          {/* Question Overlay */}
          <AnimatePresence>
            {activeQuestion !== null && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute inset-0 flex items-center justify-center p-4"
                style={{ background: "rgba(0,0,0,0.7)" }}
              >
                <div
                  className="bg-[var(--l-game-card)] rounded-xl border-2 p-5 max-w-sm w-full"
                  style={{ borderColor: "var(--l-accent-text)" }}
                >
                  <p className="text-xs font-bold text-[var(--l-text3)] uppercase tracking-wide mb-2">
                    ❓ Knowledge Gate
                  </p>
                  <p className="text-sm font-bold text-[var(--l-text)] mb-4 leading-relaxed">
                    {data.questions[activeQuestion].question}
                  </p>

                  <div className="space-y-2">
                    {data.questions[activeQuestion].options.map((opt, i) => {
                      let style: React.CSSProperties = {
                        background: "var(--l-game-card)",
                        borderColor: "var(--l-game-card-border)",
                        color: "var(--l-text2)",
                      };

                      if (answerRevealed) {
                        if (i === data.questions[activeQuestion].correct) {
                          style = {
                            background: "var(--l-correct-bg)",
                            borderColor: "var(--l-correct-border)",
                            color: "var(--l-correct-text)",
                          };
                        } else if (i === selectedAnswer) {
                          style = {
                            background: "var(--l-wrong-bg)",
                            borderColor: "var(--l-wrong-border)",
                            color: "var(--l-wrong-text)",
                          };
                        }
                      }

                      return (
                        <button
                          key={i}
                          onClick={() => handleAnswer(i)}
                          disabled={answerRevealed}
                          className="w-full p-3 rounded-lg border-2 text-sm font-medium text-left transition-all cursor-pointer"
                          style={style}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {data.questions[activeQuestion].hint && !showHint && !answerRevealed && (
                    <button
                      onClick={() => setShowHint(true)}
                      className="mt-3 text-xs font-medium cursor-pointer"
                      style={{ color: "var(--l-accent-text)" }}
                    >
                      💡 Show hint
                    </button>
                  )}
                  {showHint && (
                    <p className="mt-2 text-xs italic" style={{ color: "var(--l-text3)" }}>
                      💡 {data.questions[activeQuestion].hint}
                    </p>
                  )}

                  {answerRevealed && selectedAnswer !== data.questions[activeQuestion].correct && (
                    <p className="mt-3 text-xs" style={{ color: "var(--l-wrong-text)" }}>
                      Wrong! Returning to start...
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--l-game-card)] rounded-xl p-6 text-center"
          style={{ border: "1px solid var(--l-correct-border)" }}
        >
          <p className="text-lg font-bold text-[var(--l-text)] mb-1">🏆 Maze Conquered!</p>
          <p className="text-xs text-[var(--l-text3)] mb-4">
            You found the exit and proved your knowledge!
          </p>
          <div className="flex justify-center gap-8">
            <div>
              <p className="text-2xl font-bold" style={{ color: "var(--l-correct-text)" }}>
                {questionsCorrect}/{questionsAnswered}
              </p>
              <p className="text-xs text-[var(--l-text2)]">Questions Correct</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
