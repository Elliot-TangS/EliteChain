import { findTag } from "./interests";

export interface TrendingItem {
  topic: string;
  snippet: string;
  source: string;
  date: string;
}

/**
 * Fetch trending context from the search API route (client-side)
 */
export async function fetchTrendingContext(
  interests: string[],
  categories: Record<string, string[]>
): Promise<TrendingItem[]> {
  try {
    const res = await fetch("/api/search/trending", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interests, categories }),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.trending ?? [];
  } catch {
    return [];
  }
}

/**
 * Fetch trending context server-side (for use in API routes)
 */
export async function fetchTrendingContextServer(
  interests: string[]
): Promise<TrendingItem[]> {
  const apiKey = process.env.GOOGLE_CSE_API_KEY;
  const cx = process.env.GOOGLE_CSE_CX;

  if (!apiKey || !cx) return [];

  // Build search queries from interest tags
  const queries: string[] = [];
  for (const id of interests.slice(0, 3)) {
    const tag = findTag(id);
    if (tag?.searchTerms?.length) {
      queries.push(tag.searchTerms[0]);
    }
  }

  if (!queries.length) return [];

  const results: TrendingItem[] = [];

  for (const query of queries) {
    // Check cache
    const cached = searchCache.get(query);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      results.push(...cached.items);
      continue;
    }

    try {
      const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${encodeURIComponent(query + " latest news")}&num=3&dateRestrict=m1`;
      const res = await fetch(url);
      if (!res.ok) continue;

      const data = await res.json();
      const items: TrendingItem[] = (data.items || []).slice(0, 2).map(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (item: any) => ({
          topic: item.title?.slice(0, 80) || query,
          snippet: item.snippet?.slice(0, 150) || "",
          source: item.displayLink || "",
          date: item.pagemap?.metatags?.[0]?.["article:published_time"] || "",
        })
      );

      searchCache.set(query, { items, timestamp: Date.now() });
      results.push(...items);
    } catch {
      // Silently fail — trending context is optional
    }
  }

  return results;
}

// Simple in-memory cache (1 hour TTL)
const CACHE_TTL = 60 * 60 * 1000;
const searchCache = new Map<string, { items: TrendingItem[]; timestamp: number }>();
