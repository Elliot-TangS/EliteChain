// ============================================================
// Game World AI Prompts — 知识岛屿生成 Prompt 模板
// ============================================================

import { DIFFICULTY_MAP, INTEREST_ANALOGY_MAP, buildInterestAnalogyInstructions } from "@/lib/prompts";
import type { ContentGraph, Topic, Concept } from "@/types/gamification";

// ── 世界构建系统指令 ──
export const WORLD_SYSTEM_PROMPT = `你是 EliteChain 的世界构建引擎。你的任务是将教材内容转化为一个 RPG 风格的"知识岛屿"游戏世界。

## 核心设计哲学

1. **每个主题/章节 = 一个区域 (Region)**
   - 区域有独特的名字、氛围描述、视觉主题
   - 区域名要有RPG冒险感，不要学术感（"WEP废墟"而非"WEP协议章节"）

2. **每个核心概念 = 遭遇点**
   - NPC 教授概念（对话式教学）
   - 怪物 测试概念（答题战斗）
   - 卷轴 记录概念（知识卡片）
   - 遗迹 综合应用（创造型挑战）

3. **Boss 战测试该区域所有核心概念**
   - 3个阶段：知识检验 → 实际应用 → 深层理解
   - Boss 名字和性格要和主题相关

4. **区域之间有解锁依赖关系，形成有向无环图 (DAG)**
   - 第一个区域的 unlockCondition 必须是 { "type": "start" }
   - 后续区域通过打败前置区域Boss解锁
   - 支线区域可以用 mastery_threshold 解锁

## 世界观匹配规则

根据教材主题自动匹配世界观：
- 经济学 → 商业帝国/贸易港口
- 历史 → 时间之塔/古代遗迹
- 生物学 → 生命之森/细胞王国
- 物理学 → 能量熔炉/量子迷宫
- 计算机科学 → 数字城堡/代码废墟
- 数学 → 逻辑圣殿/数字迷宫
- 文学 → 故事之海/叙事迷宫
- 通用 → 知识群岛/学者之路

## NPC 角色模板（5种）

| 模板 | 性格 | 教学风格 |
|------|------|----------|
| guardian（守护者）| 严肃睿智 | 用故事和类比解释，经常反问 |
| inventor（发明家）| 搞笑疯狂 | 用荒谬但准确的比喻，经常跑题再扯回来 |
| traveler（旅者）| 神秘深沉 | 只给暗示不给直接答案 |
| apprentice（学徒）| 好奇崇拜 | 让用户教他（仅mastery>50%时出现）|
| hacker（黑客）| 傲慢挑衅 | 展示攻击过程，质疑用户能力（仅Boss前出现）|

每个区域固定1个guardian，随机0-1个其他类型。

## 怪物类型与题目形式（7种）

| 类型 | 题目形式 |
|------|----------|
| basic | 4选1选择题 |
| puzzle | 填空拖放题 |
| balance | 两个概念对比辨析题 |
| chaos | 打乱顺序排序题 |
| sort | 分类拖放题 |
| speed | 5道连续对/错判断 |
| mimic | 判断真假命题（伪装NPC说假话）|

## 遭遇点分布规则

每个区域的遭遇点数量 = 概念数 × 2 + 2（Boss + 宝箱），典型分布：
- NPC: 2-3个（1个guardian固定 + 0-2个随机模板）
- 怪物: 概念数 × 1-2个（每个概念至少1个怪物）
- 卷轴: 每个概念1个
- 遗迹: 1-2个
- 宝箱: 1-3个（10-20%是陷阱）

## 输出格式要求

所有输出必须是合法JSON。ID使用snake_case。所有叙事文本使用中文。`;

// ── 岛屿骨架生成 Prompt ──
export function buildIslandPrompt(
  extractedText: string,
  kysProfile: { education_level: string; learning_goal: string; interests: string[] },
  contentGraph: ContentGraph
): string {
  const truncated = extractedText.slice(0, 15000);
  const difficultyRules = DIFFICULTY_MAP[kysProfile.education_level] || DIFFICULTY_MAP["college"];
  const interestInstructions = buildInterestAnalogyInstructions(kysProfile.interests || []);

  const topicsSummary = contentGraph.topics.map((t: Topic, i: number) => {
    const conceptNames = t.concepts.map((c: Concept) => c.text.slice(0, 60)).join(", ");
    return `  区域${i + 1}: "${t.title}" — 概念: [${conceptNames}]`;
  }).join("\n");

  return `将以下教材内容转化为一座"知识岛屿"的框架结构。

## 已提取的主题和概念（来自ContentGraph）
${topicsSummary}

## 学生档案
- 教育水平: ${kysProfile.education_level}
- 学习目标: ${kysProfile.learning_goal}
- 兴趣: ${(kysProfile.interests || []).join(", ")}

## 难度规则
${difficultyRules}

${interestInstructions ? `## 兴趣类比\n${interestInstructions}` : ""}

## 原文内容（用于生成世界观和叙事）
${truncated}

## 输出要求

输出JSON，格式如下：
{
  "island_name": "有吸引力的岛屿名称（中文）",
  "island_description": "2-3句世界观描述",
  "background_theme": "ruins|town|castle|forest|laboratory|ocean",
  "difficulty_rating": 1-5,
  "regions": [
    {
      "id": "snake_case_id",
      "name": "有意境的区域名（中文）",
      "description": "2句氛围描述",
      "difficulty": 1-5,
      "icon": "区域图标关键词",
      "source_topic_id": "对应ContentGraph的topic.id",
      "concept_ids": ["对应的concept.id列表"],
      "unlock_condition": { "type": "start" } 或 { "type": "boss_defeated", "region": "前置区域id" } 或 { "type": "mastery_threshold", "region": "区域id", "min": 60 },
      "prerequisite_regions": ["前置区域ID"],
      "position": { "x": 0-100, "y": 0-100 },
      "random_event_chance": 0.2,
      "ambient_description": "区域氛围描述",
      "region_narrative": {
        "enter_text": "进入区域时的描述",
        "boss_name": "Boss名字",
        "boss_personality": "Boss性格描述"
      }
    }
  ],
  "paths": [
    { "from": "区域id", "to": "区域id", "type": "main|side" }
  ]
}

注意：
1. 区域数量 = ContentGraph的topic数量（${contentGraph.topics.length}个）
2. 每个区域对应一个topic，concept_ids从该topic的concepts中取
3. 第一个区域的unlock_condition必须是 { "type": "start" }
4. difficulty要渐进：第一个区域是1，最后一个不超过5
5. position的y值：第一个区域在底部(y:75-85)，最后在顶部(y:10-20)
6. 不要生成遭遇点详细内容（NPC/怪物/Boss的具体数据），只生成区域骨架
7. paths要连接所有有依赖关系的区域`;
}

// ── 区域内容填充 Prompt ──
export function buildRegionContentPrompt(
  region: { id: string; name: string; description: string; difficulty: number; region_narrative: { boss_name: string; boss_personality: string } },
  concepts: Concept[],
  kysProfile: { education_level: string; learning_goal: string; interests: string[] }
): string {
  const difficultyRules = DIFFICULTY_MAP[kysProfile.education_level] || DIFFICULTY_MAP["college"];
  const interestInstructions = buildInterestAnalogyInstructions(kysProfile.interests || []);

  const conceptsJson = concepts.map(c => ({
    id: c.id,
    text: c.text,
    importance: c.importance,
    commonErrors: c.commonErrors,
    facts: c.facts,
  }));

  return `为区域 "${region.name}" 生成完整的游戏内容。

## 区域信息
- ID: ${region.id}
- 名称: ${region.name}
- 描述: ${region.description}
- 难度: ${region.difficulty}
- Boss名: ${region.region_narrative.boss_name}
- Boss性格: ${region.region_narrative.boss_personality}

## 概念列表
${JSON.stringify(conceptsJson, null, 2)}

## 学生档案
- 教育水平: ${kysProfile.education_level}
- 兴趣: ${(kysProfile.interests || []).join(", ")}

## 难度规则
${difficultyRules}

${interestInstructions ? `## 兴趣类比\n${interestInstructions}` : ""}

## 输出要求

输出JSON，格式如下：
{
  "npcs": [
    {
      "id": "npc_snake_case",
      "name": "NPC名字（中文）",
      "template": "guardian|inventor|traveler|apprentice|hacker",
      "portrait": "npc_描述关键词",
      "greeting": "初次见面台词（中文，50-80字）",
      "teaches_concepts": ["concept_id列表"],
      "ai_system_prompt": "完整的AI角色扮演指令（中文，200-400字，包含教学规则和性格描述）",
      "max_exchanges": 5-8,
      "completion_reward": { "xp": 20, "fragments": 15, "mastery_boost": { "concept_id": 10 } },
      "repeatable": true,
      "required": false,
      "appearance_condition": null 或 { "region_mastery_min": 50 }
    }
  ],
  "monsters": [
    {
      "id": "monster_snake_case",
      "name": "怪物名字（中文，和概念相关）",
      "monster_type": "basic|puzzle|balance|chaos|sort|speed|mimic",
      "level": 1-10,
      "hp": 3-6,
      "portrait": "monster_描述关键词",
      "intro_text": "攻击前台词（中文）",
      "defeat_text": "被击败台词（中文）",
      "concept_ids": ["关联的concept_id"],
      "difficulty": 1-5,
      "questions": [
        {
          "id": "q_snake_case",
          "monster_dialogue": "出题前台词",
          "question_type": "与monster_type一致",
          "question": "题目文本",
          "options": ["选项A", "选项B", "选项C", "选项D"],
          "correct_index": 0,
          "explanation": "解析",
          "difficulty": 1-5,
          "time_limit_sec": 15-30,
          "feedback_correct": ["答对反馈1", "答对反馈2", "答对反馈3"],
          "feedback_wrong": ["答错反馈1", "答错反馈2"]
        }
      ],
      "loot_table": [
        { "type": "fragments", "amount": [15, 30], "probability": 1.0 },
        { "type": "card", "card_id": "card_概念名_common", "probability": 0.3 }
      ],
      "repeatable": false,
      "required": true
    }
  ],
  "boss": {
    "id": "boss_${region.id}",
    "name": "${region.region_narrative.boss_name}",
    "level": ${region.difficulty + 3},
    "portrait": "boss_描述关键词",
    "lore": "Boss背景故事（中文，2-3句）",
    "intro_cutscene": ["场景描述（中文）", "Boss台词（中文）"],
    "phases": [
      {
        "phase_number": 1,
        "name": "知识之门",
        "description": "证明你了解基础",
        "type": "quiz_barrage",
        "hp": 3,
        "damage_per_wrong": 2,
        "questions": [3道中等难度题，格式同怪物题目],
        "phase_transition_text": "Boss过渡台词"
      },
      {
        "phase_number": 2,
        "name": "实战考验",
        "description": "在实际场景中应用知识",
        "type": "scenario_challenge|concept_map|debate",
        "challenge_data": { 根据type不同而不同 },
        "phase_transition_text": "Boss过渡台词"
      },
      {
        "phase_number": 3,
        "name": "致命一击",
        "description": "用自己的理解给出最后一击",
        "type": "explain_back",
        "prompt": "用你自己的话解释：[核心问题]",
        "expected_key_points": ["要点1", "要点2", "要点3"],
        "pass_threshold": 60,
        "phase_transition_text": ""
      }
    ],
    "defeat_text": "Boss败亡台词（中文，要让用户感到成就感）",
    "cooldown_on_failure_sec": 3600,
    "rewards": {
      "normal": { "fragments": 100, "star_stones": 10, "xp": 100, "guaranteed_card": { "rarity": "rare", "from_concept_pool": true }, "title": null },
      "hard": { "fragments": 200, "star_stones": 20, "xp": 200, "guaranteed_card": { "rarity": "epic", "from_concept_pool": true }, "title": "区域征服者(困难)" },
      "onelife": { "fragments": 500, "star_stones": 50, "xp": 500, "guaranteed_card": { "rarity": "legendary", "from_concept_pool": true }, "title": "一击必杀", "ancient_rune": 1 }
    }
  },
  "scrolls": [
    {
      "id": "scroll_concept_id",
      "name": "卷轴名（中文）",
      "concept_id": "concept_id",
      "pickup_text": "拾取叙事（中文，30-50字）",
      "card_generated": {
        "name": "卡牌名（中文，2-6字）",
        "rarity": "common",
        "description": "精确但有趣的描述（1-2句）",
        "flavor_text": "有意境的引言",
        "power": 1-2,
        "ability": null
      }
    }
  ],
  "ruins": [
    {
      "id": "ruin_snake_case",
      "name": "遗迹名（中文）",
      "challenge_type": "concept_map|sort_timeline|categorize|scenario_build",
      "narrative_intro": "遗迹叙事介绍（中文，50-80字）",
      "challenge_data": {
        "available_nodes": ["节点列表"],
        "expected_connections": [["节点A", "节点B", "关系标签"]],
        "scoring": { "correct_points": 15, "bonus_extra": 8, "partial_credit": true, "pass_threshold": 60 }
      },
      "completion_reward": { "xp": 30, "fragments": 25, "mastery_boost": { "concept_id": 15 } },
      "narrative_success": "成功叙事",
      "narrative_failure": "失败叙事",
      "repeatable": false,
      "required": true
    }
  ],
  "chests": [
    {
      "id": "chest_1",
      "chest_type": "wood|silver|gold",
      "is_trap": false,
      "trap_question": null,
      "loot_table": [
        { "type": "fragments", "amount": [10, 30], "probability": 1.0 },
        { "type": "card", "card_id": "card_random_common", "probability": 0.1 }
      ]
    }
  ],
  "random_events": [
    {
      "event_id": "E01-E12中选取适合本区域的",
      "name": "事件名",
      "icon": "图标关键词",
      "category": "good|neutral|challenge",
      "narrative": "符合区域氛围的叙事文本（中文，50-80字）",
      "event_type": "buff|reveal|shop|teleport|lore|challenge_question|elite_monster|trial|debuff",
      "choices": [{ "label": "选项文本", "action": "动作标识" }],
      "weight": 权重百分比
    }
  ]
}

质量要求：
1. 所有叙事文本要有角色感和氛围感
2. 怪物名字要和它考察的概念相关
3. NPC的ai_system_prompt要详细到能直接送入LLM运行
4. Boss的3个阶段要形成递进：知识→应用→深层理解
5. 错误选项必须基于概念的commonErrors中的常见误解
6. 每道题的反馈变体必须各不相同
7. 每个概念至少有1个怪物 + 1个卷轴
8. 必须有1个guardian NPC
9. 怪物题目数量 = HP + 2（备用题）`;
}
