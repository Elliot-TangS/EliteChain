"use client";

import React, { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { BossBattle } from "@/types/immersive-content";
import { playCorrect, playHit, playComplete, playWrong } from "@/lib/game-sounds";

interface BossBattleGameProps {
  data: BossBattle;
  onComplete?: () => void;
}

const BOSS_TAUNTS = [
  "You dare challenge me?",
  "Is that the best you've got?",
  "I expected more from you...",
  "Impressive... for a student.",
  "Your knowledge is lacking!",
  "Try harder, challenger!",
  "Hmph. Predictable.",
  "You cannot defeat me!",
];

const BOSS_HURT_LINES = [
  "Grr... lucky shot!",
  "That... actually hurt.",
  "You know more than I expected...",
  "I won't fall that easily!",
];

const COMBO_THRESHOLDS = [
  { min: 3, label: "Nice!", color: "#4ECDC4" },
  { min: 5, label: "Great!!", color: "#FFD700" },
  { min: 8, label: "UNSTOPPABLE!", color: "#FF6B6B" },
];

export default function BossBattleGame({ data, onComplete }: BossBattleGameProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const [bossHP, setBossHP] = useState(data.boss_hp);
  const [playerHP, setPlayerHP] = useState(100);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [redFlash, setRedFlash] = useState(false);
  const [greenFlash, setGreenFlash] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [victory, setVictory] = useState(false);
  const [results, setResults] = useState<{ correct: number; total: number }>({ correct: 0, total: 0 });
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [screenShake, setScreenShake] = useState(false);
  const [bossTaunt, setBossTaunt] = useState("");
  const [showComboLabel, setShowComboLabel] = useState("");
  const [sparkleHP, setSparkleHP] = useState(false);

  const question = data.questions[currentQ];
  const bossHPPercent = Math.max(0, (bossHP / data.boss_hp) * 100);
  const playerHPPercent = Math.max(0, playerHP);

  // Dynamic damage based on combo
  const comboDamageMultiplier = useMemo(() => {
    if (combo >= 8) return 2.0;
    if (combo >= 5) return 1.5;
    if (combo >= 3) return 1.2;
    return 1.0;
  }, [combo]);

  const finishGame = useCallback(
    (won: boolean, correct: number, total: number) => {
      won ? playComplete() : playWrong();
      setVictory(won);
      setResults({ correct, total });
      setGameOver(true);
      setTimeout(() => {
        onComplete?.();
      }, 1500);
    },
    [onComplete]
  );

  const handleAnswer = (index: number) => {
    if (answered || gameOver) return;
    setSelected(index);
    setAnswered(true);

    const isCorrect = index === question.correct;
    let newBossHP = bossHP;
    let newPlayerHP = playerHP;
    let newCombo = combo;
    const newCorrect = results.correct + (isCorrect ? 1 : 0);
    const newTotal = results.total + 1;

    if (isCorrect) {
      playCorrect();
      newCombo = combo + 1;
      setCombo(newCombo);
      setMaxCombo(Math.max(maxCombo, newCombo));

      // Apply combo damage
      const baseDamage = question.damage;
      const totalDamage = Math.round(baseDamage * comboDamageMultiplier);
      newBossHP = Math.max(0, bossHP - totalDamage);
      setBossHP(newBossHP);

      // Green flash + sparkle effect
      setGreenFlash(true);
      setSparkleHP(true);
      setTimeout(() => {
        setGreenFlash(false);
        setSparkleHP(false);
      }, 400);

      // Show combo label
      const comboTier = COMBO_THRESHOLDS.findLast((t) => newCombo >= t.min);
      if (comboTier) {
        setShowComboLabel(comboTier.label);
        setTimeout(() => setShowComboLabel(""), 800);
      }

      // Boss hurt dialogue
      if (newBossHP < data.boss_hp * 0.5) {
        setBossTaunt(BOSS_HURT_LINES[Math.floor(Math.random() * BOSS_HURT_LINES.length)]);
      } else {
        setBossTaunt("");
      }
    } else {
      playHit();
      newCombo = 0;
      setCombo(0);
      newPlayerHP = Math.max(0, playerHP - 20);
      setPlayerHP(newPlayerHP);

      // Red flash + screen shake
      setRedFlash(true);
      setScreenShake(true);
      setTimeout(() => {
        setRedFlash(false);
        setScreenShake(false);
      }, 500);

      // Boss taunt
      setBossTaunt(BOSS_TAUNTS[Math.floor(Math.random() * BOSS_TAUNTS.length)]);
    }

    setResults({ correct: newCorrect, total: newTotal });

    // Check end conditions after a delay
    setTimeout(() => {
      if (newBossHP <= 0) {
        finishGame(true, newCorrect, newTotal);
        return;
      }
      if (newPlayerHP <= 0) {
        finishGame(false, newCorrect, newTotal);
        return;
      }
      if (currentQ + 1 >= data.questions.length) {
        finishGame(newBossHP <= 0, newCorrect, newTotal);
        return;
      }

      // Next question
      setCurrentQ((prev) => prev + 1);
      setSelected(null);
      setAnswered(false);
    }, 1200);
  };

  return (
    <motion.div
      animate={screenShake ? { x: [0, -6, 6, -4, 4, -2, 2, 0], y: [0, -3, 3, -2, 2, 0] } : {}}
      transition={screenShake ? { duration: 0.4 } : {}}
      className="my-8 bg-[var(--l-game-bg)] rounded-2xl border border-[var(--l-game-border)] p-6 relative overflow-hidden"
    >
      {/* Boss attack red flash overlay */}
      <AnimatePresence>
        {redFlash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 rounded-2xl z-10 pointer-events-none"
            style={{ background: "var(--l-wrong-text)" }}
          />
        )}
      </AnimatePresence>

      {/* Correct answer green flash */}
      <AnimatePresence>
        {greenFlash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 rounded-2xl z-10 pointer-events-none"
            style={{ background: "var(--l-correct-text)" }}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        {/* Sword decoration */}
        <div className="relative w-4 h-5">
          <div className="absolute top-0 left-1 w-2 h-3.5 rounded-t-sm" style={{ background: "var(--l-game-card)" }} />
          <div className="absolute bottom-0 left-0 w-4 h-1.5 rounded-sm" style={{ background: "var(--l-game-card-hover)" }} />
        </div>
        <span className="text-sm font-bold">Boss Battle</span>

        {/* Combo counter */}
        {combo > 0 && (
          <motion.span
            key={combo}
            initial={{ scale: 1.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full"
            style={{
              background: combo >= 8 ? "rgba(255,107,107,0.2)" : combo >= 5 ? "rgba(255,215,0,0.2)" : combo >= 3 ? "rgba(78,205,196,0.2)" : "rgba(255,255,255,0.1)",
              color: combo >= 8 ? "#FF6B6B" : combo >= 5 ? "#FFD700" : combo >= 3 ? "#4ECDC4" : "var(--l-text3)",
            }}
          >
            🔥 x{combo} Combo {comboDamageMultiplier > 1 ? `(${comboDamageMultiplier}x dmg)` : ""}
          </motion.span>
        )}
      </div>

      {/* Combo burst label */}
      <AnimatePresence>
        {showComboLabel && (
          <motion.div
            initial={{ opacity: 0, scale: 2, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, y: -30, scale: 0.5 }}
            className="absolute top-1/3 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
          >
            <span className="text-3xl font-black tracking-tight" style={{
              color: COMBO_THRESHOLDS.findLast((t) => combo >= t.min)?.color || "#FFF",
              textShadow: "0 0 20px rgba(255,215,0,0.5)",
            }}>
              {showComboLabel}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {!gameOver ? (
        <>
          {/* Boss section */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-base font-bold text-[var(--l-text)]">{data.boss_name}</span>
              <span className="text-xs font-bold" style={{ color: "var(--l-wrong-text)" }}>
                {bossHP} / {data.boss_hp} HP
              </span>
            </div>
            {/* Boss HP bar */}
            <div className="w-full h-4 bg-[var(--l-game-card-hover)] rounded-full overflow-hidden relative">
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(to right, var(--l-wrong-text), var(--l-wrong-border))" }}
                animate={{ width: `${bossHPPercent}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
              {/* Sparkle effect on hit */}
              <AnimatePresence>
                {sparkleHP && (
                  <motion.div
                    initial={{ opacity: 1, scale: 0 }}
                    animate={{ opacity: 0, scale: 3 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute top-0 rounded-full pointer-events-none"
                    style={{
                      left: `${bossHPPercent}%`,
                      width: 8,
                      height: 8,
                      background: "var(--l-correct-text)",
                      boxShadow: "0 0 16px var(--l-correct-text)",
                    }}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Boss taunt */}
            <AnimatePresence mode="wait">
              {bossTaunt && (
                <motion.p
                  key={bossTaunt}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs italic mt-2 px-3 py-1.5 rounded-lg inline-block"
                  style={{
                    background: "var(--l-game-card)",
                    color: "var(--l-text3)",
                    border: "1px solid var(--l-game-card-border)",
                  }}
                >
                  &ldquo;{bossTaunt}&rdquo;
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Player HP bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold">Your HP</span>
              <span className="text-xs font-bold" style={{ color: "var(--l-accent-text)" }}>{playerHP} / 100</span>
            </div>
            <div className="w-full h-3 bg-[var(--l-game-card-hover)] rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(to right, var(--l-accent-solid), var(--l-accent-text))" }}
                animate={{ width: `${playerHPPercent}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Progress */}
          <p className="text-xs text-[var(--l-text3)] mb-3 font-medium">
            Question {currentQ + 1} of {data.questions.length}
          </p>

          {/* Question */}
          <h4 className="text-lg font-bold text-[var(--l-text)] mb-5">{question.question}</h4>

          {/* Answer options */}
          <div className="space-y-3">
            {question.options.map((option, i) => {
              let optionStyle = "border-[var(--l-game-card-border)] bg-[var(--l-game-card)] hover:border-[var(--l-wrong-border)] hover:bg-[var(--l-wrong-bg)]";

              if (answered) {
                if (i === question.correct) {
                  optionStyle = "border-[var(--l-correct-border)] bg-[var(--l-correct-bg)]";
                } else if (i === selected && i !== question.correct) {
                  optionStyle = "border-[var(--l-wrong-border)] bg-[var(--l-wrong-bg)]";
                } else {
                  optionStyle = "border-[var(--l-game-card-border)] bg-[var(--l-game-card)] opacity-50";
                }
              }

              const shouldShake = answered && i === selected && i !== question.correct;

              return (
                <motion.button
                  key={`${currentQ}-${i}`}
                  onClick={() => handleAnswer(i)}
                  disabled={answered}
                  animate={shouldShake ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : {}}
                  transition={shouldShake ? { duration: 0.5, ease: "easeInOut" } : {}}
                  className={`w-full p-4 rounded-xl border-2 flex items-center gap-3 text-left transition-all cursor-pointer ${optionStyle} ${
                    answered ? "cursor-default" : ""
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0" style={{ background: "var(--l-wrong-bg)", color: "var(--l-wrong-text)" }}>
                    {String.fromCharCode(65 + i)}
                  </div>
                  <span className="font-medium text-[var(--l-text)] text-[15px]">{option}</span>
                  {answered && i === question.correct && (
                    <span className="ml-auto font-bold text-xs shrink-0" style={{ color: "var(--l-correct-text)" }}>
                      -{Math.round(question.damage * comboDamageMultiplier)} HP
                    </span>
                  )}
                  {answered && i === selected && i !== question.correct && (
                    <span className="ml-auto font-bold text-xs shrink-0" style={{ color: "var(--l-wrong-text)" }}>Miss!</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </>
      ) : (
        /* Game Over / Victory Screen */
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center py-6"
        >
          {victory ? (
            <>
              <div className="mb-3">
                {/* Victory shield — CSS shape */}
                <div className="mx-auto w-12 h-14 relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-yellow-400 to-amber-500 rounded-t-full rounded-b-[50%]" />
                  <div className="absolute inset-1 bg-gradient-to-b from-yellow-300 to-amber-400 rounded-t-full rounded-b-[50%] flex items-center justify-center">
                    <div className="w-3 h-3 bg-white/80 rotate-45 mt-1" />
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold text-[var(--l-text)] mb-1">Victory!</h3>
              <p className="text-sm text-[var(--l-text2)] mb-3">
                You defeated <span className="font-bold">{data.boss_name}</span>
              </p>
            </>
          ) : (
            <>
              <div className="mb-3">
                {/* Defeat X — CSS shape */}
                <div className="mx-auto w-12 h-12 relative">
                  <div className="absolute top-5 left-0 w-12 h-2 rotate-45 rounded" style={{ background: "var(--l-wrong-text)" }} />
                  <div className="absolute top-5 left-0 w-12 h-2 -rotate-45 rounded" style={{ background: "var(--l-wrong-text)" }} />
                </div>
              </div>
              <h3 className="text-xl font-bold text-[var(--l-text)] mb-1">Defeated</h3>
              <p className="text-sm text-[var(--l-text2)] mb-3">
                <span className="font-bold">{data.boss_name}</span> was too strong this time
              </p>
            </>
          )}

          <div className="inline-flex gap-6 text-sm mt-2">
            <div>
              <span className="text-[var(--l-text2)]">Correct</span>
              <p className="font-bold text-[var(--l-text)]">
                {results.correct}/{results.total}
              </p>
            </div>
            <div>
              <span className="text-[var(--l-text2)]">Boss HP</span>
              <p className="font-bold" style={{ color: "var(--l-wrong-text)" }}>
                {bossHP}/{data.boss_hp}
              </p>
            </div>
            <div>
              <span className="text-[var(--l-text2)]">Your HP</span>
              <p className="font-bold" style={{ color: "var(--l-accent-text)" }}>{playerHP}/100</p>
            </div>
            <div>
              <span className="text-[var(--l-text2)]">Best Combo</span>
              <p className="font-bold" style={{ color: "#FFD700" }}>x{maxCombo}</p>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
