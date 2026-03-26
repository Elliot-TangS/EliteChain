"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { playCorrect, playWrong, playComplete } from "@/lib/game-sounds";
import { spawnParticles, updateParticles, drawParticles, type Particle } from "@/lib/game-particles";
import { drawSkyBackground, drawPixelText } from "@/lib/pixel-sprites";

interface WordMeteorData {
  type: "word_meteor";
  prompt: string;
  correct_words: string[];
  wrong_words: string[];
  lives: number;
}

interface Props {
  data: WordMeteorData;
  onComplete?: () => void;
}

interface MeteorWord {
  id: number;
  text: string;
  isCorrect: boolean;
  x: number;
  y: number;
  speed: number;
  width: number;
  height: number;
  destroyed: boolean;
  glowPhase: number;
}

const CANVAS_W = 480;
const CANVAS_H = 360;
const GROUND_Y = CANVAS_H - 20;

export default function WordMeteorGame({ data, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameStateRef = useRef({
    meteors: [] as MeteorWord[],
    particles: [] as Particle[],
    frame: 0,
    nextId: 0,
    spawnTimer: 0,
    lives: data.lives || 3,
    score: 0,
    correctCaught: 0,
    wrongTapped: 0,
    totalCorrect: data.correct_words.length,
    gameOver: false,
    wordPool: [] as { text: string; isCorrect: boolean }[],
    poolIdx: 0,
    difficultyLevel: 1,
    screenFlash: 0,
  });
  const [gameOver, setGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState({ score: 0, caught: 0, total: 0, lives: 0 });
  const completedRef = useRef(false);
  const animFrameRef = useRef<number>(0);

  // Build word pool
  useEffect(() => {
    const gs = gameStateRef.current;
    const pool: { text: string; isCorrect: boolean }[] = [
      ...data.correct_words.map((w) => ({ text: w, isCorrect: true })),
      ...data.wrong_words.map((w) => ({ text: w, isCorrect: false })),
    ].sort(() => Math.random() - 0.5);
    gs.wordPool = pool;
  }, [data]);

  // Click handler
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      const gs = gameStateRef.current;
      if (!canvas || gs.gameOver) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_W / rect.width;
      const scaleY = CANVAS_H / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      // Check if clicked on a meteor
      for (const meteor of gs.meteors) {
        if (meteor.destroyed) continue;
        if (
          mx >= meteor.x - meteor.width / 2 - 8 &&
          mx <= meteor.x + meteor.width / 2 + 8 &&
          my >= meteor.y - 12 &&
          my <= meteor.y + 12
        ) {
          meteor.destroyed = true;

          if (meteor.isCorrect) {
            gs.score += 20;
            gs.correctCaught++;
            gs.particles.push(...spawnParticles(meteor.x, meteor.y, "sparkle", 12));
            playCorrect();

            // Check win
            if (gs.correctCaught >= gs.totalCorrect && !gs.gameOver) {
              gs.gameOver = true;
              gs.particles.push(...spawnParticles(CANVAS_W / 2, CANVAS_H / 2, "confetti", 40));
              setFinalScore({
                score: gs.score,
                caught: gs.correctCaught,
                total: gs.totalCorrect,
                lives: gs.lives,
              });
              setGameOver(true);
              if (!completedRef.current) {
                completedRef.current = true;
                playComplete();
                setTimeout(() => onComplete?.(), 1500);
              }
            }
          } else {
            gs.lives--;
            gs.wrongTapped++;
            gs.screenFlash = 6;
            gs.particles.push(...spawnParticles(meteor.x, meteor.y, "burst", 8));
            playWrong();

            if (gs.lives <= 0 && !gs.gameOver) {
              gs.gameOver = true;
              setFinalScore({
                score: gs.score,
                caught: gs.correctCaught,
                total: gs.totalCorrect,
                lives: 0,
              });
              setGameOver(true);
              if (!completedRef.current) {
                completedRef.current = true;
                playComplete();
                setTimeout(() => onComplete?.(), 1500);
              }
            }
          }
          break;
        }
      }
    },
    [data, onComplete]
  );

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctxRaw = canvas.getContext("2d");
    if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw;

    const gs = gameStateRef.current;

    function spawnMeteor() {
      if (gs.poolIdx >= gs.wordPool.length) {
        gs.poolIdx = 0;
        gs.wordPool = [...gs.wordPool].sort(() => Math.random() - 0.5);
      }
      const word = gs.wordPool[gs.poolIdx];
      gs.poolIdx++;

      const textWidth = Math.max(50, word.text.length * 9 + 20);
      const meteor: MeteorWord = {
        id: gs.nextId++,
        text: word.text,
        isCorrect: word.isCorrect,
        x: 40 + Math.random() * (CANVAS_W - 80),
        y: -20,
        speed: 0.5 + gs.difficultyLevel * 0.15 + Math.random() * 0.3,
        width: textWidth,
        height: 24,
        destroyed: false,
        glowPhase: Math.random() * Math.PI * 2,
      };
      gs.meteors.push(meteor);
    }

    function gameLoop() {
      if (gs.gameOver) return;
      gs.frame++;

      // Increase difficulty
      gs.difficultyLevel = 1 + Math.floor(gs.frame / 600);

      // Spawn meteors
      gs.spawnTimer++;
      const spawnRate = Math.max(50, 90 - gs.difficultyLevel * 8);
      if (gs.spawnTimer >= spawnRate) {
        gs.spawnTimer = 0;
        spawnMeteor();
      }

      // Update meteors
      gs.meteors.forEach((m) => {
        if (m.destroyed) return;
        m.y += m.speed;
        m.glowPhase += 0.05;

        // Correct word hit ground — it's lost
        if (m.y >= GROUND_Y) {
          m.destroyed = true;
          if (m.isCorrect) {
            // Missed a correct word — lose a life
            gs.lives--;
            gs.screenFlash = 4;
            gs.particles.push(...spawnParticles(m.x, GROUND_Y, "burst", 4));
            playWrong();

            if (gs.lives <= 0 && !gs.gameOver) {
              gs.gameOver = true;
              setFinalScore({
                score: gs.score,
                caught: gs.correctCaught,
                total: gs.totalCorrect,
                lives: 0,
              });
              setGameOver(true);
              if (!completedRef.current) {
                completedRef.current = true;
                playComplete();
                setTimeout(() => onComplete?.(), 1500);
              }
            }
          }
        }
      });

      // Cleanup destroyed off-screen
      gs.meteors = gs.meteors.filter((m) => !m.destroyed || m.y < GROUND_Y + 20);

      // Update screen flash
      if (gs.screenFlash > 0) gs.screenFlash *= 0.8;

      // Update particles
      gs.particles = updateParticles(gs.particles);

      // ── RENDER ──
      ctx.save();

      // Screen flash
      if (gs.screenFlash > 0.5) {
        ctx.translate(
          (Math.random() - 0.5) * gs.screenFlash,
          (Math.random() - 0.5) * gs.screenFlash
        );
      }

      // Background — deep space
      drawSkyBackground(ctx, CANVAS_W, CANVAS_H, "#050510", "#0A0A2A");

      // Stars
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      for (let i = 0; i < 50; i++) {
        const sx = (i * 97 + gs.frame * 0.05) % CANVAS_W;
        const sy = (i * 53 + gs.frame * 0.02) % CANVAS_H;
        const size = 1 + (i % 3 === 0 ? 1 : 0);
        ctx.fillRect(sx, sy, size, size);
      }

      // Ground line
      ctx.strokeStyle = "#333366";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(CANVAS_W, GROUND_Y);
      ctx.stroke();
      ctx.setLineDash([]);

      // "DEFENSE LINE" label
      ctx.fillStyle = "rgba(255,100,100,0.3)";
      ctx.font = "9px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText("— DEFENSE LINE —", CANVAS_W / 2, GROUND_Y + 14);

      // Draw meteors
      gs.meteors.forEach((m) => {
        if (m.destroyed) return;

        const glow = Math.sin(m.glowPhase) * 0.3 + 0.7;

        // Trail
        ctx.save();
        const trailGrad = ctx.createLinearGradient(m.x, m.y, m.x, m.y - 30);
        trailGrad.addColorStop(0, m.isCorrect ? `rgba(78,205,196,${0.4 * glow})` : `rgba(255,71,87,${0.3 * glow})`);
        trailGrad.addColorStop(1, "transparent");
        ctx.fillStyle = trailGrad;
        ctx.fillRect(m.x - 2, m.y - 30, 4, 30);
        ctx.restore();

        // Glow
        ctx.save();
        ctx.shadowColor = m.isCorrect ? "#4ECDC4" : "#FF4757";
        ctx.shadowBlur = 12 * glow;

        // Word capsule
        const capsuleColor = m.isCorrect
          ? `rgba(78,205,196,${0.15 + glow * 0.1})`
          : `rgba(255,71,87,${0.12 + glow * 0.08})`;
        const borderColor = m.isCorrect
          ? `rgba(78,205,196,${0.7 * glow})`
          : `rgba(255,71,87,${0.6 * glow})`;

        ctx.fillStyle = capsuleColor;
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const rx = m.x - m.width / 2;
        const ry = m.y - 12;
        const rh = m.height;
        const rw = m.width;
        const rad = 10;
        ctx.moveTo(rx + rad, ry);
        ctx.lineTo(rx + rw - rad, ry);
        ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rad);
        ctx.lineTo(rx + rw, ry + rh - rad);
        ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rad, ry + rh);
        ctx.lineTo(rx + rad, ry + rh);
        ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rad);
        ctx.lineTo(rx, ry + rad);
        ctx.quadraticCurveTo(rx, ry, rx + rad, ry);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Word text
        ctx.fillStyle = m.isCorrect ? "#4ECDC4" : "#FF6B81";
        ctx.font = "bold 12px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(m.text, m.x, m.y, m.width - 8);

        ctx.restore();
      });

      // Draw particles
      drawParticles(ctx, gs.particles);

      // HUD
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(0, 0, CANVAS_W, 36);

      drawPixelText(ctx, `Score: ${gs.score}`, 60, 18, "#FFD700", 13);
      drawPixelText(
        ctx,
        `Caught: ${gs.correctCaught}/${gs.totalCorrect}`,
        CANVAS_W / 2,
        18,
        "#4ECDC4",
        13
      );

      // Lives
      for (let li = 0; li < gs.lives; li++) {
        ctx.fillStyle = "#FF6B6B";
        const hx = CANVAS_W - 28 - li * 22;
        const hy = 18;
        ctx.beginPath();
        ctx.arc(hx - 4, hy - 2, 5, Math.PI, 0);
        ctx.arc(hx + 4, hy - 2, 5, Math.PI, 0);
        ctx.lineTo(hx + 9, hy - 2);
        ctx.lineTo(hx, hy + 7);
        ctx.lineTo(hx - 9, hy - 2);
        ctx.fill();
      }

      // Instructions
      if (gs.frame < 200) {
        const alpha = gs.frame < 150 ? 1 : (200 - gs.frame) / 50;
        ctx.fillStyle = `rgba(255,255,255,${0.5 * alpha})`;
        ctx.font = "11px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillText("Click correct words before they reach the defense line!", CANVAS_W / 2, CANVAS_H / 2);
      }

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
      className="my-8 rounded-2xl p-5 transition-colors duration-300"
      style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}
    >
      <p className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        🌠 {data.prompt}
      </p>

      {!gameOver ? (
        <>
          <p className="text-xs text-[var(--l-text3)] mb-3">
            Click the correct terms before they reach the defense line!
          </p>
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onClick={handleClick}
              className="rounded-xl cursor-crosshair"
              style={{
                width: "100%",
                maxWidth: `${CANVAS_W}px`,
                height: "auto",
              }}
            />
          </div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[var(--l-game-card)] rounded-xl p-6 text-center"
          style={{ border: "1px solid var(--l-accent2-border)" }}
        >
          <p className="text-lg font-bold text-[var(--l-text)] mb-1">
            {finalScore.caught >= finalScore.total ? "🌟 Defense Successful!" : "💫 Defense Failed"}
          </p>
          <p className="text-xs text-[var(--l-text3)] mb-4">
            {finalScore.caught >= finalScore.total
              ? "All correct terms captured!"
              : "Some terms slipped through..."}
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
                {finalScore.caught}/{finalScore.total}
              </p>
              <p className="text-xs text-[var(--l-text2)]">Captured</p>
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: "var(--l-wrong-text)" }}>
                {finalScore.lives}
              </p>
              <p className="text-xs text-[var(--l-text2)]">Lives Left</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
