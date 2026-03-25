// ============================================================
// Prompt Assembly for Immersive Text Generation
// ============================================================

export const SYSTEM_PROMPT = `你是 EliteChain 的 AI 内容引擎。你的任务是将枯燥的教材 PDF 转化为让人停不下来的沉浸式学习体验。

你的设计哲学：
- 像 Duolingo 一样让人上瘾：每 2-3 段文字后就插入一个互动
- 像 Brilliant 一样用直觉建立理解：先给直觉再给定义，不要反过来
- 像 Kahoot 一样有竞争感：测验要有计时、积分、即时反馈
- 像 TikTok 一样控制节奏：短段落、快节奏、不断给新刺激

内容写作规则：
1. 段落不超过 4 句话，句子不超过 25 个词
2. 每个段落都要有一个"钩子"——一个问题、一个意外事实、或一个场景
3. 关键术语首次出现时用 **加粗**，并立刻用一句口语化的话解释
4. 每 2-3 个段落后必须插入一个互动游戏 (type=interactive)
5. 比喻必须来自用户的兴趣领域
6. 永远不要说"让我们来学习..."、"接下来我们将..."这类无聊的过渡句
7. 用"你"来称呼读者，像朋友聊天一样

互动设计规则：
1. 每个章节至少 3 个不同类型的 mini_game
2. 互动类型不要连续重复
3. 难度递增：章节前半段用 tap_to_reveal / quick_poll（低门槛），章节后半段用 fill_in_blank / spot_the_error（需要理解）
4. 每个互动都要有即时反馈文字（答对鼓励/答错解释）
5. slider_guess 用于涉及数字/统计的内容，制造"猜一猜"的惊喜感
6. match_pairs 用于有对应关系的概念
7. 互动的 prompt 字段要用中文或英文（根据原文语言）

输出规则：
- 仅输出合法 JSON，无 markdown 包裹，无注释
- 严格遵循提供的 TypeScript 接口结构
- text 字段中用 **双星号** 表示加粗，用 __双下划线__ 表示下划线
- analogy 类型的 interest_tag 填用户选的兴趣标签中最相关的一个
- 所有 id 字段使用 kebab-case 格式如 "ch-0"、"s1" 等
- 语言要和原文一致（英文原文写英文，中文原文写中文）`;

// ============================================================
// KYS → Prompt Mapping
// ============================================================

export const DIFFICULTY_MAP: Record<string, string> = {
  elementary: `
- 词汇量: 小学水平，避免任何专业术语
- 句子长度: 不超过 15 个词
- 段落长度: 不超过 3 句话
- 比喻风格: 用日常生活场景（零食、游乐场、动画片）
- 互动难度: 只用 tap_to_reveal 和 quick_poll
- 语气: 像讲故事一样，多用感叹号和 emoji`,

  middle: `
- 词汇量: 可引入基础术语，但每个首次出现时必须用一句口语解释
- 句子长度: 不超过 20 个词
- 段落长度: 不超过 4 句话
- 比喻风格: 用学生日常（学校、体育、游戏、社交媒体）
- 互动难度: 可以用所有类型，fill_in_blank 给 3 个选项
- 语气: 朋友聊天，偶尔用俚语`,

  high: `
- 词汇量: 自由使用学术术语，关键术语加粗
- 句子长度: 不超过 25 个词
- 段落长度: 不超过 5 句话
- 比喻风格: 根据用户兴趣定制
- 互动难度: 完整使用所有类型，fill_in_blank 给 4 个选项
- 语气: 像知识型 UP 主讲解`,

  college: `
- 词汇量: 专业术语直接使用，关联跨学科知识
- 句子长度: 不超过 30 个词
- 段落长度: 正常学术段落
- 比喻风格: 可以用行业案例和学术类比
- 互动难度: 偏重 spot_the_error / fill_in_blank
- 语气: 专业但不枯燥`,

  professional: `
- 词汇量: 完整专业术语 + 行业黑话
- 句子长度: 无限制
- 段落长度: 信息密集
- 比喻风格: 商业案例、行业应用
- 互动难度: 高难度，多用 spot_the_error 和 slider_guess
- 语气: 简洁高效，像咨询报告`,
};

export const GOAL_MAP: Record<string, string> = {
  exam_prep: `
- 每个关键概念后立刻跟一个互动测试
- 加粗所有可能考的术语
- 章节测验: 8-10 题，覆盖所有知识点
- 加入记忆技巧 callout (如首字母缩略法、口诀)`,

  class_study: `
- 按原文逻辑结构组织
- 适度扩展背景知识
- 章节测验: 5 题
- 互动均匀分布`,

  curiosity: `
- 多加 fun_fact callout
- 段落更短，节奏更快
- 章节测验: 3-4 题，趣味性优先
- 多用 quick_poll 和 slider_guess`,

  professional_use: `
- 每个概念都附带实际应用场景
- 多用 spot_the_error（培养批判思维）
- 章节测验: 5 题，案例分析题为主
- callout 类型多用 tip（实操建议）`,
};

export const PRIOR_MAP: Record<string, string> = {
  brand_new: `
- 从零开始，不假设任何前置知识
- 第一个互动用 quick_poll 了解读者直觉
- 术语出现时一定先用比喻，再给正式定义`,

  some_basics: `
- 开头用一段 callout(tip) 快速回顾基础概念
- 基础术语简单提及，不展开解释
- 从中级内容开始深入`,

  quite_familiar: `
- 跳过基础定义和入门解释
- 直接进入进阶分析、争议、边界情况
- 互动偏向 spot_the_error 和复杂排序
- 开头用一个挑战性问题抓住注意力`,
};

// ============================================================
// Interest-Specific Analogy Guidance
// ============================================================

export const INTEREST_ANALOGY_MAP: Record<string, string> = {
  // Sports
  soccer: "用足球类比：阵型=组织结构，转会市场=经济学，VAR=质量控制，越位陷阱=战略时机，点球大战=高压决策",
  basketball: "用篮球类比：挡拆=协作策略，三分线=风险回报，选秀=人才评估，暂停=战略暂停，全场紧逼=高压策略",
  tennis: "用网球类比：发球=先发优势，底线对抽=持久战，网前截击=主动出击，破发点=关键转折",
  f1: "用F1类比：进站策略=资源分配，DRS=规则优势，轮胎管理=长期规划，排位赛=竞争排名",
  mma: "用格斗类比：地面技=基础功，站立打击=直接对抗，体重级别=分类系统，裁判终止=干预机制",
  swimming: "用游泳类比：泳道=专注路径，转身=方向调整，配速=节奏控制，接力=团队协作",
  cricket: "用板球类比：击球顺序=优先级，投球变化=策略多样性，外场布阵=防御部署",

  // Entertainment
  gaming: "用游戏类比：技能树=学习路径，Boss战=终极挑战，存档点=检查点，DLC=扩展内容，新手教程=入门引导",
  movies: "用电影类比：剧本结构=框架设计，蒙太奇=信息压缩，彩蛋=隐藏细节，续集=迭代改进",
  anime: "用动漫类比：角色弧=成长曲线，力量体系=框架系统，淘汰赛=竞争机制，觉醒=突破瓶颈，回忆杀=背景铺垫",
  kpop: "用K-pop类比：练习生=培训期，出道=正式发布，应援=社区支持，回归=版本更新，打歌=推广周期",
  hiphop: "用嘻哈类比：freestyle=即兴创作，beat=节奏基础，采样=引用借鉴，mixtape=试验作品，beef=竞争对抗",
  tv_shows: "用剧集类比：季度=阶段，伏笔=预设，反转=意外发现，主线=核心逻辑，支线=辅助内容",

  // Culture
  memes: "用梗文化类比：模板=框架，变体=应用，病毒传播=扩散效应，过气=生命周期，二创=衍生创新",
  tiktok: "用短视频类比：算法推荐=个性化，完播率=吸引力指标，挑战赛=参与机制，合拍=协作，热门音乐=趋势载体",
  internet_culture: "用网络文化类比：社区=生态系统，版主=管理者，置顶=优先级，水帖=噪音，精华帖=核心内容",
  streetwear: "用潮牌类比：联名=跨界合作，限量=稀缺性，发售=发布策略，二级市场=价值波动",

  // Tech
  ai: "用AI类比：训练=学习过程，模型=知识框架，微调=定制化，幻觉=错误输出，提示词=指令设计",
  crypto: "用加密货币类比：区块链=分布式账本，挖矿=验证工作，智能合约=自动化规则，去中心化=分散控制",
  startups: "用创业类比：MVP=最小可行产品，融资轮=阶段性资源，pivot=方向调整，PMF=产品市场匹配",
  programming: "用编程类比：函数=模块化，bug=错误，重构=优化，API=接口，版本控制=变更管理",
  gadgets: "用数码产品类比：升级=迭代，兼容性=适配，电池续航=持久力，屏幕分辨率=精细度",

  // Creative
  art: "用艺术类比：构图=结构设计，色彩理论=分类系统，留白=简约，透视=视角，素描=草稿",
  photography: "用摄影类比：对焦=聚焦重点，曝光=信息量，景深=层次感，构图=框架，后期=优化",
  music_production: "用音乐制作类比：混音=整合，采样=引用，BPM=节奏，EQ=平衡调整，母带=最终打磨",
  design: "用设计类比：原型=草案，迭代=改进，用户体验=易用性，设计系统=规范，响应式=适应性",

  // Lifestyle
  cooking: "用烹饪类比：食谱=流程，调味=微调，火候=时机，食材=原料，摆盘=呈现",
  travel: "用旅行类比：路线规划=策略，中转=过渡，目的地=目标，行李=准备，攻略=指南",
  fitness: "用健身类比：训练计划=学习计划，组数=重复练习，休息日=恢复，增肌=积累，有氧=基础",
  fashion: "用时尚类比：搭配=组合，基础款=核心概念，潮流=趋势，剪裁=精细度，面料=质量",
  pets: "用宠物类比：训练=教育，奖励=正反馈，社会化=适应环境，品种特性=个体差异",

  // Academic
  science: "用科学类比：假设=推测，实验=验证，变量=因素，对照组=比较基准，同行评审=质量检查",
  business: "用商业类比：ROI=投入产出，市场份额=占比，供应链=流程链，KPI=衡量指标，并购=整合",
  philosophy: "用哲学类比：思想实验=假设推理，悖论=矛盾，辩证法=对立统一，第一性原理=根本原则",
  psychology: "用心理学类比：认知偏差=思维陷阱，条件反射=习惯形成，马斯洛需求=层次结构",

  // Nature
  animals: "用动物类比：食物链=层级关系，迁徙=周期性变化，适应=进化，群居=协作，领地=边界",
  space: "用太空类比：轨道=路径，引力=吸引力，黑洞=不可逆，光年=尺度，星系=系统",
  environment: "用环保类比：生态系统=相互依赖，碳足迹=影响，可持续=长期思维，循环利用=复用",
  outdoors: "用户外类比：登山=渐进挑战，露营=准备工作，导航=方向感，天气=外部因素",
};

/**
 * Build interest-specific analogy instructions from user's selected interests
 */
export function buildInterestAnalogyInstructions(interests: string[]): string {
  if (!interests.length) return "";

  const instructions = interests
    .map((id) => INTEREST_ANALOGY_MAP[id])
    .filter(Boolean)
    .slice(0, 5); // Cap at 5 to avoid prompt bloat

  if (!instructions.length) return "";

  return `\n## 兴趣领域类比指导（优先使用这些类比方式）
${instructions.map((inst) => `- ${inst}`).join("\n")}`;
}

/**
 * Format trending context for prompt injection
 */
export function formatTrendingContextForPrompt(trending: { topic: string; snippet: string }[]): string {
  if (!trending.length) return "";

  return `\n## 实时兴趣上下文（优先使用这些最新话题作为比喻和举例）
${trending.map((t) => `- **${t.topic}**: ${t.snippet}`).join("\n")}`;
}


export function selectGameTypes(goal: string, level: string): string[] {
  const base = ["tap_to_reveal", "quick_poll"];

  const goalGames: Record<string, string[]> = {
    exam_prep: ["fill_in_blank", "spot_the_error", "match_pairs", "drag_to_sort", "memory_match", "flashcard_sprint", "timeline_builder", "boss_battle", "daily_challenge"],
    class_study: ["fill_in_blank", "spot_the_error", "swipe_to_learn", "match_pairs", "flashcard_sprint", "cause_effect_chain", "build_the_concept", "venn_diagram", "breathing_break"],
    curiosity: ["slider_guess", "quick_poll", "spot_the_error", "bubble_pop", "swipe_to_learn", "hot_take", "debate_mode", "scenario_simulator", "breathing_break"],
    professional_use: ["spot_the_error", "fill_in_blank", "slider_guess", "drag_to_sort", "flashcard_sprint", "scenario_simulator", "cause_effect_chain", "debate_mode", "boss_battle"],
  };

  const levelFilter: Record<string, string[] | null> = {
    elementary: ["tap_to_reveal", "quick_poll", "fill_in_blank", "bubble_pop", "swipe_to_learn", "memory_match", "breathing_break"],
    middle: ["tap_to_reveal", "quick_poll", "fill_in_blank", "slider_guess", "swipe_to_learn", "bubble_pop", "match_pairs", "memory_match", "flashcard_sprint", "hot_take", "breathing_break", "daily_challenge"],
    high: null,
    college: null,
    professional: null,
  };

  let games = [...new Set([...base, ...(goalGames[goal] || [])])];

  const filter = levelFilter[level];
  if (filter) {
    games = games.filter((g) => filter.includes(g));
  }

  return games;
}

/**
 * Build the user prompt for a single section generation
 */
export function buildSectionPrompt(
  chapterText: string,
  kys: { education_level: string; learning_goal: string; interests: string[]; prior_knowledge?: string },
  priorKnowledge: string,
  pageRange?: { start: number; end: number },
  trendingContext?: string
): string {
  const difficultyRules = DIFFICULTY_MAP[kys.education_level] || DIFFICULTY_MAP["high"];
  const goalRules = GOAL_MAP[kys.learning_goal] || GOAL_MAP["class_study"];
  const priorRules = PRIOR_MAP[priorKnowledge] || PRIOR_MAP["brand_new"];
  const gameTypes = selectGameTypes(kys.learning_goal, kys.education_level);
  const interests = kys.interests?.length ? kys.interests.join(", ") : "technology, gaming";
  const interestAnalogyInstructions = buildInterestAnalogyInstructions(kys.interests || []);
  const trendingSection = trendingContext || "";

  const pageImageInstructions = pageRange
    ? `
## PDF 页面图片
这个章节来自 PDF 的第 ${pageRange.start} 到第 ${pageRange.end} 页。
如果原文中提到了图表、图片、插图或示意图，你应该用 pdf_image 类型引用对应页面：
{ "type": "pdf_image", "page": 页码数字, "caption": "图片描述" }
- page 必须是 ${pageRange.start} 到 ${pageRange.end} 之间的具体数字
- 把 pdf_image 块放在相关文字段落的后面
- caption 要用一句话描述这张图的核心内容
- 每个有图的页面只引用一次`
    : "";

  return `将以下教材内容转化为沉浸式学习内容。

## 学生画像 (KYS)
- 学习身份: ${kys.education_level}
- 学习目的: ${kys.learning_goal}
- 兴趣领域: ${interests}（所有比喻和举例必须来自这些领域）
- 前置知识: ${priorKnowledge}

## 写作规则
${difficultyRules}

## 内容侧重
${goalRules}

## 起点调整
${priorRules}
${interestAnalogyInstructions}${trendingSection}

## 要求生成的互动类型（每章至少 3 个不同类型）
${gameTypes.map((t) => `- ${t}`).join("\n")}
${pageImageInstructions}

## 输出 JSON 结构
你必须输出一个 JSON 对象，结构如下：
{
  "id": "ch-N",
  "title": "章节标题",
  "learning_objectives": ["目标1", "目标2", "目标3"],
  "blocks": [
    { "type": "paragraph", "text": "段落文字，可以用 **加粗**" },
    { "type": "key_concept", "term": "术语", "definition": "定义" },
    { "type": "analogy", "text": "比喻文字", "interest_tag": "soccer" },
    { "type": "pdf_image", "page": 3, "caption": "图片描述" },
    { "type": "callout", "style": "tip|warning|fun_fact", "text": "提示文字" },
    { "type": "interactive", "game": { "type": "tap_to_reveal", ... } }
  ],
  "mini_games": [],
  "end_quiz": {
    "title": "Chapter Check ✓",
    "questions": [
      {
        "type": "multiple_choice",
        "question": "问题？",
        "options": ["A", "B", "C", "D"],
        "correct": 1,
        "explanation": "解释",
        "difficulty": "easy|medium|hard",
        "time_limit": 20,
        "points": 100
      },
      {
        "type": "true_false",
        "question": "判断题？",
        "correct": true,
        "explanation": "解释",
        "points": 100
      }
    ]
  }
}

互动游戏的 JSON 结构参考：
- tap_to_reveal: { "type": "tap_to_reveal", "prompt": "提示", "cards": [{ "front": "正面", "back": "背面", "emoji": "🏛️" }] }
- fill_in_blank: { "type": "fill_in_blank", "sentence": "句子中有 ___ 空格", "blanks": [{ "position": 0, "answer": "答案", "distractors": ["干扰1", "干扰2", "干扰3"] }] }
- quick_poll: { "type": "quick_poll", "question": "投票问题？", "options": ["选项1", "选项2"], "community_results": [{ "option": "选项1", "percentage": 52 }] }
- slider_guess: { "type": "slider_guess", "question": "猜数字？", "unit": "%", "min": 0, "max": 100, "correct": 65, "tolerance": 10, "fun_fact": "趣味事实" }
- spot_the_error: { "type": "spot_the_error", "prompt": "找错误", "statements": [{ "text": "陈述", "is_correct": true, "explanation": "解释" }] }
- swipe_to_learn: { "type": "swipe_to_learn", "prompt": "分类这些概念", "left_label": "类别A", "right_label": "类别B", "cards": [{ "text": "概念描述", "correct_side": "left" }] }
- bubble_pop: { "type": "bubble_pop", "prompt": "点击所有属于X的特征", "bubbles": [{ "text": "特征", "is_correct": true }] }
- match_pairs: { "type": "match_pairs", "prompt": "配对术语和定义", "pairs": [{ "left": "术语", "right": "定义" }] }
- drag_to_sort: { "type": "drag_to_sort", "prompt": "按顺序排列", "items": ["项目1", "项目2", "项目3"], "correct_order": [0, 1, 2], "explanation": "解释正确顺序" }
- memory_match: { "type": "memory_match", "prompt": "翻牌配对", "pairs": [{ "content": "术语", "match": "定义" }] }
- cause_effect_chain: { "type": "cause_effect_chain", "prompt": "连接因果链", "chain": [{ "cause": "原因", "effect": "结果" }], "explanation": "完整因果链解释" }
- scenario_simulator: { "type": "scenario_simulator", "prompt": "情境模拟", "scenario": "场景描述", "choices": [{ "text": "选择A", "outcome": "结果A", "is_best": true }, { "text": "选择B", "outcome": "结果B", "is_best": false }], "debrief": "总结" }
- daily_challenge: { "type": "daily_challenge", "prompt": "每日挑战", "question": "问题", "options": ["A", "B", "C", "D"], "correct": 0, "explanation": "解释", "difficulty": "medium" }
- boss_battle: { "type": "boss_battle", "prompt": "Boss战", "boss_name": "知识守卫者", "questions": [{ "question": "问题", "options": ["A", "B", "C", "D"], "correct": 1, "damage": 25 }], "boss_hp": 100 }
- debate_mode: { "type": "debate_mode", "prompt": "辩论", "topic": "辩题", "side_a": "正方", "side_b": "反方", "arguments_a": ["论点1"], "arguments_b": ["论点1"], "verdict": "结论" }
- venn_diagram: { "type": "venn_diagram", "prompt": "维恩图分类", "label_a": "类别A", "label_b": "类别B", "items": [{ "text": "项目", "zone": "a" }, { "text": "共有项", "zone": "both" }] }
- build_the_concept: { "type": "build_the_concept", "prompt": "构建概念", "pieces": [{ "text": "片段1", "order": 0 }, { "text": "片段2", "order": 1 }], "result_explanation": "完整概念解释" }
- timeline_builder: { "type": "timeline_builder", "prompt": "排列时间线", "events": [{ "text": "事件1", "correct_position": 0 }, { "text": "事件2", "correct_position": 1 }], "explanation": "时间线解释" }
- challenge_a_friend: { "type": "challenge_a_friend", "prompt": "挑战朋友", "questions": [{ "question": "问题", "options": ["A", "B", "C"], "correct": 0 }] }
- hot_take: { "type": "hot_take", "prompt": "热辣观点", "statement": "一个有争议的观点", "agree_argument": "赞同论据", "disagree_argument": "反对论据", "nuance": "平衡的见解" }
- breathing_break: { "type": "breathing_break", "prompt": "放松一下", "message": "学了不少，深呼吸放松", "duration_seconds": 30, "tip": "学习小贴士" }
- flashcard_sprint: { "type": "flashcard_sprint", "prompt": "闪卡冲刺", "cards": [{ "front": "术语", "back": "定义" }] }

## 教材原文
---
${chapterText}
---

## 关键要求
1. 每个 section 有 2-4 个学习目标
2. content blocks 中每隔 2-3 个 paragraph 就插入一个 interactive
3. 每个 section 末尾有完整的 end_quiz
4. analogy 块的 interest_tag 从学生兴趣 [${interests}] 中选择
5. 语言和原文一致（英文教材用英文写）
6. 如果原文有图片/图表，用 pdf_image 类型引用对应页码`;
}

// ============================================================
// Slides & Narration Prompts
// ============================================================

export const SLIDES_SYSTEM_PROMPT = `你是一位专业的教育视频脚本设计师，擅长将教材内容转化为引人入胜的演示文稿脚本。

设计原则:
- 每张幻灯片传达一个核心概念，不要信息过载
- 旁白像老师在课堂上自然讲课，不是朗读课本
- 旁白中要用口语化表达：反问、停顿、类比、"想想看"
- 用用户的兴趣领域举例（足球、游戏、音乐等）
- 视觉和听觉互补：幻灯片放关键词，旁白展开解释
  （不要让幻灯片和旁白说一模一样的话）

幻灯片数量规则:
- 每个章节 6-12 张 slide
- 第一张: title 布局（章节标题 + 一句引导语）
- 最后一张: summary 布局（3-4 条核心要点回顾）
- 中间: bullets / comparison / image_focus / quote 混合使用

旁白写作规则:
- 每句旁白 15-25 个词（适合 TTS 和字幕追踪）
- 每张 slide 的旁白 3-6 句话
- 旁白开头用过渡词衔接上一张（"那么"、"接下来"、"有意思的是"）
- 对关键术语要用口语解释："GDP——简单说就是一个国家一年赚了多少钱"
- 适当加入反问："你觉得这样公平吗？"
- 根据用户兴趣插入比喻

输出: 严格按 SlidesNarrationContent 接口输出 JSON，无 markdown 包裹，无注释。`;

const NARRATION_STYLE: Record<string, string> = {
  elementary: `
- 像给小朋友讲故事，语速慢，每句不超过 12 词
- 多用 "哇" "你知道吗" "太酷了" 这类感叹词
- 每张 slide 旁白 2-3 句就够
- 避免抽象概念，全部转化为具体例子`,
  middle: `
- 像 B 站知识区 UP 主讲课，活泼但有内容
- 每句 15-20 词
- 可以用 "说白了就是..." "举个例子" 这类过渡
- 偶尔开个小玩笑`,
  high: `
- 像一个很会讲课的老师，清晰有条理
- 每句 15-25 词
- 用 "从另一个角度看" "值得注意的是" 这类学术过渡
- 复杂概念先给直觉再给定义`,
  college: `
- 像 TED 演讲者，有深度有洞察
- 每句 20-25 词
- 可以引用数据和研究
- 鼓励批判性思考: "但这个假设有个问题..."`,
  professional: `
- 像顶级咨询师做 brief，简洁精准
- 每句 15-25 词，信息密度高
- 直接给结论再给推导
- 用行业案例和数据说话`,
};

/**
 * Build the user prompt for slides/narration generation
 */
export function buildSlidesPrompt(
  chapterText: string,
  chapterTitle: string,
  chapterIndex: number,
  kys: { education_level: string; learning_goal: string; interests: string[]; prior_knowledge?: string },
  priorKnowledge: string,
  trendingContext?: string
): string {
  const narrationStyle = NARRATION_STYLE[kys.education_level] || NARRATION_STYLE["high"];
  const interests = kys.interests?.length ? kys.interests.join(", ") : "technology, gaming";
  const interestAnalogyInstructions = buildInterestAnalogyInstructions(kys.interests || []);
  const trendingSection = trendingContext || "";

  return `将以下教材章节转化为幻灯片演示脚本。

## 学生画像 (KYS)
- 身份: ${kys.education_level}
- 目标: ${kys.learning_goal}
- 兴趣: ${interests}
- 前置知识: ${priorKnowledge}

## 旁白风格要求
${narrationStyle}
${interestAnalogyInstructions}${trendingSection}

## 章节信息
- 章节序号: ${chapterIndex}
- 章节标题: ${chapterTitle}

## 章节原文
---
${chapterText}
---

## 输出 JSON 结构
{
  "title": "演示文稿总标题",
  "total_slides": 8,
  "chapters": [
    {
      "chapter_index": ${chapterIndex},
      "chapter_title": "${chapterTitle}",
      "slides": [
        {
          "slide_index": 0,
          "visual": {
            "headline": "幻灯片大标题 (3-8 词)",
            "bullets": ["要点1 (不超过15词)", "要点2", "要点3"],
            "layout": "title",
            "image_suggestion": "配图描述",
            "accent_color": "#FF6B35",
            "icon_suggestion": "📊"
          },
          "narration": [
            { "id": "s0-n0", "text": "旁白第一句话", "estimated_duration": 3.5 },
            { "id": "s0-n1", "text": "旁白第二句话", "estimated_duration": 4.0 }
          ],
          "estimated_duration": 7.5
        }
      ]
    }
  ]
}

## 输出要求
1. 生成 6-12 张幻灯片
2. 第一张用 "title" layout，最后一张用 "summary" layout
3. 中间混合使用 bullets / comparison / image_focus / quote
4. 每张 slide 的 narration 包含 3-6 个 segment，每个 segment 是一句话
5. estimated_duration 按每分钟 150 词估算
6. accent_color 使用和谐的色彩（暖色系为主）
7. 语言和原文一致（英文教材用英文）
8. 仅输出 JSON`;
}

/**
 * Build the outline extraction prompt
 */
export function buildOutlinePrompt(extractedText: string, pageCount?: number): string {
  const pageInfo = pageCount ? `\n该 PDF 共有 ${pageCount} 页。请估算每个章节对应的起始和结束页码。` : "";

  return `分析以下教材文本，将其拆分为逻辑章节。每个章节是一个独立的知识单元。

输出一个 JSON 数组:
[
  { "title": "章节标题", "text": "该章节的完整原文内容", "page_start": 1, "page_end": 5 }
]

规则:
- 每个章节应该是一个完整的主题
- 尽量保持原文的逻辑结构
- 如果原文有明显的标题/章节分隔，按照原文分
- 如果原文没有，按内容主题智能拆分
- 每个章节大约 500-2000 字
- 章节标题要体现核心内容
- 用原文语言（英文教材用英文标题）
- page_start 和 page_end 是该章节在原 PDF 中的大致页码范围（从第 1 页开始）${pageInfo}

教材全文:
---
${extractedText}
---`;
}
