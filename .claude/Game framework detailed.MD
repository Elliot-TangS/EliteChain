# AI+Edu 游戏化系统 — 完整框架设计

> 本文档是**框架规格书**。所有标注 `[AI生成]` 的部分由后端 AI 根据上传的 PDF 内容自动填充。
> 人工只需要搭建框架和渲染引擎，内容全部由 AI 产出。

---

## 目录

1. [世界生成系统 — PDF 变成游戏世界](#一世界生成系统)
2. [区域系统 — 每个区域里有什么](#二区域系统)
3. [角色与装备系统](#三角色与装备系统)
4. [战斗系统 — 完整规则](#四战斗系统)
5. [Boss 战系统 — 多阶段设计](#五boss-战系统)
6. [NPC 对话系统 — AI 驱动的叙事学习](#六npc-对话系统)
7. [卡牌系统 — 收集与战斗](#七卡牌系统)
8. [经济系统 — 三货币设计](#八经济系统)
9. [随机事件系统](#九随机事件系统)
10. [每日系统 — 留存设计](#十每日系统)
11. [错题复仇系统](#十一错题复仇系统)
12. [PvP 竞技系统](#十二pvp-竞技系统)
13. [成就系统](#十三成就系统)
14. [AI 内容生成管线 — Prompt 模板](#十四ai-内容生成管线)
15. [数据模型](#十五数据模型)
16. [前端渲染规格](#十六前端渲染规格)

---

## 一、世界生成系统

### 1.1 核心概念

用户上传 PDF → AI 分析 → 生成一座**知识岛屿 (Knowledge Island)**。

一座岛屿就是一门课/一本书/一份材料的完整游戏化学习空间。

### 1.2 岛屿结构

```
一座岛屿 (Island)
├── 元信息: 岛名、描述、总区域数、难度评级
├── 区域 (Region) × N个 （对应 PDF 中的章节/主题）
│   ├── 元信息: 区域名、描述、解锁条件、难度等级
│   ├── 概念 (Concept) × M个 （该主题下的知识点）
│   ├── NPC × 2-3个 [AI生成]
│   ├── 怪物 × 3-6个 [AI生成]
│   ├── Boss × 1个 [AI生成]
│   ├── 宝箱 × 1-3个
│   ├── 卷轴(知识卡片) × M个 [AI生成]
│   ├── 遗迹挑战 × 1-2个 [AI生成]
│   └── 随机事件池 [AI生成]
└── 区域之间的解锁关系（有向图）
```

### 1.3 AI 岛屿生成流程

```
步骤1: PDF文本提取
  输入: PDF文件
  输出: 纯文本(按页/按章节分割)

步骤2: 结构分析 [AI]
  输入: 纯文本
  输出: {
    island_name: "WLAN安全之岛",
    island_description: "在无线世界的迷雾中...",
    difficulty_rating: 3,  // 1-5
    regions: [
      {
        title: "WEP废墟",
        source_pages: [4, 5, 6, 7, 8, 9, 10, 11, 12],
        description: "古老加密协议的遗迹，安全研究者的考古现场",
        difficulty: 1,
        unlock_condition: null,  // 第一个区域免费解锁
        concepts: [...],
        prerequisite_regions: []
      },
      {
        title: "802.1X小镇",
        source_pages: [18, 19, 20, ...],
        description: "企业认证体系的繁忙小镇...",
        difficulty: 2,
        unlock_condition: "defeat_boss:wep_ruins",
        prerequisite_regions: ["wep_ruins"]
      },
      ...
    ]
  }

步骤3: 区域内容填充 [AI] (对每个区域分别执行)
  输入: 区域的原文内容 + 概念列表
  输出: 该区域的完整游戏内容 (NPC、怪物、Boss、卷轴等，下面分别详述)

步骤4: 关系图计算
  根据 prerequisite_regions 生成岛屿地图的有向图
  计算最短通关路径和可选支线路径
```

### 1.4 岛屿地图数据结构

```json
{
  "island_id": "uuid",
  "name": "WLAN安全之岛",
  "description": "[AI生成] 在无线世界的深处...",
  "background_theme": "tech_ruins", // 前端用于选择地图皮肤
  "regions": [
    {
      "region_id": "wep_ruins",
      "name": "WEP废墟",
      "description": "[AI生成]",
      "difficulty": 1,
      "position": { "x": 50, "y": 80 }, // 地图上的位置(百分比坐标)
      "icon": "ruins",
      "status": "available", // locked | available | in_progress | conquered
      "unlock_condition": null,
      "connections": ["ieee_8021x_town"], // 可以通向哪些区域
      "fog": false, // 是否被迷雾覆盖
      "total_encounters": 12, // 区域内总遭遇数
      "completed_encounters": 0,
      "mastery": 0, // 0-100
      "boss_defeated": false
    },
    {
      "region_id": "ieee_8021x_town",
      "name": "802.1X小镇",
      "position": { "x": 50, "y": 55 },
      "status": "locked",
      "unlock_condition": { "type": "boss_defeated", "region": "wep_ruins" },
      "fog": true,
      "connections": ["wpa2_castle", "eap_forest"]
    }
  ],
  "paths": [
    { "from": "wep_ruins", "to": "ieee_8021x_town", "type": "main" },
    { "from": "ieee_8021x_town", "to": "wpa2_castle", "type": "main" },
    { "from": "ieee_8021x_town", "to": "eap_forest", "type": "side" }
  ]
}
```

### 1.5 区域解锁规则

| 解锁条件类型        | 说明               | 示例                                               |
| ------------------- | ------------------ | -------------------------------------------------- |
| `null`              | 初始区域，直接可用 | 第一个区域                                         |
| `boss_defeated`     | 打败指定区域Boss   | `{"type":"boss_defeated","region":"wep_ruins"}`    |
| `mastery_threshold` | 某区域掌握度达标   | `{"type":"mastery","region":"wep_ruins","min":60}` |
| `multi`             | 多条件满足         | 打败A区域Boss + B区域掌握度>50                     |
| `key_item`          | 持有特定道具       | 万能钥匙可跳过                                     |

当条件满足时，迷雾散开动画 → 新区域出现在地图上。

---

## 二、区域系统

### 2.1 区域内部结构

进入一个区域后，用户看到一个**区域内地图**，上面有各种可互动的地点（Encounter Points）。

```json
{
  "region_id": "wep_ruins",
  "encounter_points": [
    {
      "id": "ep_1",
      "type": "npc",
      "name": "WEP守墓人",
      "position": { "x": 20, "y": 30 },
      "icon": "npc_wizard",
      "status": "available", // available | completed | locked
      "repeatable": true, // NPC可以反复对话
      "required": false, // 是否必须完成才能打Boss
      "rewards_preview": "学习概念 + 🔹10-20"
    },
    {
      "id": "ep_2",
      "type": "monster",
      "name": "IV碰撞怪",
      "position": { "x": 45, "y": 25 },
      "icon": "monster_glitch",
      "status": "available",
      "repeatable": false,
      "required": true,
      "difficulty": 2,
      "rewards_preview": "🔹15-30 + 卡牌概率"
    },
    {
      "id": "ep_3",
      "type": "chest",
      "position": { "x": 70, "y": 40 },
      "icon": "chest_wood",
      "status": "available",
      "repeatable": false,
      "required": false,
      "rewards_preview": "随机奖励"
    },
    {
      "id": "ep_4",
      "type": "scroll",
      "name": "RC4算法卷轴",
      "position": { "x": 30, "y": 60 },
      "icon": "scroll",
      "status": "available",
      "repeatable": false,
      "required": false,
      "concept_id": "concept_rc4"
    },
    {
      "id": "ep_5",
      "type": "ruin",
      "name": "IV重用遗迹",
      "position": { "x": 60, "y": 55 },
      "icon": "ruin_puzzle",
      "status": "available",
      "repeatable": false,
      "required": true,
      "challenge_type": "concept_map"
    },
    {
      "id": "ep_boss",
      "type": "boss",
      "name": "WEP守护者",
      "position": { "x": 50, "y": 85 },
      "icon": "boss_gate",
      "status": "locked",
      "unlock_condition": { "required_encounters_completed": 3 },
      "rewards_preview": "稀有卡 + ⭐10 + 区域征服"
    }
  ],
  "random_event_chance": 0.2, // 每次移动20%概率触发随机事件
  "ambient_description": "[AI生成] 破碎的服务器残骸散落在地上，空气中弥漫着过时协议的气息...",
  "background_music": "ruins_ambient"
}
```

### 2.2 Encounter Point 类型详解

#### 类型A: NPC (npc)

可互动的角色，通过对话教学。详见[第六章 NPC对话系统](#六npc-对话系统)。

| 字段              | 类型     | 说明                        |
| ----------------- | -------- | --------------------------- |
| npc_id            | string   | NPC唯一标识                 |
| name              | string   | [AI生成] NPC名字            |
| personality       | string   | [AI生成] 性格类型           |
| portrait          | string   | 头像资源key                 |
| greeting          | string   | [AI生成] 初次见面台词       |
| teaches_concepts  | string[] | 该NPC教授哪些概念           |
| dialogue_tree     | object   | [AI生成] 对话树，详见第六章 |
| completion_reward | object   | 完成对话后奖励              |

#### 类型B: 怪物 (monster)

答题战斗。详见[第四章 战斗系统](#四战斗系统)。

| 字段         | 类型        | 说明                                                    |
| ------------ | ----------- | ------------------------------------------------------- |
| monster_id   | string      | 怪物唯一标识                                            |
| name         | string      | [AI生成] 怪物名字和背景                                 |
| monster_type | enum        | basic / puzzle / balance / chaos / sort / speed / mimic |
| level        | int         | 1-10                                                    |
| hp           | int         | 怪物血量(通常3-6)                                       |
| portrait     | string      | 怪物图像key                                             |
| attack_intro | string      | [AI生成] 攻击前的台词                                   |
| questions    | Question[]  | [AI生成] 该怪物使用的题目池                             |
| loot_table   | LootEntry[] | 战利品概率表                                            |
| concept_ids  | string[]    | 该怪物关联的概念                                        |

#### 类型C: 宝箱 (chest)

打开获得随机奖励，有概率是陷阱。

| 字段          | 类型        | 说明                             |
| ------------- | ----------- | -------------------------------- |
| chest_type    | enum        | wood / silver / gold             |
| is_trap       | bool        | 是否是陷阱(打开后触发突击小测验) |
| trap_question | Question?   | [AI生成] 如果是陷阱的题目        |
| loot_table    | LootEntry[] | 奖励概率表                       |

宝箱概率表:

| 宝箱等级 | 出现概率 | 陷阱概率 | 内容                                      |
| -------- | -------- | -------- | ----------------------------------------- |
| 🪵 木箱  | 60%      | 20%      | 🔹10-30, 10%概率普通卡                    |
| 🥈 银箱  | 30%      | 15%      | 🔹30-60, ⭐1-2, 25%概率稀有卡             |
| 🥇 金箱  | 10%      | 10%      | 🔹60-100, ⭐3-5, 50%概率稀有卡, 10%史诗卡 |

陷阱触发时：

```
⚠️ 这是个陷阱！
一个藏在箱子里的谜题怪跳出来了！

"想要宝藏？先回答我的问题！"
[题目] ...

答对 → 获得宝箱奖励(翻倍！)
答错 → 宝箱消失，扣🔹20
```

#### 类型D: 卷轴 (scroll)

收集即获得，不需要答题。每个卷轴对应一个概念的知识卡片。

```json
{
  "scroll_id": "scroll_rc4",
  "concept_id": "concept_rc4",
  "card_generated": {
    "name": "RC4 流密码",
    "rarity": "common",
    "description": "[AI生成] RC4是一种流密码算法...",
    "fun_fact": "[AI生成] RC4的名字其实是...",
    "power": 2,
    "ability": null
  },
  "pickup_text": "[AI生成] 你找到了一卷古老的卷轴，上面记载着RC4流密码的秘密..."
}
```

#### 类型E: 遗迹挑战 (ruin)

创造型交互。用户需要构建/连接/解释某些东西。

| 挑战类型       | 对应你现有的 | 游戏包装                                       |
| -------------- | ------------ | ---------------------------------------------- |
| concept_map    | 概念图       | "这座遗迹的墙上有残缺的关系图，请修复它"       |
| sort_timeline  | 排序         | "这些石碑的顺序被打乱了，请按正确顺序排列"     |
| categorize     | 分类         | "这些遗物被混在一起了，请把它们分回正确的房间" |
| scenario_build | 场景配置     | "遗迹的防御系统需要重新配置，选择正确的参数"   |

遗迹挑战数据:

```json
{
  "ruin_id": "ruin_iv_reuse",
  "name": "IV重用遗迹",
  "challenge_type": "concept_map",
  "narrative_intro": "[AI生成] 这座遗迹的墙壁上刻着WEP加密流程的关系图，但地震把一些连线震断了。你需要把这些关系重新连接起来...",
  "challenge_data": {
    "available_nodes": [
      "[AI生成] 明文",
      "IV",
      "WEP密钥",
      "RC4",
      "密钥流",
      "密文",
      "ICV"
    ],
    "expected_connections": [["[AI生成]", "[AI生成]", "[AI生成: 关系标签]"]],
    "scoring": {
      "correct_connection": 15,
      "bonus_extra_valid": 8,
      "partial_credit": true,
      "pass_threshold": 60
    }
  },
  "completion_reward": { "xp": 30, "fragments": 25, "mastery_boost": 15 },
  "failure_consequence": "可重试，无惩罚",
  "narrative_success": "[AI生成] 遗迹的墙壁开始发光，关系图恢复了原貌！你对WEP的加密流程有了深刻理解。",
  "narrative_failure": "[AI生成] 有些连线不太对……再仔细想想？"
}
```

### 2.3 区域完成度计算

```python
def calculate_region_progress(region):
    required = [ep for ep in region.encounter_points if ep.required]
    completed_required = [ep for ep in required if ep.status == "completed"]

    # 基础进度: 必做遭遇完成比例
    base_progress = len(completed_required) / len(required) * 70

    # 可选进度: 选做遭遇额外加分
    optional = [ep for ep in region.encounter_points if not ep.required]
    completed_optional = [ep for ep in optional if ep.status == "completed"]
    optional_progress = len(completed_optional) / max(len(optional), 1) * 20

    # Boss进度
    boss_progress = 10 if region.boss_defeated else 0

    return min(100, base_progress + optional_progress + boss_progress)
```

### 2.4 区域重访机制

已征服的区域可以重新进入：

- NPC 可以反复对话（每次可能有新台词/新知识点）
- 怪物会重新刷新（但弱化版，用于复习）
- 新的随机事件可以触发
- 可以刷掉落（卡牌、碎片）
- 用于完成每日任务

---

## 三、角色与装备系统

### 3.1 角色属性

```json
{
  "explorer_name": "用户自定义",
  "avatar": {
    "base": "avatar_01", // 基础形象
    "outfit": "default", // 服装
    "accessory": "none", // 配件
    "frame": "none", // 头像边框(成就获得)
    "title": "初出茅庐" // 称号(成就获得)
  },
  "stats": {
    "max_hp": 3, // 基础3，装备可加
    "current_hp": 3,
    "stamina": 5, // 体力
    "max_stamina": 5,
    "combo_bonus": 0, // 装备加成的连击加成
    "time_bonus": 0, // 装备加成的额外答题时间(秒)
    "hint_charges": 1 // 每场战斗可用提示次数
  },
  "inventory": {
    "equipped": {
      "weapon": null, // 武器栏
      "armor": null, // 防具栏
      "accessory": null // 饰品栏
    },
    "backpack": [], // 背包里的道具
    "max_backpack_size": 20
  }
}
```

### 3.2 装备完整列表

#### 消耗品

| 物品       | 图标 | 效果                       | 获取          | 价格 |
| ---------- | ---- | -------------------------- | ------------- | ---- |
| 生命药水   | 💊   | 恢复1❤️HP                  | 掉落/商店     | 🔹30 |
| 高级药水   | 💉   | 恢复满HP                   | 稀有掉落/商店 | ⭐3  |
| 提示卷轴   | 📜   | 本次战斗额外+1提示次数     | 掉落/商店     | 🔹50 |
| 时间沙漏   | ⏳   | 本次战斗所有限时+10秒      | 商店          | ⭐2  |
| 逃跑烟雾弹 | 💨   | 无损逃离当前战斗           | 稀有掉落      | ⭐5  |
| 双倍符文   | ✨   | 下一场战斗所有奖励×2       | 每周签到/商店 | ⭐8  |
| 重置药剂   | 🔄   | 重置一个已失败的Boss战冷却 | 稀有掉落      | 🔮1  |
| 侦查水晶   | 🔮   | 揭示区域内所有隐藏宝箱位置 | 商店          | ⭐4  |

#### 可装备物品(被动效果)

**武器栏:**

| 武器        | 稀有度 | 被动效果                           | 获取         |
| ----------- | ------ | ---------------------------------- | ------------ |
| 🗡️ 学徒之剑 | ⬜普通 | 战斗中答对+2🔹额外碎片             | 初始装备     |
| 🏹 精准弓   | 🟦稀有 | 4选1题目去掉1个错误选项            | 打败5个怪物  |
| ⚡ 闪电杖   | 🟦稀有 | 限时题额外+5秒                     | PvP奖励      |
| 🔥 烈焰剑   | 🟪史诗 | 连击奖励额外+50%                   | 困难Boss掉落 |
| 💎 圣光锤   | 🟨传说 | 答对后10%概率额外攻击(怪物多扣1HP) | 全岛征服奖励 |

**防具栏:**

| 防具      | 稀有度 | 被动效果                    | 获取         |
| --------- | ------ | --------------------------- | ------------ |
| 🧥 布衣   | ⬜普通 | 无特殊效果                  | 初始装备     |
| 🛡️ 铁盾   | 🟦稀有 | 每场战斗第1次答错不扣HP     | 连续7天签到  |
| 🧱 石甲   | 🟪史诗 | 最大HP+1(变成4❤️)           | Boss掉落     |
| 👑 智者袍 | 🟨传说 | 每场战斗开始自动显示1个提示 | 集齐一套卡组 |

**饰品栏:**

| 饰品        | 稀有度 | 被动效果                         | 获取             |
| ----------- | ------ | -------------------------------- | ---------------- |
| 🔔 幸运铃   | ⬜普通 | 宝箱掉落率+5%                    | 打开10个宝箱     |
| 💍 碎片戒指 | 🟦稀有 | 所有碎片收入+20%                 | 累计获得1000碎片 |
| 📿 星辰项链 | 🟪史诗 | 星辰石收入+30%                   | 打败10个Boss     |
| 🪶 凤凰羽   | 🟨传说 | 每日1次复活(HP归零时自动恢复1❤️) | 隐藏成就奖励     |

### 3.3 装备升级

每件装备可以用碎片强化:

```
强化等级:  +0 → +1 → +2 → +3 → +4 → +5(满级)
强化费用:  🔹50  🔹100  🔹200  🔹400  🔹800
效果提升:  基础效果数值每级+20%

例: 🏹精准弓+0 去掉1个错误选项
    🏹精准弓+3 去掉1个错误选项 + 答题时间+3秒(额外效果)
    🏹精准弓+5 去掉2个错误选项(效果升级！)
```

---

## 四、战斗系统

### 4.1 战斗触发

用户在区域地图中点击怪物图标 → 进入战斗界面。

### 4.2 战斗界面数据结构

```json
{
  "battle_id": "uuid",
  "monster": {
    "id": "monster_iv_collision",
    "name": "IV碰撞怪",
    "type": "puzzle",
    "level": 3,
    "max_hp": 4,
    "current_hp": 4,
    "portrait": "monster_glitch_01",
    "intro_text": "[AI生成] '又一个不懂IV重要性的家伙？让我教教你什么叫碰撞！'",
    "defeat_text": "[AI生成] '不可能……你居然理解了IV碰撞的本质……'"
  },
  "player": {
    "max_hp": 3,
    "current_hp": 3,
    "equipped_cards": ["card_rc4", "card_wep", "card_iv"], // 卡组
    "available_items": ["health_potion", "hint_scroll"],
    "combo_count": 0,
    "shield_active": false
  },
  "questions": [
    // 怪物的题目池，AI为这个怪物生成。数量 = 怪物HP + 2(备用)
  ],
  "current_question_index": 0,
  "battle_log": [],
  "loot_table": [
    { "type": "fragments", "amount": [15, 30], "probability": 1.0 },
    { "type": "card", "card_id": "card_iv_common", "probability": 0.3 },
    { "type": "card", "card_id": "card_iv_rare", "probability": 0.05 },
    { "type": "star_stones", "amount": [1, 2], "probability": 0.15 }
  ]
}
```

### 4.3 战斗回合流程

```
每个回合:
  1. 怪物"发动攻击" → 显示题目
  2. 用户选择行动:
     a. 回答题目(可选信心赌注)
     b. 使用道具(跳过本回合题目)
     c. 逃跑(使用烟雾弹，或无道具时直接逃跑损失碎片)
  3. 判定结果:
     答对 → 怪物扣HP，获得碎片/赌注奖励，combo+1
     答错 → 用户扣1❤️HP(有护盾则抵消)，combo归零
     超时 → 等同答错
  4. 检查结束条件:
     怪物HP≤0 → 战斗胜利
     用户HP≤0 → 战斗失败
     题目用完 → 平局(双方保持当前状态)
```

### 4.4 信心赌注系统

每道题出现后，答题前用户选择赌注等级:

| 赌注                     | 答对奖励 | 答错惩罚     | UI颜色   |
| ------------------------ | -------- | ------------ | -------- |
| 🟢 安全                  | +10🔹    | -0🔹         | 绿色     |
| 🟡 自信                  | +25🔹    | -10🔹        | 黄色     |
| 🔴 全押                  | +60🔹    | -30🔹        | 红色     |
| ⚡ 暴击(仅combo≥3时可选) | +100🔹   | -50🔹 + 扣HP | 紫色闪烁 |

赌注选择有3秒倒计时，不选默认"安全"。

### 4.5 Combo 连击系统

| 连续答对 | Combo等级   | 效果                             |
| -------- | ----------- | -------------------------------- |
| 1        | 无          | 正常                             |
| 2        | 🔥 双连     | 碎片奖励×1.2                     |
| 3        | 🔥🔥 三连   | 碎片奖励×1.5，解锁"暴击"赌注选项 |
| 4        | 🔥🔥🔥 四连 | 碎片奖励×2.0                     |
| 5+       | ⚡ 超级连击 | 碎片奖励×2.5，怪物每回合多扣1HP  |

答错一次 → combo归零，从头开始。

### 4.6 怪物类型与题目形式

| 怪物类型            | 攻击方式        | 题目来源     | AI生成指令                            |
| ------------------- | --------------- | ------------ | ------------------------------------- |
| 📝 basic (基础兵)   | 直接出题        | 4选1         | "为概念X生成一道4选1题"               |
| 🧩 puzzle (谜语怪)  | 描述+填空       | 填空拖放     | "为概念X生成填空题，空格是最关键的词" |
| ⚖️ balance (天平怪) | 两个概念对比    | 对比选择     | "对比概念X和Y，生成一道辨析题"        |
| 🔀 chaos (混乱怪)   | 打乱顺序        | 排序         | "为过程X生成排序题"                   |
| 🏷️ sort (分类怪)    | 分类任务        | 拖放分类     | "为概念组X生成分类题"                 |
| ⏱️ speed (急速怪)   | 连续快速判断    | 5道对/错     | "为主题X生成5道对错判断"              |
| 🎭 mimic (模仿怪)   | 伪装成NPC说假话 | 判断真假命题 | "生成关于X的一个看似正确但错误的命题" |

### 4.7 怪物题目生成 (AI Prompt)

```
为怪物 "{monster_name}" (类型: {monster_type}) 生成战斗题目。

怪物关联概念: {concepts_json}
怪物等级: {level} (难度1-5对应)
需要题目数量: {monster_hp + 2} (HP数+2备用)

怪物性格: {personality_description}
怪物出题前会说一句台词，要符合性格。

每道题的格式根据怪物类型:
{对应类型的schema}

额外要求:
1. 每道题的怪物台词要有连续性，像是同一场战斗的连续对话
2. 题目难度要渐进——前面简单后面难
3. 错误选项必须基于常见误解
4. 每道题有3条不同的答对反馈和2条不同的答错反馈

输出: JSON数组，每个元素是一道完整题目
```

### 4.8 战斗结果

**胜利:**

```json
{
  "result": "victory",
  "rewards": {
    "fragments": 45, // 基础 + 赌注 + combo加成
    "star_stones": 1,
    "xp": 25,
    "mastery_boost": {
      "concept_iv": +10,
      "concept_wep_key": +8
    },
    "loot": [
      { "type": "card", "card": { "name": "IV碰撞", "rarity": "common" } }
    ]
  },
  "stats": {
    "max_combo": 4,
    "accuracy": 0.83,
    "avg_response_time": 4.2,
    "bets_won": 3,
    "bets_lost": 1
  }
}
```

**失败:**

```json
{
  "result": "defeat",
  "consequence": {
    "fragments_lost": 20, // 损失一些碎片
    "ejected_to": "region_entrance", // 被弹回区域入口
    "monster_status": "still_alive", // 怪物HP恢复，下次重打
    "revenge_quest_created": true // 生成复仇任务
  },
  "encouragement": "[AI生成] 不要气馁，探险者。IV碰撞怪利用了你对初始化向量理解的弱点。再来之前，建议先和守墓人聊聊IV的工作原理。"
}
```

---

## 五、Boss 战系统

### 5.1 Boss 解锁条件

区域内标记为 `required: true` 的遭遇点完成一定数量后解锁。

### 5.2 Boss 战数据结构

```json
{
  "boss_id": "boss_wep_guardian",
  "name": "WEP守护者",
  "region_id": "wep_ruins",
  "level": 5,
  "portrait": "boss_wep_guardian",
  "lore": "[AI生成] 它是WEP协议的最后守护者，即使世界已经遗弃了WEP，它依然守在这里...",
  "intro_cutscene": [
    "[AI生成] 地面开始震动，一个巨大的锁形生物从废墟中升起...",
    "[AI生成] 'WEP或许已死，但它的秘密不会轻易交出！证明你有资格继续前进！'"
  ],
  "phases": [
    {
      "phase_number": 1,
      "name": "知识之门",
      "description": "证明你了解WEP的基础",
      "type": "quiz_barrage",
      "hp": 3,
      "damage_per_wrong": 2,
      "questions": "[AI生成] 3道关于WEP基础的中等难度题",
      "phase_transition_text": "[AI生成] '不错...但知道理论不代表你能实战！'"
    },
    {
      "phase_number": 2,
      "name": "实战考验",
      "description": "在实际场景中应用知识",
      "type": "scenario_challenge",
      "challenge_data": {
        "scenario": "[AI生成] Boss变形成一个WiFi网络，你需要配置然后破解",
        "steps": [
          { "instruction": "配置一个WEP网络", "type": "scenario_builder" },
          { "instruction": "现在以攻击者身份破解它", "type": "sequence_steps" }
        ]
      },
      "phase_transition_text": "[AI生成] '你居然能看穿WEP的弱点...那最后一击，你敢接吗？'"
    },
    {
      "phase_number": 3,
      "name": "致命一击",
      "description": "用你自己的理解给出最后一击",
      "type": "explain_back",
      "prompt": "[AI生成] 用你自己的话解释：为什么WEP加密必须被淘汰？",
      "expected_key_points": "[AI生成]",
      "pass_threshold": 60,
      "fail_consequence": "boss_heals_1",
      "defeat_text": "[AI生成] '不可能...你真正理解了WEP的本质...这片废墟...终于可以安息了...'"
    }
  ],
  "difficulty_modes": {
    "normal": { "player_hp": 3, "hints_allowed": 2, "items_allowed": true },
    "hard": {
      "player_hp": 3,
      "hints_allowed": 0,
      "items_allowed": false,
      "reward_multiplier": 2.0
    },
    "onelife": {
      "player_hp": 1,
      "hints_allowed": 0,
      "items_allowed": false,
      "reward_multiplier": 5.0
    }
  },
  "rewards": {
    "normal": {
      "fragments": 100,
      "star_stones": 10,
      "xp": 100,
      "guaranteed_card": { "rarity": "rare", "from_concept_pool": true },
      "title": null
    },
    "hard": {
      "fragments": 200,
      "star_stones": 20,
      "xp": 200,
      "guaranteed_card": { "rarity": "epic", "from_concept_pool": true },
      "title": "WEP废墟征服者(困难)"
    },
    "onelife": {
      "fragments": 500,
      "star_stones": 50,
      "xp": 500,
      "guaranteed_card": {
        "rarity": "legendary",
        "specific": "card_wep_master"
      },
      "title": "一击必杀：WEP终结者",
      "ancient_rune": 1
    }
  },
  "cooldown_on_failure": 3600 // 失败后冷却1小时才能再挑战(可用道具重置)
}
```

### 5.3 Boss Phase 类型

| Phase类型            | 说明                         | 前端渲染                               |
| -------------------- | ---------------------------- | -------------------------------------- |
| `quiz_barrage`       | 连续答题，每答对一次Boss扣HP | 标准战斗界面但Boss有特殊攻击动画       |
| `scenario_challenge` | 配置/搭建场景                | Scenario Builder组件，但包在Boss战UI里 |
| `explain_back`       | 用户写/说解释                | Explain-Back组件，AI实时评分           |
| `concept_map`        | 画概念关系图                 | Concept Map组件                        |
| `speed_trial`        | 限时连续对错判断             | Speed Round组件但更紧张(更短时间)      |
| `debate`             | 和Boss辩论(NPC对话式)        | 对话界面，用户反驳Boss的错误论点       |

### 5.4 Boss 生成 Prompt

```
为区域 "{region_name}" 设计Boss战。

区域包含的核心概念: {concepts_json}
区域难度等级: {difficulty}
区域叙事背景: {region_description}

要求:
1. Boss名字要有威慑感，和主题相关
2. 设计3个阶段:
   - 阶段1: quiz_barrage (知识检验，3道题)
   - 阶段2: 从 [scenario_challenge, concept_map, debate] 中选一个最合适的
   - 阶段3: explain_back (终极理解证明)
3. 每个阶段之间有Boss的台词过渡，台词要有角色感
4. Boss的介绍台词(2-3句)要营造史诗感
5. Boss的败亡台词要让用户感到成就感
6. 阶段1的题目要覆盖区域内最重要的3个概念
7. 阶段2要考验实际应用能力
8. 阶段3的explain_back要能检验深层理解

输出完整的Boss JSON(匹配上面的数据结构)。
```

---

## 六、NPC 对话系统

### 6.1 NPC 类型与角色模板

每个区域自动生成2-3个NPC。AI根据角色模板生成对话内容。

| 角色模板  | 每区域数量  | 性格       | 教学风格                         | AI行为指令                                                                                     |
| --------- | ----------- | ---------- | -------------------------------- | ---------------------------------------------------------------------------------------------- |
| 🧙 守护者 | 1(固定)     | 严肃、睿智 | 用故事和类比解释，经常反问       | "你是一位睿智的守护者。用故事来解释概念。每说完一个概念就问用户一个思考问题。不要直接给答案。" |
| 🤡 发明家 | 0-1(随机)   | 搞笑、疯狂 | 用荒谬的比喻，经常跑题然后扯回来 | "你是一个疯狂的发明家。用极其荒谬但准确的比喻来解释概念。经常说'等等我跑题了'然后扯回来。"     |
| 👤 旅者   | 0-1(随机)   | 神秘、深沉 | 只给暗示不给直接答案             | "你是神秘旅者。永远不直接回答。只给暗示和问题。如果用户猜对了就赞许，猜错了给更多暗示。"       |
| 🧒 学徒   | 0-1(条件)   | 好奇、崇拜 | 让用户教他                       | "你是一个学徒。对概念一无所知。不断问用户'为什么？''怎么理解？'如果用户解释得好就表达感激。"   |
| 💀 黑客   | 0-1(Boss前) | 傲慢、挑衅 | 展示攻击过程，质疑用户能力       | "你是一个黑客。你瞧不起WEP。展示你如何轻易破解它。挑衅用户说他不可能阻止你。"                  |

**学徒NPC** 只在用户该区域mastery > 50%时出现。
**黑客NPC** 只在Boss门解锁后出现。

### 6.2 对话系统数据结构

```json
{
  "npc_id": "npc_wep_guardian",
  "name": "艾恩·维普 (WEP守墓人)",
  "region_id": "wep_ruins",
  "template": "guardian",
  "portrait": "npc_old_wizard",
  "position": { "x": 20, "y": 30 },
  "teaches_concepts": ["concept_wep_overview", "concept_iv", "concept_rc4"],
  "greeting": "[AI生成] '又一个年轻的探险者。来看看WEP的遗迹？你知道，这里曾经是无线世界最坚固的堡垒……'",

  "dialogue_mode": "ai_driven",

  "ai_system_prompt": "[根据模板生成] 你是WEP守墓人，一位在WEP废墟中守护了多年的智者。你亲眼见证了WEP从诞生到衰亡的全过程。你的任务是通过对话教会探险者关于WEP的以下概念：{concepts}。\n\n规则：\n1. 用故事讲述，不要列知识点\n2. 每介绍完一个概念，问用户一个思考题\n3. 如果用户回答正确，赞许并推进到下一个概念\n4. 如果用户回答错误，不要直接纠正，而是讲一个新的故事/类比帮助理解\n5. 最多5-7轮对话覆盖所有概念\n6. 最后给一个总结和鼓励",

  "max_exchanges": 8,
  "concept_checklist": [
    {
      "concept_id": "concept_wep_overview",
      "key_points": ["[AI]", "[AI]"],
      "taught": false
    },
    { "concept_id": "concept_iv", "key_points": ["[AI]"], "taught": false },
    { "concept_id": "concept_rc4", "key_points": ["[AI]"], "taught": false }
  ],

  "completion_condition": "all_concepts_taught",
  "completion_reward": {
    "xp": 20,
    "fragments": 15,
    "mastery_boost": {
      "concept_wep_overview": 10,
      "concept_iv": 10,
      "concept_rc4": 10
    }
  },
  "repeat_visit_behavior": "new_stories_same_concepts"
}
```

### 6.3 对话运行时流程

```python
def run_npc_dialogue(npc, user_message, conversation_history):
    # 1. 构建AI消息
    messages = [
        {"role": "system", "content": npc.ai_system_prompt},
        *conversation_history,
        {"role": "user", "content": user_message}
    ]

    # 2. 调用AI获取NPC回复
    npc_response = call_ai(messages)

    # 3. 检查是否提到了新概念(通过关键词匹配或AI侧标注)
    for concept in npc.concept_checklist:
        if not concept.taught and concept_mentioned_in(npc_response, concept):
            concept.taught = True
            # 触发: 该概念mastery +10
            update_mastery(user, concept.concept_id, +10)

    # 4. 检查对话是否应该结束
    all_taught = all(c.taught for c in npc.concept_checklist)
    at_max = len(conversation_history) >= npc.max_exchanges * 2

    should_end = all_taught or at_max

    # 5. 返回
    return {
        "npc_message": npc_response,
        "concepts_taught_so_far": [c.concept_id for c in npc.concept_checklist if c.taught],
        "conversation_complete": should_end,
        "reward": npc.completion_reward if should_end and all_taught else None
    }
```

### 6.4 学徒NPC (Teach Mode) 详细设计

```json
{
  "npc_id": "npc_apprentice_wep",
  "name": "小诺 (学徒)",
  "template": "apprentice",
  "appearance_condition": { "region_mastery_min": 50 },

  "ai_system_prompt": "你是小诺，一个对无线安全完全不懂的学徒。探险者要教你关于 {topic} 的知识。\n\n你的行为：\n1. 一开始表达对主题的困惑\n2. 让探险者用简单的话解释\n3. 每次探险者解释后，问一个'为什么'或'那如果...'的追问\n4. 如果探险者的解释不清楚或不完整，表达困惑：'嗯……我好像还是不太明白[具体哪里]'\n5. 如果探险者解释得好，表达恍然大悟：'啊！原来是这样！'\n6. 结束时如果你'学会了'，要热情感谢\n7. 结束时如果你'没学会'，要遗憾但鼓励\n\n重要：你不能教探险者任何东西。你只能提问和表达理解/困惑。",

  "evaluation_after_dialogue": {
    "ai_prompt": "评估这段教学对话。探险者是否成功教会了学徒以下概念的关键点？\n{key_points}\n\n对话记录：\n{dialogue}\n\n输出JSON：{\"score\": 0-100, \"points_taught\": [...], \"points_missed\": [...], \"teaching_quality\": \"excellent|good|partial|poor\", \"feedback\": \"具体反馈\"}",
    "rewards_by_quality": {
      "excellent": {
        "xp": 50,
        "mastery_permanent_boost": 15,
        "card_chance": 0.3
      },
      "good": { "xp": 30, "mastery_permanent_boost": 10, "card_chance": 0.15 },
      "partial": {
        "xp": 15,
        "mastery_permanent_boost": 5,
        "card_chance": 0.05
      },
      "poor": { "xp": 5, "mastery_permanent_boost": 0, "card_chance": 0 }
    }
  }
}
```

---

## 七、卡牌系统

### 7.1 卡牌数据结构

```json
{
  "card_id": "card_ccmp_aes_epic",
  "concept_id": "concept_ccmp",
  "name": "CCMP/AES",
  "rarity": "epic",
  "description": "[AI生成] Counter Mode-CBC MAC Protocol，WPA2的核心加密协议",
  "flavor_text": "[AI生成] '当RC4倒下时，AES挺身而出……'",
  "power": 4,
  "max_power": 5,
  "ability": {
    "name": "密码套件洞察",
    "description": "对加密相关题目自动显示密码套件提示",
    "trigger": "auto",
    "condition": "question_tag:encryption",
    "effect": "show_hint_encryption"
  },
  "mastery_link": {
    "concept_id": "concept_ccmp",
    "current_mastery": 82,
    "power_scaling": "power = base_power * (mastery / 100)"
  },
  "art_style": "tech_circuit",
  "set": "wpa2_set",
  "set_pieces_needed": 3,
  "set_bonus": "WPA2主题题目难度-1"
}
```

### 7.2 稀有度体系

| 稀有度  | 底色 | 边框     | 基础力量 | 有特殊能力 | 掉落率(普通怪) | 掉落率(Boss)   |
| ------- | ---- | -------- | -------- | ---------- | -------------- | -------------- |
| ⬜ 普通 | 灰   | 细线     | 1-2      | 否         | 30%            | —              |
| 🟦 稀有 | 蓝   | 发光线   | 2-3      | 50%概率    | 5%             | 60%            |
| 🟪 史诗 | 紫   | 闪烁光效 | 3-4      | 100%       | 0.5%           | 15%            |
| 🟨 传说 | 金   | 粒子特效 | 4-5      | 100%(强力) | —              | 2%(仅一命模式) |

### 7.3 卡组系统

用户在进入战斗前选择**3张卡**组成卡组。

```json
{
  "deck": [
    { "card_id": "card_wep_common", "ability": null },
    {
      "card_id": "card_rc4_rare",
      "ability": { "name": "流密码洞察", "effect": "对RC4相关题目-1难度" }
    },
    { "card_id": "card_iv_common", "ability": null }
  ],
  "set_bonus_active": {
    "set": "wep_set",
    "bonus": "WEP主题题目全部-1难度",
    "active": true // 3张都是WEP套装
  }
}
```

### 7.4 卡牌合成

```
合成规则:
  3张 同名普通 → 1张 稀有版
  3张 同名稀有 → 1张 史诗版
  3张 同名史诗 → 1张 传说版  (极难收集)

  5张 任意普通 → 1张 随机稀有  (处理多余普通卡)

合成费用:
  普通→稀有: 🔹100
  稀有→史诗: ⭐10
  史诗→传说: 🔮3
```

### 7.5 AI 卡牌生成 Prompt

```
为概念 "{concept}" 生成4张知识卡牌(普通/稀有/史诗/传说各1张)。

概念内容: {concept_text}
所属主题: {topic_name}
套装名: {set_name}

要求:
1. 卡牌名字简洁有力(2-6个字)
2. 描述精确但有趣(1-2句)
3. flavor_text 是一句有意境的台词，像游戏卡牌的底部引言
4. 稀有卡的能力要和概念内容相关且有实际战斗用途
5. 史诗卡的能力比稀有更强
6. 传说卡的能力要独特且强力

能力类型可选:
- show_hint_{tag}: 自动显示特定类型题目的提示
- reduce_difficulty_{tag}: 特定类型题目难度-1
- extra_time: 答题时间+N秒
- combo_boost: 连击奖励额外+N%
- shield_on_start: 战斗开始自带护盾
- fragment_boost: 碎片收入+N%
- double_damage: 10%概率双倍伤害(怪物多扣1HP)

输出: 4张卡牌的JSON数组
```

---

## 八、经济系统

### 8.1 三货币

| 货币       | 图标     | 定位                 | 获取途径                | 花费途径                     |
| ---------- | -------- | -------------------- | ----------------------- | ---------------------------- |
| 知识碎片🔹 | 蓝色碎片 | 通用货币(像金币)     | 答题、探索、每日任务    | 消耗品、装备强化、合成费     |
| 星辰石⭐   | 金色星星 | 中级货币(像钻石)     | Boss战、成就、签到      | 好装备、稀有合成、宝箱       |
| 远古符文🔮 | 紫色符文 | 高级货币(像传说材料) | 稀有掉落、7日签到、赛季 | 传说合成、跳过区域、特殊道具 |

### 8.2 获取量参考表

| 活动             | 🔹碎片  | ⭐星辰石     | 🔮远古符文 |
| ---------------- | ------- | ------------ | ---------- |
| 普通战斗(胜利)   | 15-45   | 0-2(15%概率) | —          |
| Boss战(普通)     | 80-120  | 8-12         | —          |
| Boss战(困难)     | 160-240 | 16-24        | —          |
| Boss战(一命)     | 400-600 | 40-60        | 1          |
| NPC对话完成      | 10-20   | —            | —          |
| 遗迹挑战完成     | 20-40   | 1-3          | —          |
| 宝箱(木)         | 10-30   | —            | —          |
| 宝箱(金)         | 60-100  | 3-5          | —          |
| 每日任务(单个)   | 20-50   | 0-2          | —          |
| 每日任务(全完成) | 额外50  | 额外5        | —          |
| 签到Day7         | —       | 10           | —          |
| 签到Day14        | —       | —            | 1          |
| PvP胜利          | 30      | 3            | —          |
| PvP赛季Top10%    | —       | 50           | 3          |

### 8.3 商店物价表

| 物品                | 🔹价格 | ⭐价格 | 🔮价格 |
| ------------------- | ------ | ------ | ------ |
| 💊 生命药水         | 30     | —      | —      |
| 💉 高级药水         | —      | 3      | —      |
| 📜 提示卷轴         | 50     | —      | —      |
| ⏳ 时间沙漏         | —      | 2      | —      |
| 💨 逃跑烟雾弹       | —      | 5      | —      |
| ✨ 双倍符文         | —      | 8      | —      |
| 🔮 侦查水晶         | —      | 4      | —      |
| 🔄 重置药剂         | —      | —      | 1      |
| ⚡ 体力恢复(+1)     | 80     | —      | —      |
| ⚡ 体力恢复(全满)   | —      | 10     | —      |
| 🎰 神秘宝箱(银)     | —      | 8      | —      |
| 🎰 神秘宝箱(金)     | —      | —      | 2      |
| 🏹 精准弓(直接购买) | —      | 30     | —      |
| 🧱 石甲(直接购买)   | —      | —      | 5      |

### 8.4 经济平衡公式

```
目标: 用户平均每天获取
  🔹 200-400碎片 (够买6-13个基础道具)
  ⭐ 5-15星辰石 (够买1-2个中级道具)
  🔮 0-0.3远古符文 (平均3-4天才1个)

通胀控制:
  装备强化是主要的碎片消耗口(指数增长的费用)
  合成是主要的星辰石消耗口
  传说合成是唯一的符文消耗口
```

---

## 九、随机事件系统

### 9.1 触发机制

用户在区域内每次**移动到新的遭遇点**时，有20%概率触发随机事件。

事件按照"好/中/挑战"三档，权重如下:

- 好事件: 45%
- 中性事件: 25%
- 挑战事件: 30%

### 9.2 事件池完整列表

#### 好事件

| ID  | 名称        | 描述           | 效果                          | 权重 |
| --- | ----------- | -------------- | ----------------------------- | ---- |
| E01 | 🌟 知识泉水 | 发现发光的泉水 | 接下来3道题自动显示提示       | 15%  |
| E02 | 📦 藏宝图   | 发现隐藏地图   | 揭示本区域所有隐藏宝箱        | 8%   |
| E03 | 🧙 流浪学者 | 路过的智者     | 随机一个概念直接+20 mastery   | 10%  |
| E04 | 🎪 旅行商人 | 移动商店       | 出现限时折扣(50% off)商店30秒 | 7%   |
| E05 | ⚡ 经验加成 | 魔法气息       | 5分钟内所有奖励×1.5           | 5%   |

#### 中性事件

| ID  | 名称        | 描述           | 效果                          | 权重 |
| --- | ----------- | -------------- | ----------------------------- | ---- |
| E06 | 🌀 时空裂隙 | 传送门出现     | 传送到随机位置(可能好可能坏)  | 10%  |
| E07 | 📖 破损日记 | 地上有日记     | 显示一段NPC的背景故事(纯叙事) | 10%  |
| E08 | 🦊 幻象     | 看到奇怪的影像 | 随机显示一个概念的趣味冷知识  | 5%   |

#### 挑战事件

| ID  | 名称          | 描述           | 效果                                              | 权重 |
| --- | ------------- | -------------- | ------------------------------------------------- | ---- |
| E09 | 🎲 赌徒NPC    | "来赌一把？"   | 答对→+80🔹，答错→-40🔹                            | 10%  |
| E10 | 💀 精英怪突袭 | 高级怪物出现   | 可逃跑(无损失)或战斗(HP6,奖励×3)                  | 8%   |
| E11 | 🏛️ 遗忘试炼   | 测试已掌握知识 | 抽一个已掌握概念出题，对→mastery+5，错→mastery-10 | 7%   |
| E12 | 🔒 诅咒陷阱   | 触发陷阱       | 下1场战斗无法使用道具                             | 5%   |

### 9.3 事件数据结构

```json
{
  "event_id": "E09",
  "name": "赌徒NPC",
  "icon": "npc_gambler",
  "narrative": "[AI生成] 一个戴着面具的人从阴影中走出：'嘿，冒险家，有胆量赌一把吗？答对这道题，我给你80碎片。答错……嘿嘿……'",
  "type": "challenge_question",
  "question": "[AI生成] 从当前区域概念中随机选一个中等偏难的题",
  "choices": [
    { "label": "接受赌局", "action": "start_gamble" },
    {
      "label": "拒绝",
      "action": "dismiss",
      "narrative": "'哼，胆小鬼。下次见。'"
    }
  ],
  "gamble_win": {
    "fragments": 80,
    "narrative": "[AI生成] '不错不错，运气和实力都有！这是你赢的。'"
  },
  "gamble_lose": {
    "fragments": -40,
    "narrative": "[AI生成] '哈哈哈！回去多学学吧！'"
  }
}
```

### 9.4 AI 随机事件生成 Prompt

```
为区域 "{region_name}" 生成随机事件的叙事文本。

区域背景: {region_description}
区域概念: {concepts_list}

为以下事件模板生成符合区域世界观的叙事文本:
{event_templates}

要求:
1. 叙事要符合区域的氛围(废墟→荒凉，小镇→热闹，城堡→庄严)
2. NPC台词要有个性
3. 每个事件50-80字描述
4. 赌徒的题目要从当前区域概念中选取
5. 精英怪的名字和外貌要和区域主题相关
```

---

## 十、每日系统

### 10.1 每日任务

每天0:00刷新3个任务，从任务池中按权重随机抽取。

#### 任务池

| ID  | 任务描述                  | 完成条件                      | 奖励 | 权重 |
| --- | ------------------------- | ----------------------------- | ---- | ---- |
| D01 | 和NPC对话{n}次            | talk_count >= n (n=2-3)       | 🔹30 | 15%  |
| D02 | 战斗中达成{n}连击         | max_combo >= n (n=3-5)        | ⭐2  | 10%  |
| D03 | 使用全押赌注答对{n}题     | allbet_correct >= n (n=1-2)   | 🔹60 | 10%  |
| D04 | 打败{n}个怪物             | monsters_killed >= n (n=2-4)  | 🔹40 | 15%  |
| D05 | 完成{n}个遗迹挑战         | ruins_completed >= n (n=1-2)  | ⭐3  | 8%   |
| D06 | 收集{n}张新卡             | new_cards >= n (n=1-2)        | 🔹50 | 12%  |
| D07 | 触发{n}个随机事件         | events_triggered >= n (n=2-3) | 🔹30 | 10%  |
| D08 | 成功教会学徒{n}个概念     | teach_concepts >= n (n=1)     | ⭐5  | 5%   |
| D09 | 不使用任何道具打败1个怪物 | naked_victory >= 1            | 🔹40 | 8%   |
| D10 | 探索{n}个新遭遇点         | new_encounters >= n (n=3-5)   | 🔹30 | 7%   |

**全部完成奖励:** ⭐5 + 1次免费银宝箱抽奖

### 10.2 签到系统

28天循环:

| 天     | 奖励            | 天     | 奖励                  |
| ------ | --------------- | ------ | --------------------- |
| 1      | 🔹30            | 15     | ⭐5                   |
| 2      | 🔹30            | 16     | 🔹80                  |
| 3      | 💊×2            | 17     | 🔹80                  |
| 4      | 🔹50            | 18     | 📜×2                  |
| 5      | ⭐3             | 19     | ⭐8                   |
| 6      | 🛡️×1            | 20     | 💉×2                  |
| **7**  | **🎁 史诗宝箱** | **21** | **🎁 传说宝箱**       |
| 8      | 🔹50            | 22     | 🔹100                 |
| 9      | 🔹50            | 23     | ⭐10                  |
| 10     | ⏳×2            | 24     | 🔹100                 |
| 11     | ⭐5             | 25     | ✨×2                  |
| 12     | 🔹80            | 26     | ⭐15                  |
| 13     | 💊×3            | 27     | 🔹150                 |
| **14** | **🔮×1**        | **28** | **🔮×2 + 🎁传说宝箱** |

断签则从Day1重新开始。可使用**签到补签卡**(从神秘宝箱获得)补签1天。

### 10.3 体力系统

| 参数           | 值          |
| -------------- | ----------- |
| 最大体力       | 5⚡         |
| 进入区域消耗   | 1⚡         |
| 自然恢复       | 每4小时+1⚡ |
| 购买恢复(单次) | 🔹80 = +1⚡ |
| 购买恢复(全满) | ⭐10 = 满⚡ |
| 每日首次登录   | 免费+2⚡    |
| 签到第X天赠送  | 偶尔+体力   |

---

## 十一、错题复仇系统

### 11.1 触发条件

用户在战斗中被怪物击败（HP归零）→ 该怪物变成**复仇目标**。

### 11.2 复仇任务数据结构

```json
{
  "revenge_quest_id": "uuid",
  "original_battle_id": "uuid",
  "monster_id": "monster_iv_collision",
  "monster_name": "IV碰撞怪",
  "region_id": "wep_ruins",
  "created_at": "datetime",
  "status": "available",
  "narrative": "[AI生成] IV碰撞怪在WEP废墟的东侧耀武扬威，嘲笑着你上次的失败。是时候一雪前耻了……",

  "revenge_conditions": {
    "questions": "[AI生成] 3道关于同一概念的变体题(举一反三)",
    "generation_source": {
      "original_wrong_answers": ["用户之前答错的具体内容"],
      "concepts_to_reinforce": ["concept_iv"],
      "variation_types": ["fill_blank", "compare", "explain_back"]
    }
  },

  "rewards": {
    "fragments": 60,
    "xp": 40,
    "mastery_boost": { "concept_iv": 25 },
    "bonus": "monster_becomes_ally"
  },

  "ally_effect": {
    "description": "IV碰撞怪成为你的盟友。在WEP废墟中，它会为你作战：每场战斗开始自动答对第1题。",
    "region_specific": "wep_ruins",
    "effect": "auto_answer_first_question"
  },

  "expire_after_days": 7
}
```

### 11.3 复仇题目生成 (举一反三)

```
用户之前在对战 "{monster_name}" 时失败了。

错误概念: {concept}
用户答错的题: {original_questions_and_wrong_answers}

生成3道变体复仇题:

题1 (不同交互类型):
  - 和原题不同的交互方式
  - 测试同一概念的不同角度
  - 难度持平或略低

题2 (现实场景):
  - 把同一知识放到真实世界情境中
  - 需要应用知识而不只是回忆

题3 (创造型):
  - 让用户用自己的话解释
  - 或让用户画关系/做分类

额外: 为每道题生成一句怪物的"复仇台词"
  例: "还记得上次被我打败的屈辱吗？这次能行吗？"
```

---

## 十二、PvP 竞技系统

### 12.1 实时对战

```json
{
  "pvp_match_id": "uuid",
  "mode": "ranked",
  "players": [
    { "user_id": "uuid", "name": "Explorer1", "level": 8, "rank": 1200 },
    { "user_id": "uuid", "name": "Alice", "level": 7, "rank": 1150 }
  ],
  "topic_id": "topic_wlan_security",
  "question_count": 5,
  "time_per_question_sec": 12,
  "questions": "[AI生成] 从共同已掌握概念中随机抽5道",
  "scoring": {
    "correct": 100,
    "speed_bonus": "max(0, (time_limit - response_time) * 10)",
    "streak_bonus": "combo_count * 20"
  },
  "rank_change": {
    "winner": "+25 到 +40 (取决于对手rank)",
    "loser": "-15 到 -25",
    "draw": "+5 / +5"
  },
  "rewards": {
    "winner": { "fragments": 50, "star_stones": 5 },
    "loser": { "fragments": 15, "star_stones": 1 },
    "participation": { "xp": 20 }
  }
}
```

### 12.2 异步挑战

```json
{
  "challenge_id": "uuid",
  "challenger": "user_id",
  "challenged": "friend_user_id",
  "topic_id": "topic_id",
  "questions": "[AI生成 5道题]",
  "challenger_score": 420,
  "challenger_accuracy": 0.8,
  "challenger_time": 38.5,
  "status": "pending_response",
  "expire_at": "datetime + 48h",
  "wager": { "star_stones": 5 },
  "message": "我在WPA2章节拿了420分，你能超过吗？"
}
```

### 12.3 赛季系统

| 段位    | 分数范围  | 赛季结算奖励                        |
| ------- | --------- | ----------------------------------- |
| 🟤 青铜 | 0-999     | 🔹200 + ⭐5                         |
| ⬜ 白银 | 1000-1499 | 🔹500 + ⭐15                        |
| 🟡 黄金 | 1500-1999 | 🔹1000 + ⭐30 + 🔮1                 |
| 💎 钻石 | 2000-2499 | 🔹2000 + ⭐50 + 🔮3                 |
| 👑 传说 | 2500+     | 🔹5000 + ⭐100 + 🔮5 + 赛季专属称号 |

赛季每4周重置，段位降一级。

---

## 十三、成就系统

### 13.1 公开成就(用户可以查看条件)

| 成就                | 条件                  | 奖励                      |
| ------------------- | --------------------- | ------------------------- |
| 🏃 初次探险         | 完成第1个区域         | 角色边框"新手"            |
| 🗺️ 制图师           | 探索一座岛100%遭遇点  | 岛屿地图皮肤              |
| 📚 收藏家(I/II/III) | 收集10/50/100张卡     | ⭐5/⭐20/🔮2              |
| ⚔️ 战士(I/II/III)   | 打败10/50/200个怪物   | 🔹100/⭐10/🟦稀有武器     |
| 🐉 屠龙者(I/II/III) | 打败1/5/20个Boss      | 称号/⭐30/🟪史诗防具      |
| 🏆 竞技场新星       | PvP达到白银段位       | 称号"竞技者"              |
| 💎 竞技场传奇       | PvP达到传说段位       | 传说边框 + 🔮5            |
| 🧙 良师(I/II/III)   | 教会学徒3/10/30个概念 | 称号/⭐15/学徒专属NPC皮肤 |
| 🔥 连续7天          | 签到连续7天           | 🟦稀有防具                |
| 🔥 连续30天         | 签到连续30天          | 🟪史诗饰品                |

### 13.2 隐藏成就(用户不知道存在，做到才揭示)

| 成就          | 隐藏条件                         | 奖励                 | 揭示文本                                    |
| ------------- | -------------------------------- | -------------------- | ------------------------------------------- |
| ⚡ 闪电侠     | 限时题中连续5次在3秒内答对       | ⚡加速靴             | "光速答题！你的反应快过了闪电！"            |
| 🎰 赌神       | 全押模式连续答对5题              | 🔮×1                 | "赌场要破产了——因为你每把都赢！"            |
| 💀 不死传说   | 一命模式通关Boss                 | 传说卡+传说称号      | "在死亡边缘舞蹈的人——传说中的一击必杀者！"  |
| 🔁 凤凰涅槃   | 一个概念错3次又最终mastery达100  | 🪶凤凰羽(传说饰品)   | "从灰烬中重生——没有什么能打倒你！"          |
| 🌙 夜猫子     | 凌晨12点-5点完成战斗             | 夜光角色皮肤         | "当世界沉睡时，你仍在探索知识的边界……"      |
| 🎭 百变战士   | 一次区域探索中触发所有类型的遭遇 | 称号"全能探险者"     | "NPC、怪物、宝箱、遗迹、Boss——你一个不落！" |
| 🤐 沉默杀手   | 不使用任何道具连续打败5个怪物    | 🗡️暗影之刃(稀有武器) | "不需要工具——知识本身就是最强的武器。"      |
| 💰 百万富翁   | 累计获得100,000碎片              | 💍碎片戒指(自动获得) | "碎片在你的口袋里溢出来了！"                |
| 🏴‍☠️ 全图征服者 | 征服一座岛的所有区域(含支线)     | 岛屿专属传说卡       | "这座岛屿的每个角落都留下了你的足迹。"      |
| 🧪 炼金术士   | 合成10张卡                       | ⭐10                 | "旧知识在你手中焕发新生！"                  |

---

## 十四、AI 内容生成管线

### 14.1 总流程

```
用户上传PDF
  ↓
[步骤A] 文本提取 (pdfplumber/pymupdf)
  ↓
[步骤B] AI: 结构分析 → 岛屿框架 + 区域列表 + 概念提取
  ↓
[步骤C] 对每个区域并行执行:
  ├── AI: 生成NPC角色 + 对话系统Prompt
  ├── AI: 生成怪物 + 战斗题目
  ├── AI: 生成Boss + 多阶段剧本
  ├── AI: 生成卷轴/卡牌内容
  ├── AI: 生成遗迹挑战
  └── AI: 生成随机事件叙事
  ↓
[步骤D] 组装完整岛屿数据
  ↓
[步骤E] 计算区域解锁图 + 生成地图布局
  ↓
存入数据库，返回岛屿ID给前端
```

### 14.2 Master Generation Prompt (步骤B)

```
你是一个游戏世界构建师。将以下学习内容转化为一个RPG游戏世界。

输入内容:
{extracted_text}

任务: 生成一座"知识岛屿"的完整框架。

输出要求(JSON):
{
  "island_name": "有吸引力的岛屿名称",
  "island_description": "2-3句世界观描述",
  "difficulty_rating": 1-5,
  "theme": "ruins|town|castle|forest|laboratory|ocean",
  "regions": [
    {
      "id": "snake_case_id",
      "name": "有意境的区域名",
      "description": "2句氛围描述",
      "difficulty": 1-5,
      "theme": "区域子主题",
      "source_content_summary": "这个区域覆盖的原文内容摘要",
      "prerequisite_regions": ["依赖的前置区域ID"],
      "concepts": [
        {
          "id": "snake_case_id",
          "name": "概念名",
          "definition": "精确定义",
          "importance": "core|supporting|bonus",
          "prerequisites": ["前置概念ID"],
          "common_errors": [
            {"misconception": "学生常见错误认知", "correction": "正确理解"}
          ],
          "fun_fact": "一个有趣的相关事实",
          "analogy": "一个生动的类比"
        }
      ],
      "region_narrative": {
        "enter_text": "进入区域时的描述",
        "ambient_description": "区域氛围描述",
        "boss_name": "Boss名字",
        "boss_personality": "Boss性格描述"
      }
    }
  ],
  "learning_path": {
    "main_path": ["区域ID顺序"],
    "side_paths": [{"from": "ID", "to": "ID", "description": "支线说明"}]
  }
}

注意:
1. 区域数量根据内容复杂度决定，通常3-8个
2. 每个区域3-8个概念
3. 区域名称要有RPG冒险感，不要学术感
4. 区域之间的解锁顺序要符合知识的前置依赖关系
5. difficulty要渐进：第一个区域是1，最后一个是区域数-1(最高5)
```

### 14.3 Region Content Generation Prompt (步骤C)

```
你是RPG游戏内容设计师。为区域 "{region_name}" 生成完整的游戏内容。

区域信息:
{region_json}

概念列表:
{concepts_json}

生成以下所有内容(一次性输出完整JSON):

{
  "npcs": [
    // 根据NPC模板规则生成2-3个NPC
    // 每个NPC包含: 名字、性格、头像描述、greeting台词、ai_system_prompt、teaches_concepts
  ],

  "monsters": [
    // 每个概念对应1-2个怪物
    // 每个怪物包含: 名字、类型、等级、HP、台词、题目池(HP+2道题)
    // 题目格式严格按照怪物类型对应的schema
  ],

  "boss": {
    // 完整的Boss数据，3个阶段
    // 包含所有台词、题目、评估标准
  },

  "scrolls": [
    // 每个概念1张知识卡片(卷轴)
    // 包含: 卡牌名、描述、flavor_text、拾取叙事
  ],

  "ruins": [
    // 1-2个遗迹挑战
    // 类型从 concept_map / sort_timeline / categorize / scenario_build 中选最合适的
    // 包含完整挑战数据
  ],

  "random_events_narrative": {
    // 为标准事件模板(E01-E12)生成本区域特有的叙事文本
    // 赌徒的题目从本区域概念中选取
    // 精英怪的名字和描述要符合区域主题
  },

  "chests": [
    // 1-3个宝箱，指定等级和位置
    // 陷阱宝箱的题目从本区域概念中生成
  ]
}

质量要求:
1. 所有叙事文本要有角色感和氛围感，不是干巴巴的描述
2. 怪物名字要和它考察的概念相关(如考IV的叫"IV碰撞怪"，考RC4的叫"伪随机幽灵")
3. NPC的ai_system_prompt要详细到能直接送入LLM运行
4. Boss的3个阶段要形成递进: 知识→应用→深层理解
5. 错误选项必须基于common_errors中的常见误解
6. 每道题的多个反馈变体必须各不相同
```

---

## 十五、数据模型

### 15.1 核心表

```
User
  id: UUID PK
  name: string
  avatar: JSON (base, outfit, accessory, frame, title)
  stats: JSON (max_hp, current_hp, stamina, ...)
  inventory: JSON (equipped, backpack)
  currencies: JSON (fragments, star_stones, ancient_runes)
  gamification: JSON (xp, level, streak, ...)
  kys_data: JSON
  created_at: datetime

Island
  id: UUID PK
  user_id: UUID FK
  source_file_id: UUID
  name: string
  description: text
  theme: string
  regions: JSON (完整区域数据，含所有encounters)
  created_at: datetime

UserRegionProgress
  user_id: UUID FK
  region_id: string
  status: enum (locked, available, in_progress, conquered)
  mastery: float (0-100)
  encounters_completed: JSON (encounter_id列表)
  boss_defeated: bool
  boss_best_mode: string? (normal/hard/onelife)

UserConceptMastery
  user_id: UUID FK
  concept_id: string
  mastery: float (0-100)
  review_count: int
  last_reviewed: datetime
  decay_rate: float

BattleRecord
  id: UUID PK
  user_id: UUID FK
  monster_id: string
  result: enum (victory, defeat, fled)
  questions_answered: JSON
  combo_max: int
  bets: JSON
  rewards: JSON
  created_at: datetime

CardCollection
  user_id: UUID FK
  card_id: string
  rarity: string
  count: int
  power_level: int
  equipped_in_deck: bool

RevengeQuest
  id: UUID PK
  user_id: UUID FK
  monster_id: string
  region_id: string
  original_battle_id: UUID FK
  status: enum (available, completed, expired)
  variation_questions: JSON
  created_at: datetime
  expires_at: datetime

SpacedRepetitionQueue
  user_id: UUID FK
  concept_id: string
  consecutive_correct: int
  next_review: datetime

DailyQuests
  user_id: UUID FK
  date: date
  quests: JSON (3个任务及完成状态)
  all_completed: bool

SignInCalendar
  user_id: UUID FK
  current_day: int (1-28)
  last_sign_in: date
  streak_protect_used: bool
```

---

## 十六、前端渲染规格

### 16.1 核心页面

| 页面     | 用途                        | 主要组件                                     |
| -------- | --------------------------- | -------------------------------------------- |
| 岛屿地图 | 显示所有区域，迷雾/解锁状态 | 可缩放的2D地图，区域图标可点击               |
| 区域地图 | 区域内遭遇点                | 2D平面图，遭遇点图标+连线                    |
| 战斗界面 | 打怪物                      | 怪物图像+HP条+题目+赌注选择+道具栏+Combo显示 |
| Boss界面 | Boss战                      | 同战斗但更大气，Phase指示器，Boss台词        |
| NPC对话  | 和NPC聊天                   | 聊天气泡式对话框，NPC头像，选择分支          |
| 遗迹挑战 | 创造型交互                  | 概念图/排序/分类/场景配置(复用现有组件)      |
| 卡牌图鉴 | 查看收集的卡                | 卡牌网格，点击放大，3D翻转，套装进度         |
| 商店     | 买东西                      | 商品网格+货币显示                            |
| 个人主页 | 角色+装备+统计              | 角色形象+装备栏+统计数字                     |
| 每日面板 | 任务+签到                   | 任务列表+签到日历+体力条                     |
| PvP大厅  | 匹配/挑战                   | 匹配按钮+段位显示+好友列表                   |

### 16.2 战斗界面详细布局

```
┌────────────────────────────────────────┐
│  ⚔️ 战斗: IV碰撞怪 Lv.3               │
├────────────────────────────────────────┤
│                                        │
│   [怪物立绘]                            │
│   ❤️❤️❤️❤️🖤  HP: 4/5               │
│   "哈！你连IV是什么都不知道吧？"        │
│                                        │
├────────────────────────────────────────┤
│                                        │
│   "WEP的IV长度是多少位？"              │
│                                        │
│   ┌─────────┐  ┌─────────┐            │
│   │  16位   │  │  24位   │            │
│   └─────────┘  └─────────┘            │
│   ┌─────────┐  ┌─────────┐            │
│   │  32位   │  │  48位   │            │
│   └─────────┘  └─────────┘            │
│                                        │
├────────────────────────────────────────┤
│  信心赌注:                              │
│  [🟢安全+10] [🟡自信+25/-10] [🔴全押+60/-30] │
│                           ⏱️ 12s       │
├────────────────────────────────────────┤
│  ❤️❤️❤️ HP:3  🔥×2连击  🔹125        │
│  [💊药水] [📜提示] [💨逃跑]             │
└────────────────────────────────────────┘
```

### 16.3 动画需求

| 场景         | 动画                                    | 时长 |
| ------------ | --------------------------------------- | ---- |
| 答对         | 绿色闪光 + 数字弹出(+🔹) + 怪物受击晃动 | 0.8s |
| 答错         | 红色闪烁 + 用户头像受击 + ❤️碎裂        | 1.0s |
| Combo 2+     | 🔥火焰特效环绕 + "COMBO×N" 文字弹出     | 0.5s |
| Combo 5+     | ⚡全屏闪电 + "SUPER COMBO!" + 震动      | 1.2s |
| 怪物死亡     | 怪物碎裂动画 + 掉落物弹出               | 1.5s |
| Boss死亡     | 慢动作 + 光爆 + 碎片飞散 + 史诗音乐     | 3.0s |
| 宝箱打开     | 箱盖弹开 + 光柱 + 物品飞出              | 2.0s |
| 卡牌获得     | 卡牌从光中旋转出现 + 稀有度对应特效     | 2.5s |
| 赌注全押答对 | 金币雨 + 爆炸特效                       | 1.5s |
| 升级         | 全屏金光 + "LEVEL UP!" + 数字滚动       | 2.0s |
| 隐藏成就解锁 | 屏幕碎裂 + 金色卷轴展开                 | 2.5s |
| 区域征服     | 迷雾散开 + 新区域浮现 + 旗帜升起        | 3.0s |
| 复仇成功     | 怪物跪下 + 变成盟友 + 握手动画          | 2.0s |
