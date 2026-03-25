/* ── Interest Taxonomy ──
   Single source of truth for the hierarchical interest system.
   Used by: KYSModal, SettingsPanel, InterestPicker, prompt system, search context.
*/

export interface InterestTag {
  id: string;
  label: string;
  labelZh: string;
  emoji: string;
  /** Keywords for Google Custom Search queries */
  searchTerms: string[];
}

export interface InterestCategory {
  id: string;
  label: string;
  labelZh: string;
  emoji: string;
  tags: InterestTag[];
}

export const INTEREST_CATEGORIES: InterestCategory[] = [
  {
    id: "sports",
    label: "Sports",
    labelZh: "体育",
    emoji: "⚽",
    tags: [
      { id: "soccer", label: "Soccer", labelZh: "足球", emoji: "⚽", searchTerms: ["soccer news", "Premier League", "Champions League", "football highlights"] },
      { id: "basketball", label: "Basketball", labelZh: "篮球", emoji: "🏀", searchTerms: ["NBA news", "basketball highlights", "NBA memes"] },
      { id: "tennis", label: "Tennis", labelZh: "网球", emoji: "🎾", searchTerms: ["tennis news", "ATP tour", "Grand Slam tennis"] },
      { id: "f1", label: "Formula 1", labelZh: "F1赛车", emoji: "🏎️", searchTerms: ["F1 news", "Formula 1 race results", "F1 memes"] },
      { id: "mma", label: "MMA", labelZh: "综合格斗", emoji: "🥊", searchTerms: ["UFC news", "MMA highlights", "UFC memes"] },
      { id: "swimming", label: "Swimming", labelZh: "游泳", emoji: "🏊", searchTerms: ["swimming news", "Olympic swimming"] },
      { id: "cricket", label: "Cricket", labelZh: "板球", emoji: "🏏", searchTerms: ["cricket news", "IPL cricket", "cricket highlights"] },
    ],
  },
  {
    id: "entertainment",
    label: "Entertainment",
    labelZh: "娱乐",
    emoji: "🎮",
    tags: [
      { id: "gaming", label: "Gaming", labelZh: "游戏", emoji: "🎮", searchTerms: ["gaming news", "video game releases", "gaming memes"] },
      { id: "movies", label: "Movies", labelZh: "电影", emoji: "🎬", searchTerms: ["movie releases", "box office news", "film reviews"] },
      { id: "anime", label: "Anime", labelZh: "动漫", emoji: "🌸", searchTerms: ["anime news", "new anime releases", "anime memes"] },
      { id: "kpop", label: "K-pop", labelZh: "韩流", emoji: "🎤", searchTerms: ["K-pop news", "K-pop comebacks", "K-pop trending"] },
      { id: "hiphop", label: "Hip-hop", labelZh: "嘻哈", emoji: "🎵", searchTerms: ["hip-hop news", "rap music releases", "hip-hop culture"] },
      { id: "tv_shows", label: "TV Shows", labelZh: "剧集", emoji: "📺", searchTerms: ["TV show releases", "streaming new shows", "TV series trending"] },
    ],
  },
  {
    id: "culture",
    label: "Culture",
    labelZh: "文化潮流",
    emoji: "🔥",
    tags: [
      { id: "memes", label: "Memes", labelZh: "梗文化", emoji: "😂", searchTerms: ["trending memes", "internet memes today", "viral memes"] },
      { id: "tiktok", label: "TikTok", labelZh: "短视频", emoji: "📱", searchTerms: ["TikTok trends", "viral TikTok", "TikTok culture"] },
      { id: "internet_culture", label: "Internet Culture", labelZh: "网络文化", emoji: "🌐", searchTerms: ["internet culture news", "viral trends", "online community trends"] },
      { id: "streetwear", label: "Streetwear", labelZh: "潮牌", emoji: "👟", searchTerms: ["streetwear news", "sneaker releases", "fashion drops"] },
    ],
  },
  {
    id: "tech",
    label: "Tech",
    labelZh: "科技",
    emoji: "💻",
    tags: [
      { id: "ai", label: "AI", labelZh: "人工智能", emoji: "🤖", searchTerms: ["AI news", "artificial intelligence breakthroughs", "AI tools"] },
      { id: "crypto", label: "Crypto", labelZh: "加密货币", emoji: "₿", searchTerms: ["crypto news", "Bitcoin price", "Web3 news"] },
      { id: "startups", label: "Startups", labelZh: "创业", emoji: "🚀", searchTerms: ["startup news", "tech startup funding", "Y Combinator"] },
      { id: "programming", label: "Programming", labelZh: "编程", emoji: "👨‍💻", searchTerms: ["programming news", "developer tools", "coding trends"] },
      { id: "gadgets", label: "Gadgets", labelZh: "数码产品", emoji: "📱", searchTerms: ["tech gadgets", "new phone releases", "gadget reviews"] },
    ],
  },
  {
    id: "creative",
    label: "Creative",
    labelZh: "创意",
    emoji: "🎨",
    tags: [
      { id: "art", label: "Art", labelZh: "艺术", emoji: "🎨", searchTerms: ["art news", "contemporary art", "art exhibitions"] },
      { id: "photography", label: "Photography", labelZh: "摄影", emoji: "📷", searchTerms: ["photography trends", "photo techniques", "camera news"] },
      { id: "music_production", label: "Music Production", labelZh: "音乐制作", emoji: "🎹", searchTerms: ["music production tips", "DAW news", "beat making"] },
      { id: "design", label: "Design", labelZh: "设计", emoji: "✏️", searchTerms: ["design trends", "UI design news", "graphic design"] },
    ],
  },
  {
    id: "lifestyle",
    label: "Lifestyle",
    labelZh: "生活",
    emoji: "🌿",
    tags: [
      { id: "cooking", label: "Cooking", labelZh: "烹饪", emoji: "🍳", searchTerms: ["cooking trends", "food recipes viral", "cooking tips"] },
      { id: "travel", label: "Travel", labelZh: "旅行", emoji: "✈️", searchTerms: ["travel destinations", "travel tips", "travel trends"] },
      { id: "fitness", label: "Fitness", labelZh: "健身", emoji: "💪", searchTerms: ["fitness trends", "workout routines", "gym culture"] },
      { id: "fashion", label: "Fashion", labelZh: "时尚", emoji: "👗", searchTerms: ["fashion trends", "fashion week", "style tips"] },
      { id: "pets", label: "Pets", labelZh: "宠物", emoji: "🐾", searchTerms: ["pet care tips", "cute pets viral", "pet trends"] },
    ],
  },
  {
    id: "academic",
    label: "Academic",
    labelZh: "学术",
    emoji: "📚",
    tags: [
      { id: "science", label: "Science", labelZh: "科学", emoji: "🔬", searchTerms: ["science news", "scientific discoveries", "research breakthroughs"] },
      { id: "business", label: "Business", labelZh: "商业", emoji: "💼", searchTerms: ["business news", "market trends", "entrepreneurship"] },
      { id: "philosophy", label: "Philosophy", labelZh: "哲学", emoji: "🤔", searchTerms: ["philosophy discussions", "philosophical ideas", "thought experiments"] },
      { id: "psychology", label: "Psychology", labelZh: "心理学", emoji: "🧠", searchTerms: ["psychology research", "mental health trends", "behavioral science"] },
    ],
  },
  {
    id: "nature",
    label: "Nature",
    labelZh: "自然",
    emoji: "🌍",
    tags: [
      { id: "animals", label: "Animals", labelZh: "动物", emoji: "🦁", searchTerms: ["animal news", "wildlife discoveries", "animal facts"] },
      { id: "space", label: "Space", labelZh: "太空", emoji: "🚀", searchTerms: ["space news", "NASA updates", "astronomy discoveries"] },
      { id: "environment", label: "Environment", labelZh: "环保", emoji: "♻️", searchTerms: ["climate news", "environmental science", "sustainability"] },
      { id: "outdoors", label: "Outdoors", labelZh: "户外", emoji: "🏕️", searchTerms: ["outdoor activities", "hiking trails", "adventure sports"] },
    ],
  },
];

/** Flatten all tags from all categories into a single array */
export function getAllTags(): InterestTag[] {
  return INTEREST_CATEGORIES.flatMap((c) => c.tags);
}

/** Get a flat list of tag IDs from a categories selection */
export function flattenInterestCategories(categories: Record<string, string[]>): string[] {
  return Object.values(categories).flat();
}

/** Find a tag by ID across all categories */
export function findTag(tagId: string): InterestTag | undefined {
  for (const cat of INTEREST_CATEGORIES) {
    const tag = cat.tags.find((t) => t.id === tagId);
    if (tag) return tag;
  }
  return undefined;
}

/** Find a category by ID */
export function findCategory(categoryId: string): InterestCategory | undefined {
  return INTEREST_CATEGORIES.find((c) => c.id === categoryId);
}

/**
 * Reconstruct interest_categories from a flat interests[] array.
 * Used for backward compatibility when interest_categories is empty
 * but the user has old-style flat interests.
 */
export function reconstructCategories(flatInterests: string[]): Record<string, string[]> {
  if (!flatInterests?.length) return {};

  const result: Record<string, string[]> = {};
  for (const tagId of flatInterests) {
    for (const cat of INTEREST_CATEGORIES) {
      if (cat.tags.some((t) => t.id === tagId)) {
        if (!result[cat.id]) result[cat.id] = [];
        if (!result[cat.id].includes(tagId)) {
          result[cat.id].push(tagId);
        }
        break;
      }
    }
  }
  return result;
}
