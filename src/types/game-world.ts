// ============================================================
// Game World Types — 知识岛屿 RPG 游戏化系统
// ============================================================

// ── 岛屿主题 ──
export type IslandTheme =
  | "ruins"       // 废墟
  | "town"        // 小镇
  | "castle"      // 城堡
  | "forest"      // 森林
  | "laboratory"  // 实验室
  | "ocean";      // 海洋

// ── 岛屿 (顶层容器) ──
export interface Island {
  id: string;
  pdfId: string;
  userId: string;
  name: string;
  description: string;
  backgroundTheme: IslandTheme;
  difficultyRating: 1 | 2 | 3 | 4 | 5;
  regions: Region[];
  paths: IslandPath[];
  totalConcepts: number;
  status: "generating" | "completed" | "error";
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IslandPath {
  from: string;  // region_id
  to: string;    // region_id
  type: "main" | "side";
}

// ── 区域 ──
export interface Region {
  id: string;
  name: string;
  description: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  position: RegionPosition;
  icon: string;
  connections: string[];           // 可通向的 region IDs
  unlockCondition: UnlockCondition;
  encounterPoints: EncounterPoint[];
  boss: Boss;
  randomEventChance: number;       // 0-1, 每次移动触发概率
  ambientDescription: string;
  fogOfWar: boolean;
  order: number;                   // 拓扑排序序号
  conceptIds: string[];            // 链接到 ContentGraph concept IDs
  sourcePageRange?: string;        // 对应PDF页码范围
  totalEncounters: number;
  completedEncounters: number;
  mastery: number;                 // 0-100
  bossDefeated: boolean;
}

export interface RegionPosition {
  x: number;  // 百分比坐标 0-100
  y: number;
}

// ── 解锁条件 (递归联合类型) ──
export type UnlockCondition =
  | { type: "start" }
  | { type: "boss_defeated"; region: string }
  | { type: "mastery_threshold"; region: string; min: number }
  | { type: "key_item"; itemId: string }
  | { type: "multi"; conditions: UnlockCondition[] };

// ── 遭遇点 (判别联合) ──
export type EncounterPoint =
  | NPCEncounter
  | MonsterEncounter
  | ScrollEncounter
  | RuinEncounter
  | ChestEncounter;

// ── NPC 角色模板 ──
export type NPCTemplate = "guardian" | "inventor" | "traveler" | "apprentice" | "hacker";

export interface NPCEncounter {
  type: "npc";
  id: string;
  name: string;
  template: NPCTemplate;
  portrait: string;
  position: RegionPosition;
  greeting: string;
  teachesConcepts: string[];       // concept IDs
  aiSystemPrompt: string;
  maxExchanges: number;
  completionReward: LootReward;
  repeatable: boolean;
  required: boolean;
  appearanceCondition?: { regionMasteryMin: number };
}

// ── 怪物类型 ──
export type MonsterType =
  | "basic"    // 4选1
  | "puzzle"   // 填空拖放
  | "balance"  // 对比选择
  | "chaos"    // 排序
  | "sort"     // 分类
  | "speed"    // 连续对错判断
  | "mimic";   // 判断真假命题

export interface MonsterEncounter {
  type: "monster";
  id: string;
  name: string;
  monsterType: MonsterType;
  level: number;
  hp: number;
  portrait: string;
  position: RegionPosition;
  introText: string;
  defeatText: string;
  conceptIds: string[];
  questions: BattleQuestion[];     // HP+2 道题
  lootTable: LootEntry[];
  repeatable: boolean;
  required: boolean;
  difficulty: 1 | 2 | 3 | 4 | 5;
}

// ── 战斗题目 ──
export interface BattleQuestion {
  id: string;
  monsterDialogue: string;         // 怪物出题前台词
  questionType: MonsterType;
  question: string;
  options?: string[];              // 4选1 / 对比选择
  blanks?: string[];               // 填空题的空格答案
  correctOrder?: string[];         // 排序题正确顺序
  categories?: { name: string; items: string[] }[];  // 分类题
  statements?: { text: string; correct: boolean }[];  // 对错判断 / 真假命题
  correctIndex?: number;           // 4选1正确选项索引
  explanation: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  timeLimitSec?: number;
  feedbackCorrect: string[];       // 3条不同的答对反馈
  feedbackWrong: string[];         // 2条不同的答错反馈
}

// ── 信心赌注 ──
export type WagerLevel = "safe" | "confident" | "all_in" | "critical";

export interface WagerConfig {
  level: WagerLevel;
  rewardFragments: number;
  penaltyFragments: number;
  penaltyHp: boolean;              // critical 答错额外扣HP
  requiredCombo?: number;          // critical 需要 combo >= 3
  uiColor: string;
}

// ── Boss 战 ──
export type BossPhaseType =
  | "quiz_barrage"
  | "scenario_challenge"
  | "explain_back"
  | "concept_map"
  | "speed_trial"
  | "debate";

export interface BossPhase {
  phaseNumber: number;
  name: string;
  description: string;
  type: BossPhaseType;
  hp?: number;                     // quiz_barrage 阶段的HP
  damagePerWrong?: number;
  questions?: BattleQuestion[];    // quiz_barrage / speed_trial
  challengeData?: Record<string, unknown>;  // scenario / concept_map
  prompt?: string;                 // explain_back
  expectedKeyPoints?: string[];    // explain_back 评分要点
  passThreshold?: number;          // 0-100
  phaseTransitionText: string;     // Boss台词过渡
}

export interface BossDifficultyMode {
  playerHp: number;
  hintsAllowed: number;
  itemsAllowed: boolean;
  rewardMultiplier: number;
}

export interface BossReward {
  fragments: number;
  starStones: number;
  xp: number;
  guaranteedCard: { rarity: string; fromConceptPool: boolean } | null;
  title: string | null;
  ancientRune?: number;
}

export interface Boss {
  id: string;
  name: string;
  regionId: string;
  level: number;
  portrait: string;
  lore: string;
  introCutscene: string[];
  phases: BossPhase[];
  difficultyModes: {
    normal: BossDifficultyMode;
    hard: BossDifficultyMode;
    onelife: BossDifficultyMode;
  };
  rewards: {
    normal: BossReward;
    hard: BossReward;
    onelife: BossReward;
  };
  defeatText: string;
  cooldownOnFailureSec: number;
}

// ── 卷轴 ──
export interface ScrollEncounter {
  type: "scroll";
  id: string;
  name: string;
  conceptId: string;
  position: RegionPosition;
  pickupText: string;
  cardGenerated: {
    name: string;
    rarity: "common" | "rare" | "epic" | "legendary";
    description: string;
    flavorText: string;
    power: number;
    ability: { name: string; description: string; effect: string } | null;
  };
  repeatable: false;
  required: false;
}

// ── 遗迹挑战 ──
export type RuinChallengeType = "concept_map" | "sort_timeline" | "categorize" | "scenario_build";

export interface RuinEncounter {
  type: "ruin";
  id: string;
  name: string;
  challengeType: RuinChallengeType;
  position: RegionPosition;
  narrativeIntro: string;
  challengeData: {
    availableNodes?: string[];
    expectedConnections?: [string, string, string][];
    items?: string[];
    correctOrder?: string[];
    categories?: { name: string; correctItems: string[] }[];
    scoring: { correctPoints: number; bonusExtra: number; partialCredit: boolean; passThreshold: number };
  };
  completionReward: LootReward;
  narrativeSuccess: string;
  narrativeFailure: string;
  repeatable: boolean;
  required: boolean;
}

// ── 宝箱 ──
export type ChestType = "wood" | "silver" | "gold";

export interface ChestEncounter {
  type: "chest";
  id: string;
  chestType: ChestType;
  position: RegionPosition;
  isTrap: boolean;
  trapQuestion?: BattleQuestion;
  lootTable: LootEntry[];
  repeatable: false;
  required: false;
}

// ── 掉落系统 ──
export interface LootEntry {
  type: "fragments" | "star_stones" | "ancient_runes" | "card" | "item";
  amount?: [number, number];       // [min, max] 范围
  cardId?: string;
  itemId?: string;
  probability: number;             // 0-1
}

export interface LootReward {
  xp: number;
  fragments: number;
  starStones?: number;
  masteryBoost?: Record<string, number>;  // conceptId → boost amount
  card?: { rarity: string; fromConceptPool: boolean };
}

// ── 随机事件 ──
export type RandomEventCategory = "good" | "neutral" | "challenge";

export interface RandomEvent {
  eventId: string;                 // E01-E12
  name: string;
  icon: string;
  category: RandomEventCategory;
  narrative: string;
  eventType: "buff" | "reveal" | "shop" | "teleport" | "lore" | "challenge_question" | "elite_monster" | "trial" | "debuff";
  choices: { label: string; action: string; narrative?: string }[];
  question?: BattleQuestion;       // 挑战事件的题目
  reward?: LootReward;
  penalty?: { fragments?: number; debuff?: string };
  weight: number;                  // 权重百分比
}

// ── 用户进度 ──
export type RegionStatus = "locked" | "fog" | "available" | "in_progress" | "conquered";

export interface RegionProgress {
  regionId: string;
  status: RegionStatus;
  encountersCompleted: string[];
  bossDefeated: boolean;
  bossBestMode: "normal" | "hard" | "onelife" | null;
  mastery: number;                 // 0-100
  keyItemsCollected: string[];
  xpEarned: number;
  updatedAt: string;
}

export interface IslandProgress {
  islandId: string;
  userId: string;
  regionProgress: RegionProgress[];
  totalXpEarned: number;
  totalEncountersCompleted: number;
  currentRegionId: string | null;
  startedAt: string;
  lastPlayedAt: string;
}

// ── 战斗运行时状态 ──
export interface BattleState {
  battleId: string;
  encounterId: string;
  encounterType: "monster" | "boss";
  currentQuestionIndex: number;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  comboCount: number;
  shieldActive: boolean;
  currentWager: WagerLevel;
  questionsAnswered: {
    questionIndex: number;
    correct: boolean;
    timeSpentSec: number;
    wager: WagerLevel;
    fragmentsEarned: number;
  }[];
  phase: number;                   // Boss多阶段
  battleLog: string[];
}

// ── 生成结果 ──
export interface IslandGenerationResult {
  island: Island;
  regionCount: number;
  totalEncounters: number;
  estimatedPlaytimeMinutes: number;
}

export interface RegionContentResult {
  regionId: string;
  encounterPoints: EncounterPoint[];
  boss: Boss;
  randomEvents: RandomEvent[];
}
