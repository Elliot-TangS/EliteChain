// ============================================================
// World Generation Engine — 知识岛屿生成核心引擎
// ============================================================

import { geminiGenerateJSON } from "@/lib/gemini";
import { createAdminClient } from "@/lib/supabase/admin";
import { getContentGraph, extractContentGraph } from "@/lib/content-graph";
import { WORLD_SYSTEM_PROMPT, buildIslandPrompt, buildRegionContentPrompt } from "@/lib/game-world-prompts";
import type { ContentGraph, Topic, Concept } from "@/types/gamification";
import type {
  Island, Region, EncounterPoint, Boss, IslandPath,
  RegionPosition, UnlockCondition, RandomEvent,
  IslandGenerationResult, RegionContentResult,
  NPCEncounter, MonsterEncounter, ScrollEncounter,
  RuinEncounter, ChestEncounter, BossPhase, BossReward,
} from "@/types/game-world";

// ── 主编排器 ──
export async function generateIsland(
  pdfId: string,
  userId: string
): Promise<IslandGenerationResult> {
  const supabase = createAdminClient();

  // 1. 获取 PDF 文本
  const { data: pdf, error: pdfErr } = await supabase
    .from("pdf_uploads")
    .select("extracted_text")
    .eq("id", pdfId)
    .single();
  if (pdfErr || !pdf?.extracted_text) {
    throw new Error("PDF not found or text not extracted");
  }

  // 2. 获取 KYS 档案
  const { data: kys } = await supabase
    .from("kys_profiles")
    .select("education_level, learning_goal, interests")
    .eq("user_id", userId)
    .single();
  const kysProfile = kys || { education_level: "college", learning_goal: "class_study", interests: [] };

  // 3. 获取或提取 ContentGraph
  let contentGraph = await getContentGraph(pdfId, userId);
  if (!contentGraph) {
    contentGraph = await extractContentGraph(pdf.extracted_text, pdfId, userId);
  }

  // 4. 创建 island 记录 (status: generating)
  const { data: islandRow, error: insertErr } = await supabase
    .from("islands")
    .upsert(
      { pdf_id: pdfId, user_id: userId, name: "生成中...", status: "generating" },
      { onConflict: "pdf_id,user_id" }
    )
    .select("id")
    .single();
  if (insertErr || !islandRow) throw new Error(`Failed to create island: ${insertErr?.message}`);
  const islandId = islandRow.id;

  try {
    // 5. 调用 Gemini 生成岛屿骨架
    const skeletonPrompt = buildIslandPrompt(pdf.extracted_text, kysProfile, contentGraph);
    const skeleton = await geminiGenerateJSON(WORLD_SYSTEM_PROMPT, skeletonPrompt) as RawIslandSkeleton;

    if (!skeleton?.regions || !Array.isArray(skeleton.regions) || skeleton.regions.length === 0) {
      throw new Error("Gemini returned invalid island skeleton: missing regions");
    }

    // 6. 对每个区域生成详细内容（顺序执行，间隔500ms避免429）
    const regions: Region[] = [];
    for (let i = 0; i < skeleton.regions.length; i++) {
      const rawRegion = skeleton.regions[i];
      const topicConcepts = findConceptsForRegion(rawRegion, contentGraph);

      const regionContent = await generateRegionContent(
        rawRegion,
        topicConcepts,
        kysProfile
      );

      // 组装完整 Region
      const region = assembleRegion(rawRegion, regionContent, i);
      regions.push(region);

      // 间隔500ms
      if (i < skeleton.regions.length - 1) {
        await delay(500);
      }
    }

    // 7. 计算拓扑排序和布局
    const sortedRegions = calculateRegionGraph(regions);
    calculateRegionLayout(sortedRegions);

    // 8. 组装路径
    const paths: IslandPath[] = (skeleton.paths || []).map((p: { from: string; to: string; type?: string }) => ({
      from: p.from,
      to: p.to,
      type: (p.type as "main" | "side") || "main",
    }));

    // 9. 计算总遭遇数
    const totalEncounters = sortedRegions.reduce(
      (sum, r) => sum + r.encounterPoints.length + 1, // +1 for boss
      0
    );

    // 10. 更新 islands 表
    const { error: updateErr } = await supabase
      .from("islands")
      .update({
        name: skeleton.island_name || "知识岛屿",
        description: skeleton.island_description || "",
        theme: skeleton.background_theme || "ruins",
        difficulty_rating: skeleton.difficulty_rating || 3,
        regions: sortedRegions,
        paths,
        total_concepts: contentGraph.topics.reduce((s: number, t: Topic) => s + t.concepts.length, 0),
        status: "completed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", islandId);
    if (updateErr) throw new Error(`Failed to update island: ${updateErr.message}`);

    // 11. 初始化用户进度
    await initializeIslandProgress(islandId, userId, sortedRegions);

    // 12. 组装返回结果
    const island: Island = {
      id: islandId,
      pdfId,
      userId,
      name: skeleton.island_name || "知识岛屿",
      description: skeleton.island_description || "",
      backgroundTheme: (skeleton.background_theme as Island["backgroundTheme"]) || "ruins",
      difficultyRating: (skeleton.difficulty_rating as Island["difficultyRating"]) || 3,
      regions: sortedRegions,
      paths,
      totalConcepts: contentGraph.topics.reduce((s: number, t: Topic) => s + t.concepts.length, 0),
      status: "completed",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return {
      island,
      regionCount: sortedRegions.length,
      totalEncounters,
      estimatedPlaytimeMinutes: totalEncounters * 3, // ~3min per encounter
    };
  } catch (err) {
    // 标记失败
    await supabase
      .from("islands")
      .update({ status: "error", error_message: err instanceof Error ? err.message : String(err) })
      .eq("id", islandId);
    throw err;
  }
}

// ── 区域内容生成 ──
async function generateRegionContent(
  rawRegion: RawRegionSkeleton,
  concepts: Concept[],
  kysProfile: { education_level: string; learning_goal: string; interests: string[] }
): Promise<RegionContentResult> {
  const regionInfo = {
    id: rawRegion.id,
    name: rawRegion.name,
    description: rawRegion.description,
    difficulty: rawRegion.difficulty,
    region_narrative: rawRegion.region_narrative || { boss_name: `${rawRegion.name}守护者`, boss_personality: "威严而强大" },
  };

  // 如果概念太多，分批生成
  if (concepts.length > 6) {
    const mid = Math.ceil(concepts.length / 2);
    const batch1 = concepts.slice(0, mid);
    const batch2 = concepts.slice(mid);

    const prompt1 = buildRegionContentPrompt(regionInfo, batch1, kysProfile);
    const raw1 = await geminiGenerateJSON(WORLD_SYSTEM_PROMPT, prompt1) as RawRegionContent;
    await delay(500);
    const prompt2 = buildRegionContentPrompt(regionInfo, batch2, kysProfile);
    const raw2 = await geminiGenerateJSON(WORLD_SYSTEM_PROMPT, prompt2) as RawRegionContent;

    return mergeRegionContent(rawRegion.id, raw1, raw2);
  }

  const prompt = buildRegionContentPrompt(regionInfo, concepts, kysProfile);
  const raw = await geminiGenerateJSON(WORLD_SYSTEM_PROMPT, prompt) as RawRegionContent;

  return parseRegionContent(rawRegion.id, raw);
}

// ── 拓扑排序 & DAG 验证 ──
export function calculateRegionGraph(regions: Region[]): Region[] {
  const idSet = new Set(regions.map(r => r.id));
  const adjList = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const r of regions) {
    adjList.set(r.id, []);
    inDegree.set(r.id, 0);
  }

  // 从 unlockCondition 构建依赖边
  for (const r of regions) {
    const deps = extractDependencies(r.unlockCondition);
    for (const dep of deps) {
      if (idSet.has(dep)) {
        adjList.get(dep)!.push(r.id);
        inDegree.set(r.id, (inDegree.get(r.id) || 0) + 1);
      }
    }
  }

  // Kahn's algorithm
  const queue: string[] = [];
  for (const [id, deg] of inDegree) {
    if (deg === 0) queue.push(id);
  }

  const sorted: string[] = [];
  while (queue.length > 0) {
    const node = queue.shift()!;
    sorted.push(node);
    for (const neighbor of adjList.get(node) || []) {
      const newDeg = (inDegree.get(neighbor) || 1) - 1;
      inDegree.set(neighbor, newDeg);
      if (newDeg === 0) queue.push(neighbor);
    }
  }

  // 如果有环，强制排序（按原始顺序）
  if (sorted.length < regions.length) {
    console.warn("Cycle detected in region graph, falling back to original order");
    for (const r of regions) {
      if (!sorted.includes(r.id)) sorted.push(r.id);
    }
  }

  // 分配 order
  const orderMap = new Map(sorted.map((id, i) => [id, i]));
  const result = regions.map(r => ({
    ...r,
    order: orderMap.get(r.id) || 0,
    connections: (adjList.get(r.id) || []).filter(id => idSet.has(id)),
  }));

  return result.sort((a, b) => a.order - b.order);
}

// ── 地图布局计算 ──
export function calculateRegionLayout(regions: Region[]): void {
  if (regions.length === 0) return;

  const maxOrder = Math.max(...regions.map(r => r.order));

  // 按 order 分层
  const layers = new Map<number, Region[]>();
  for (const r of regions) {
    const layer = layers.get(r.order) || [];
    layer.push(r);
    layers.set(r.order, layer);
  }

  for (const [order, layerRegions] of layers) {
    // Y: 底部(80) → 顶部(15)
    const y = maxOrder === 0 ? 50 : 80 - (order / maxOrder) * 65;

    // X: 均匀分布
    const count = layerRegions.length;
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 50 : 20 + (i / (count - 1)) * 60;
      layerRegions[i].position = { x: Math.round(x), y: Math.round(y) };
    }
  }
}

// ── 初始化岛屿进度 ──
export async function initializeIslandProgress(
  islandId: string,
  userId: string,
  regions: Region[]
): Promise<void> {
  if (regions.length === 0) return;

  const supabase = createAdminClient();
  const firstRegionId = regions[0].id;
  const firstConnections = new Set(regions[0].connections);

  const rows = regions.map(r => ({
    island_id: islandId,
    user_id: userId,
    region_id: r.id,
    status: r.id === firstRegionId
      ? "available"
      : firstConnections.has(r.id)
        ? "fog"
        : "locked",
    encounters_completed: [],
    boss_defeated: false,
    mastery: 0,
    xp_earned: 0,
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from("user_region_progress")
    .upsert(rows, { onConflict: "island_id,user_id,region_id" });
  if (error) throw new Error(`Failed to initialize progress: ${error.message}`);
}

// ── 解锁条件评估 ──
export async function evaluateUnlockCondition(
  condition: UnlockCondition,
  islandId: string,
  userId: string
): Promise<boolean> {
  const supabase = createAdminClient();

  switch (condition.type) {
    case "start":
      return true;

    case "boss_defeated": {
      const { data } = await supabase
        .from("user_region_progress")
        .select("boss_defeated")
        .eq("island_id", islandId)
        .eq("user_id", userId)
        .eq("region_id", condition.region)
        .single();
      return data?.boss_defeated === true;
    }

    case "mastery_threshold": {
      const { data } = await supabase
        .from("user_region_progress")
        .select("mastery")
        .eq("island_id", islandId)
        .eq("user_id", userId)
        .eq("region_id", condition.region)
        .single();
      return (data?.mastery || 0) >= condition.min;
    }

    case "key_item": {
      const { data } = await supabase
        .from("user_region_progress")
        .select("key_items_collected")
        .eq("island_id", islandId)
        .eq("user_id", userId);
      const allItems = (data || []).flatMap(r => r.key_items_collected || []);
      return allItems.includes(condition.itemId);
    }

    case "multi": {
      const results = await Promise.all(
        condition.conditions.map(c => evaluateUnlockCondition(c, islandId, userId))
      );
      return results.every(Boolean);
    }

    default:
      return false;
  }
}

// ============================================================
// 内部辅助函数和类型
// ============================================================

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ── Raw types from Gemini responses ──
interface RawIslandSkeleton {
  island_name: string;
  island_description: string;
  background_theme: string;
  difficulty_rating: number;
  regions: RawRegionSkeleton[];
  paths: { from: string; to: string; type?: string }[];
}

interface RawRegionSkeleton {
  id: string;
  name: string;
  description: string;
  difficulty: number;
  icon?: string;
  source_topic_id?: string;
  concept_ids?: string[];
  unlock_condition: Record<string, unknown>;
  prerequisite_regions?: string[];
  position?: { x: number; y: number };
  random_event_chance?: number;
  ambient_description?: string;
  region_narrative?: { enter_text?: string; boss_name: string; boss_personality: string };
}

interface RawRegionContent {
  npcs?: Record<string, unknown>[];
  monsters?: Record<string, unknown>[];
  boss?: Record<string, unknown>;
  scrolls?: Record<string, unknown>[];
  ruins?: Record<string, unknown>[];
  chests?: Record<string, unknown>[];
  random_events?: Record<string, unknown>[];
}

// ── 从 ContentGraph 查找区域对应的概念 ──
function findConceptsForRegion(rawRegion: RawRegionSkeleton, graph: ContentGraph): Concept[] {
  // 优先用 concept_ids 精确匹配
  if (rawRegion.concept_ids?.length) {
    const allConcepts = graph.topics.flatMap(t => t.concepts);
    const matched = rawRegion.concept_ids
      .map(id => allConcepts.find(c => c.id === id))
      .filter((c): c is Concept => c !== undefined);
    if (matched.length > 0) return matched;
  }

  // 回退：用 source_topic_id 匹配
  if (rawRegion.source_topic_id) {
    const topic = graph.topics.find(t => t.id === rawRegion.source_topic_id);
    if (topic) return topic.concepts;
  }

  // 最终回退：按区域顺序取对应 topic
  const regionIndex = parseInt(rawRegion.id.replace(/\D/g, "")) || 0;
  const topic = graph.topics[regionIndex];
  return topic?.concepts || [];
}

// ── 从 UnlockCondition 提取依赖的区域ID ──
function extractDependencies(condition: UnlockCondition): string[] {
  switch (condition.type) {
    case "start": return [];
    case "boss_defeated": return [condition.region];
    case "mastery_threshold": return [condition.region];
    case "key_item": return [];
    case "multi": return condition.conditions.flatMap(extractDependencies);
    default: return [];
  }
}

// ── 解析 Gemini 返回的 UnlockCondition ──
function parseUnlockCondition(raw: Record<string, unknown>): UnlockCondition {
  const t = raw.type as string;
  if (t === "start") return { type: "start" };
  if (t === "boss_defeated") return { type: "boss_defeated", region: raw.region as string };
  if (t === "mastery_threshold") return { type: "mastery_threshold", region: raw.region as string, min: (raw.min as number) || 60 };
  if (t === "key_item") return { type: "key_item", itemId: raw.itemId as string || raw.item_id as string };
  if (t === "multi") {
    const conditions = (raw.conditions as Record<string, unknown>[]) || [];
    return { type: "multi", conditions: conditions.map(parseUnlockCondition) };
  }
  return { type: "start" }; // fallback
}

// ── 组装完整 Region ──
function assembleRegion(raw: RawRegionSkeleton, content: RegionContentResult, index: number): Region {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    difficulty: (raw.difficulty || index + 1) as Region["difficulty"],
    position: raw.position || { x: 50, y: 50 },
    icon: raw.icon || "default",
    connections: raw.prerequisite_regions || [],
    unlockCondition: parseUnlockCondition(raw.unlock_condition || { type: index === 0 ? "start" : "boss_defeated" }),
    encounterPoints: content.encounterPoints,
    boss: content.boss,
    randomEventChance: raw.random_event_chance || 0.2,
    ambientDescription: raw.ambient_description || raw.description,
    fogOfWar: index > 1,
    order: index,
    conceptIds: raw.concept_ids || [],
    totalEncounters: content.encounterPoints.length + 1,
    completedEncounters: 0,
    mastery: 0,
    bossDefeated: false,
  };
}

// ── 解析区域内容 ──
function parseRegionContent(regionId: string, raw: RawRegionContent): RegionContentResult {
  const encounters: EncounterPoint[] = [];

  // NPCs
  for (const npc of raw.npcs || []) {
    encounters.push(parseNPC(npc));
  }

  // Monsters
  for (const monster of raw.monsters || []) {
    encounters.push(parseMonster(monster));
  }

  // Scrolls
  for (const scroll of raw.scrolls || []) {
    encounters.push(parseScroll(scroll));
  }

  // Ruins
  for (const ruin of raw.ruins || []) {
    encounters.push(parseRuin(ruin));
  }

  // Chests
  for (const chest of raw.chests || []) {
    encounters.push(parseChest(chest));
  }

  // Boss
  const boss = parseBoss(regionId, raw.boss || {});

  // Random events
  const randomEvents = (raw.random_events || []).map(parseRandomEvent);

  return { regionId, encounterPoints: encounters, boss, randomEvents };
}

// ── 合并两批区域内容 ──
function mergeRegionContent(regionId: string, raw1: RawRegionContent, raw2: RawRegionContent): RegionContentResult {
  const merged: RawRegionContent = {
    npcs: [...(raw1.npcs || []), ...(raw2.npcs || [])],
    monsters: [...(raw1.monsters || []), ...(raw2.monsters || [])],
    boss: raw1.boss || raw2.boss,
    scrolls: [...(raw1.scrolls || []), ...(raw2.scrolls || [])],
    ruins: [...(raw1.ruins || []), ...(raw2.ruins || [])],
    chests: [...(raw1.chests || []), ...(raw2.chests || [])],
    random_events: [...(raw1.random_events || []), ...(raw2.random_events || [])],
  };
  return parseRegionContent(regionId, merged);
}

// ── 个体解析器 ──

function parseNPC(raw: Record<string, unknown>): NPCEncounter {
  return {
    type: "npc",
    id: s(raw.id) || `npc_${Date.now()}`,
    name: s(raw.name) || "未知NPC",
    template: (s(raw.template) as NPCEncounter["template"]) || "guardian",
    portrait: s(raw.portrait) || "npc_default",
    position: parsePos(raw.position),
    greeting: s(raw.greeting) || "",
    teachesConcepts: arr(raw.teaches_concepts),
    aiSystemPrompt: s(raw.ai_system_prompt) || "",
    maxExchanges: n(raw.max_exchanges) || 6,
    completionReward: {
      xp: n((raw.completion_reward as Record<string, unknown>)?.xp) || 20,
      fragments: n((raw.completion_reward as Record<string, unknown>)?.fragments) || 15,
      masteryBoost: (raw.completion_reward as Record<string, unknown>)?.mastery_boost as Record<string, number> || {},
    },
    repeatable: raw.repeatable !== false,
    required: raw.required === true,
    appearanceCondition: raw.appearance_condition
      ? { regionMasteryMin: n((raw.appearance_condition as Record<string, unknown>)?.region_mastery_min) || 50 }
      : undefined,
  };
}

function parseMonster(raw: Record<string, unknown>): MonsterEncounter {
  return {
    type: "monster",
    id: s(raw.id) || `monster_${Date.now()}`,
    name: s(raw.name) || "未知怪物",
    monsterType: (s(raw.monster_type) as MonsterEncounter["monsterType"]) || "basic",
    level: n(raw.level) || 1,
    hp: n(raw.hp) || 3,
    portrait: s(raw.portrait) || "monster_default",
    position: parsePos(raw.position),
    introText: s(raw.intro_text) || "",
    defeatText: s(raw.defeat_text) || "",
    conceptIds: arr(raw.concept_ids),
    questions: ((raw.questions as Record<string, unknown>[]) || []).map(parseBattleQuestion),
    lootTable: ((raw.loot_table as Record<string, unknown>[]) || []).map(parseLootEntry),
    repeatable: raw.repeatable === true,
    required: raw.required !== false,
    difficulty: (n(raw.difficulty) || 1) as MonsterEncounter["difficulty"],
  };
}

function parseScroll(raw: Record<string, unknown>): ScrollEncounter {
  const card = (raw.card_generated || {}) as Record<string, unknown>;
  return {
    type: "scroll",
    id: s(raw.id) || `scroll_${Date.now()}`,
    name: s(raw.name) || "知识卷轴",
    conceptId: s(raw.concept_id) || "",
    position: parsePos(raw.position),
    pickupText: s(raw.pickup_text) || "",
    cardGenerated: {
      name: s(card.name) || "知识卡",
      rarity: (s(card.rarity) as ScrollEncounter["cardGenerated"]["rarity"]) || "common",
      description: s(card.description) || "",
      flavorText: s(card.flavor_text) || "",
      power: n(card.power) || 1,
      ability: card.ability ? {
        name: s((card.ability as Record<string, unknown>).name) || "",
        description: s((card.ability as Record<string, unknown>).description) || "",
        effect: s((card.ability as Record<string, unknown>).effect) || "",
      } : null,
    },
    repeatable: false,
    required: false,
  };
}

function parseRuin(raw: Record<string, unknown>): RuinEncounter {
  const cd = (raw.challenge_data || {}) as Record<string, unknown>;
  const scoring = (cd.scoring || {}) as Record<string, unknown>;
  return {
    type: "ruin",
    id: s(raw.id) || `ruin_${Date.now()}`,
    name: s(raw.name) || "遗迹挑战",
    challengeType: (s(raw.challenge_type) as RuinEncounter["challengeType"]) || "concept_map",
    position: parsePos(raw.position),
    narrativeIntro: s(raw.narrative_intro) || "",
    challengeData: {
      availableNodes: cd.available_nodes as string[],
      expectedConnections: cd.expected_connections as [string, string, string][],
      items: cd.items as string[],
      correctOrder: cd.correct_order as string[],
      categories: cd.categories as { name: string; correctItems: string[] }[],
      scoring: {
        correctPoints: n(scoring.correct_points) || 15,
        bonusExtra: n(scoring.bonus_extra) || 8,
        partialCredit: scoring.partial_credit !== false,
        passThreshold: n(scoring.pass_threshold) || 60,
      },
    },
    completionReward: {
      xp: n((raw.completion_reward as Record<string, unknown>)?.xp) || 30,
      fragments: n((raw.completion_reward as Record<string, unknown>)?.fragments) || 25,
      masteryBoost: (raw.completion_reward as Record<string, unknown>)?.mastery_boost as Record<string, number>,
    },
    narrativeSuccess: s(raw.narrative_success) || "",
    narrativeFailure: s(raw.narrative_failure) || "",
    repeatable: raw.repeatable === true,
    required: raw.required !== false,
  };
}

function parseChest(raw: Record<string, unknown>): ChestEncounter {
  return {
    type: "chest",
    id: s(raw.id) || `chest_${Date.now()}`,
    chestType: (s(raw.chest_type) as ChestEncounter["chestType"]) || "wood",
    position: parsePos(raw.position),
    isTrap: raw.is_trap === true,
    trapQuestion: raw.trap_question ? parseBattleQuestion(raw.trap_question as Record<string, unknown>) : undefined,
    lootTable: ((raw.loot_table as Record<string, unknown>[]) || []).map(parseLootEntry),
    repeatable: false,
    required: false,
  };
}

function parseBoss(regionId: string, raw: Record<string, unknown>): Boss {
  const rewards = (raw.rewards || {}) as Record<string, Record<string, unknown>>;
  return {
    id: s(raw.id) || `boss_${regionId}`,
    name: s(raw.name) || "区域守护者",
    regionId,
    level: n(raw.level) || 5,
    portrait: s(raw.portrait) || "boss_default",
    lore: s(raw.lore) || "",
    introCutscene: arr(raw.intro_cutscene),
    phases: ((raw.phases as Record<string, unknown>[]) || []).map(parseBossPhase),
    difficultyModes: {
      normal: { playerHp: 3, hintsAllowed: 2, itemsAllowed: true, rewardMultiplier: 1 },
      hard: { playerHp: 3, hintsAllowed: 0, itemsAllowed: false, rewardMultiplier: 2 },
      onelife: { playerHp: 1, hintsAllowed: 0, itemsAllowed: false, rewardMultiplier: 5 },
    },
    rewards: {
      normal: parseBossReward(rewards.normal || {}),
      hard: parseBossReward(rewards.hard || {}),
      onelife: parseBossReward(rewards.onelife || {}),
    },
    defeatText: s(raw.defeat_text) || "",
    cooldownOnFailureSec: n(raw.cooldown_on_failure_sec) || 3600,
  };
}

function parseBossPhase(raw: Record<string, unknown>): BossPhase {
  return {
    phaseNumber: n(raw.phase_number) || 1,
    name: s(raw.name) || "",
    description: s(raw.description) || "",
    type: (s(raw.type) as BossPhase["type"]) || "quiz_barrage",
    hp: n(raw.hp),
    damagePerWrong: n(raw.damage_per_wrong),
    questions: raw.questions ? (raw.questions as Record<string, unknown>[]).map(parseBattleQuestion) : undefined,
    challengeData: raw.challenge_data as Record<string, unknown>,
    prompt: s(raw.prompt),
    expectedKeyPoints: raw.expected_key_points as string[],
    passThreshold: n(raw.pass_threshold),
    phaseTransitionText: s(raw.phase_transition_text) || "",
  };
}

function parseBossReward(raw: Record<string, unknown>): BossReward {
  return {
    fragments: n(raw.fragments) || 100,
    starStones: n(raw.star_stones) || 10,
    xp: n(raw.xp) || 100,
    guaranteedCard: raw.guaranteed_card ? {
      rarity: s((raw.guaranteed_card as Record<string, unknown>).rarity) || "rare",
      fromConceptPool: (raw.guaranteed_card as Record<string, unknown>).from_concept_pool !== false,
    } : null,
    title: s(raw.title) || null,
    ancientRune: n(raw.ancient_rune),
  };
}

function parseBattleQuestion(raw: Record<string, unknown>) {
  return {
    id: s(raw.id) || `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    monsterDialogue: s(raw.monster_dialogue) || "",
    questionType: (s(raw.question_type) || "basic") as MonsterEncounter["monsterType"],
    question: s(raw.question) || "",
    options: raw.options as string[],
    blanks: raw.blanks as string[],
    correctOrder: raw.correct_order as string[],
    categories: raw.categories as { name: string; items: string[] }[],
    statements: raw.statements as { text: string; correct: boolean }[],
    correctIndex: n(raw.correct_index),
    explanation: s(raw.explanation) || "",
    difficulty: (n(raw.difficulty) || 1) as 1 | 2 | 3 | 4 | 5,
    timeLimitSec: n(raw.time_limit_sec),
    feedbackCorrect: (raw.feedback_correct as string[]) || ["答对了！"],
    feedbackWrong: (raw.feedback_wrong as string[]) || ["再想想。"],
  };
}

function parseLootEntry(raw: Record<string, unknown>) {
  return {
    type: (s(raw.type) || "fragments") as "fragments" | "star_stones" | "ancient_runes" | "card" | "item",
    amount: raw.amount as [number, number],
    cardId: s(raw.card_id),
    itemId: s(raw.item_id),
    probability: (raw.probability as number) || 1,
  };
}

function parseRandomEvent(raw: Record<string, unknown>): RandomEvent {
  return {
    eventId: s(raw.event_id) || "E01",
    name: s(raw.name) || "",
    icon: s(raw.icon) || "",
    category: (s(raw.category) || "neutral") as RandomEvent["category"],
    narrative: s(raw.narrative) || "",
    eventType: (s(raw.event_type) || "lore") as RandomEvent["eventType"],
    choices: ((raw.choices as Record<string, unknown>[]) || []).map(c => ({
      label: s(c.label) || "",
      action: s(c.action) || "dismiss",
      narrative: s(c.narrative),
    })),
    question: raw.question ? parseBattleQuestion(raw.question as Record<string, unknown>) : undefined,
    reward: raw.reward ? {
      xp: n((raw.reward as Record<string, unknown>).xp) || 0,
      fragments: n((raw.reward as Record<string, unknown>).fragments) || 0,
    } : undefined,
    penalty: raw.penalty as RandomEvent["penalty"],
    weight: (raw.weight as number) || 10,
  };
}

// ── 安全类型转换工具 ──
function s(v: unknown): string { return typeof v === "string" ? v : ""; }
function n(v: unknown): number | undefined { return typeof v === "number" ? v : undefined; }
function arr(v: unknown): string[] { return Array.isArray(v) ? v.map(String) : []; }
function parsePos(v: unknown): RegionPosition {
  if (v && typeof v === "object" && "x" in v && "y" in v) {
    return { x: (v as { x: number }).x || 50, y: (v as { y: number }).y || 50 };
  }
  return { x: 50, y: 50 };
}
