"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { playCorrect, playWrong, playComplete } from "@/lib/game-sounds";
import { spawnParticles, updateParticles, drawParticles, type Particle } from "@/lib/game-particles";
import { drawPixelCharacter, drawSkyBackground, drawPixelText } from "@/lib/pixel-sprites";

interface PixelRunnerData {
  type: "pixel_runner";
  prompt: string;
  items: { text: string; is_correct: boolean }[];
  speed: number;
}

interface Props {
  data: PixelRunnerData;
  onComplete?: () => void;
}

interface FallingItem {
  id: number;
  text: string;
  isCorrect: boolean;
  x: number;
  y: number;
  width: number;
  collected: boolean;
  missed: boolean;
}

const CANVAS_W = 480;
const CANVAS_H = 320;
const PLAYER_Y = CANVAS_H - 60;
const GROUND_Y = CANVAS_H - 28;
const ITEM_SPEED_BASE = 1.2;

export default function PixelRunnerGame({ data, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameStateRef = useRef({
    playerX: CANVAS_W / 2,
    score: 0,
    combo: 0,
    maxCombo: 0,
    lives: 3,
    items: [] as FallingItem[],
    particles: [] as Particle[],
    frame: 0,
    nextItemId: 0,
    spawnTimer: 0,
    itemQueue: [...data.items].sort(() => Math.random() - 0.5),
    queueIdx: 0,
    gameOver: false,
    totalCorrect: data.items.filter((i) => i.is_correct).length,
    collected: 0,
    screenShake: 0,
  });
  const [gameOver, setGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState({ score: 0, combo: 0, collected: 0, total: 0 });
  const completedRef = useRef(false);
  const animFrameRef = useRef<number>(0);

  // Mouse/touch tracking
  const mouseXRef = useRef(CANVAS_W / 2);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    mouseXRef.current = (e.clientX - rect.left) * scaleX;
  }, []);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctxRaw = canvas.getContext("2d");
    if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw;

    const gs = gameStateRef.current;
    const speedMult = 0.6 + (data.speed || 3) * 0.2;

    function spawnItem() {
      if (gs.queueIdx >= gs.itemQueue.length) {
        // Cycle through items again
        gs.queueIdx = 0;
        gs.itemQueue = [...gs.itemQueue].sort(() => Math.random() - 0.5);
      }
      const itemData = gs.itemQueue[gs.queueIdx];
      gs.queueIdx++;

      const textWidth = Math.max(60, itemData.text.length * 8 + 24);
      const item: FallingItem = {
        id: gs.nextItemId++,
        text: itemData.text,
        isCorrect: itemData.is_correct,
        x: 30 + Math.random() * (CANVAS_W - textWidth - 60),
        y: -30,
        width: textWidth,
        collected: false,
        missed: false,
      };
      gs.items.push(item);
    }

    function checkCollision(item: FallingItem): boolean {
      const px = gs.playerX - 16;
      const pw = 32;
      const py = PLAYER_Y;
      const ph = 32;
      return (
        item.x < px + pw &&
        item.x + item.width > px &&
        item.y + 24 > py &&
        item.y < py + ph
      );
    }

    function gameLoop() {
      if (gs.gameOver) return;
      gs.frame++;

      // Update player position (smooth follow mouse)
      const targetX = Math.max(16, Math.min(CANVAS_W - 16, mouseXRef.current));
      gs.playerX += (targetX - gs.playerX) * 0.15;

      // Spawn items
      gs.spawnTimer++;
      const spawnInterval = Math.max(40, 70 - data.speed * 5);
      if (gs.spawnTimer >= spawnInterval) {
        gs.spawnTimer = 0;
        spawnItem();
      }

      // Update items
      const itemSpeed = ITEM_SPEED_BASE * speedMult;
      gs.items.forEach((item) => {
        if (item.collected || item.missed) return;
        item.y += itemSpeed;

        // Check collision with player
        if (checkCollision(item)) {
          item.collected = true;
          if (item.isCorrect) {
            gs.score += 10 * (1 + Math.floor(gs.combo / 3));
            gs.combo++;
            gs.maxCombo = Math.max(gs.maxCombo, gs.combo);
            gs.collected++;
            gs.particles.push(...spawnParticles(item.x + item.width / 2, PLAYER_Y, "sparkle", 8));
            playCorrect();
          } else {
            gs.combo = 0;
            gs.lives--;
            gs.screenShake = 8;
            gs.particles.push(...spawnParticles(item.x + item.width / 2, PLAYER_Y, "burst", 6));
            playWrong();
            if (gs.lives <= 0) {
              gs.gameOver = true;
              setFinalScore({
                score: gs.score,
                combo: gs.maxCombo,
                collected: gs.collected,
                total: gs.totalCorrect,
              });
              setGameOver(true);
              if (!completedRef.current) {
                completedRef.current = true;
                playComplete();
                setTimeout(() => onComplete?.(), 1500);
              }
              return;
            }
          }
        }

        // Item fell off screen
        if (item.y > CANVAS_H + 10) {
          item.missed = true;
          if (item.isCorrect) {
            // Missed a correct item — no penalty, just track
          }
        }
      });

      // Remove old items
      gs.items = gs.items.filter((i) => !i.missed || i.y < CANVAS_H + 30);

      // Check win condition
      if (gs.collected >= gs.totalCorrect && !gs.gameOver) {
        gs.gameOver = true;
        gs.particles.push(...spawnParticles(CANVAS_W / 2, CANVAS_H / 2, "confetti", 30));
        setFinalScore({
          score: gs.score,
          combo: gs.maxCombo,
          collected: gs.collected,
          total: gs.totalCorrect,
        });
        setGameOver(true);
        if (!completedRef.current) {
          completedRef.current = true;
          playComplete();
          setTimeout(() => onComplete?.(), 1500);
        }
      }

      // Update particles
      gs.particles = updateParticles(gs.particles);

      // Update screen shake
      if (gs.screenShake > 0) gs.screenShake *= 0.85;

      // ── RENDER ──
      ctx.save();

      // Screen shake
      if (gs.screenShake > 0.5) {
        ctx.translate(
          (Math.random() - 0.5) * gs.screenShake,
          (Math.random() - 0.5) * gs.screenShake
        );
      }

      // Sky background
      drawSkyBackground(ctx, CANVAS_W, CANVAS_H);

      // Stars in background
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      for (let i = 0; i < 30; i++) {
        const sx = ((i * 73 + gs.frame * 0.1) % CANVAS_W);
        const sy = ((i * 37) % (CANVAS_H - 60));
        ctx.fillRect(sx, sy, 1, 1);
      }

      // Ground
      ctx.fillStyle = "#1A3A0A";
      ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
      ctx.fillStyle = "#2D5016";
      ctx.fillRect(0, GROUND_Y, CANVAS_W, 3);

      // Grass details
      ctx.fillStyle = "#4A8C2A";
      for (let gx = 0; gx < CANVAS_W; gx += 12) {
        const gh = 3 + ((gx * 7) % 5);
        ctx.fillRect(gx, GROUND_Y - gh, 2, gh);
      }

      // Draw falling items
      gs.items.forEach((item) => {
        if (item.collected) return;
        const bgColor = item.isCorrect
          ? "rgba(76, 205, 196, 0.15)"
          : "rgba(255, 71, 87, 0.15)";
        const borderColor = item.isCorrect
          ? "rgba(76, 205, 196, 0.6)"
          : "rgba(255, 71, 87, 0.6)";
        const textColor = item.isCorrect ? "#4ECDC4" : "#FF4757";

        // Item card
        ctx.fillStyle = bgColor;
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1.5;

        const rx = item.x;
        const ry = item.y;
        const rw = item.width;
        const rh = 24;
        const radius = 6;

        ctx.beginPath();
        ctx.moveTo(rx + radius, ry);
        ctx.lineTo(rx + rw - radius, ry);
        ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + radius);
        ctx.lineTo(rx + rw, ry + rh - radius);
        ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - radius, ry + rh);
        ctx.lineTo(rx + radius, ry + rh);
        ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - radius);
        ctx.lineTo(rx, ry + radius);
        ctx.quadraticCurveTo(rx, ry, rx + radius, ry);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Item text
        ctx.fillStyle = textColor;
        ctx.font = "bold 11px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.text, rx + rw / 2, ry + rh / 2, rw - 8);
      });

      // Draw player
      const playerFrame = Math.abs(Math.round(targetX - gs.playerX)) > 2 ? 1 : 0;
      drawPixelCharacter(ctx, gs.playerX - 16, PLAYER_Y, playerFrame, 2);

      // Draw particles
      drawParticles(ctx, gs.particles);

      // HUD — Score
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(0, 0, CANVAS_W, 32);

      drawPixelText(ctx, `Score: ${gs.score}`, 60, 16, "#FFD700", 12);
      drawPixelText(ctx, `Combo: x${gs.combo}`, CANVAS_W / 2, 16, gs.combo >= 3 ? "#FF6B6B" : "#FFFFFF", 12);

      // Lives
      for (let li = 0; li < gs.lives; li++) {
        ctx.fillStyle = "#FF6B6B";
        ctx.beginPath();
        const hx = CANVAS_W - 30 - li * 22;
        const hy = 16;
        ctx.arc(hx - 4, hy - 2, 5, Math.PI, 0);
        ctx.arc(hx + 4, hy - 2, 5, Math.PI, 0);
        ctx.lineTo(hx + 9, hy - 2);
        ctx.lineTo(hx, hy + 7);
        ctx.lineTo(hx - 9, hy - 2);
        ctx.fill();
      }

      // Progress bar
      const progWidth = CANVAS_W - 20;
      const progFill = Math.min(1, gs.collected / gs.totalCorrect);
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fillRect(10, CANVAS_H - 12, progWidth, 6);
      ctx.fillStyle = "#4ECDC4";
      ctx.fillRect(10, CANVAS_H - 12, progWidth * progFill, 6);

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(gameLoop);
    }

    animFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [data, onComplete]);

  return (
    <div
      ref={containerRef}
      className="my-8 rounded-2xl p-5 transition-colors duration-300"
      style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}
    >
      <p className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        🎮 {data.prompt}
      </p>

      {!gameOver ? (
        <>
          <p className="text-xs text-[var(--l-text3)] mb-3">
            Move your cursor to collect correct answers, avoid wrong ones!
          </p>
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerMove={handlePointerMove}
              className="rounded-xl cursor-none touch-none"
              style={{
                width: "100%",
                maxWidth: `${CANVAS_W}px`,
                height: "auto",
                imageRendering: "pixelated",
              }}
            />
          </div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--l-game-card)] rounded-xl p-6 text-center"
          style={{ border: "1px solid var(--l-accent2-border)" }}
        >
          <p className="text-lg font-bold text-[var(--l-text)] mb-1">
            {finalScore.collected >= finalScore.total ? "🎉 Mission Complete!" : "💀 Game Over"}
          </p>
          <p className="text-xs text-[var(--l-text3)] mb-4">
            {finalScore.collected >= finalScore.total
              ? "You collected all the correct knowledge!"
              : "Better luck next time!"}
          </p>
          <div className="flex justify-center gap-8 mb-3">
            <div>
              <p className="text-2xl font-bold" style={{ color: "var(--l-accent-text)" }}>
                {finalScore.score}
              </p>
              <p className="text-xs text-[var(--l-text2)]">Score</p>
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: "var(--l-correct-text)" }}>
                {finalScore.collected}/{finalScore.total}
              </p>
              <p className="text-xs text-[var(--l-text2)]">Collected</p>
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: "var(--l-wrong-text)" }}>
                x{finalScore.combo}
              </p>
              <p className="text-xs text-[var(--l-text2)]">Best Combo</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
