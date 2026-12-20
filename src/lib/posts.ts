import { getCollection, type CollectionEntry } from 'astro:content';
import { categories, getCategory, type CategoryId } from '../data/categories';

export type Post = CollectionEntry<'posts'>;

export interface Heading {
  depth: number;
  slug: string;
  text: string;
}

export interface TagSummary {
  name: string;
  count: number;
  posts: Post[];
}

/** 所有已发布文章，按发布日期倒序 */
export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function getPostUrl(post: Post): string {
  return `/posts/${post.id}/`;
}

export function getCategoryUrl(id: CategoryId): string {
  return `/categories/${id}/`;
}

export function getTagUrl(tag: string): string {
  return `/tags/${encodeURIComponent(tag)}/`;
}

/** 2026.12.18 —— 卡片与紧凑列表使用 */
export function formatDateDot(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

/** 2026 年 12 月 18 日 —— 文章页与关于页使用 */
export function formatDateLong(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** 2026-12-18 —— <time datetime> 使用 */
export function toDateISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** 粗略估算：中文按 320 字 / 分钟，英文按 180 词 / 分钟 */
export function getReadingStats(post: Post): { minutes: number; words: number } {
  const text = (post.body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
  const cjk = (text.match(/[\u3400-\u9fff]/g) ?? []).length;
  const latin = (text.replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;
  return {
    minutes: Math.max(1, Math.round(cjk / 320 + latin / 180)),
    words: cjk + latin,
  };
}

export function formatWords(words: number): string {
  if (words >= 1000) return `${(words / 1000).toFixed(1)}k`;
  return String(words);
}

/** 统计每个标签下的文章数与文章列表 */
export function collectTags(posts: Post[]): TagSummary[] {
  const map = new Map<string, Post[]>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const bucket = map.get(tag) ?? [];
      bucket.push(post);
      map.set(tag, bucket);
    }
  }
  return [...map.entries()]
    .map(([name, taggedPosts]) => ({ name, count: taggedPosts.length, posts: taggedPosts }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

export function countByCategory(posts: Post[]): Record<CategoryId, number> {
  const counts = Object.fromEntries(categories.map((category) => [category.id, 0])) as Record<
    CategoryId,
    number
  >;
  for (const post of posts) {
    counts[post.data.category] += 1;
  }
  return counts;
}

/** 相关文章：同分类优先，其次看共同标签数量，最后按时间排序 */
export function getRelatedPosts(current: Post, posts: Post[], limit = 3): Post[] {
  const currentTags = new Set(current.data.tags);
  return posts
    .filter((post) => post.id !== current.id)
    .map((post) => {
      const sharedTags = post.data.tags.filter((tag) => currentTags.has(tag)).length;
      const score = (post.data.category === current.data.category ? 3 : 0) + sharedTags;
      return { post, score };
    })
    .sort((a, b) => b.score - a.score || b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf())
    .slice(0, limit)
    .map(({ post }) => post);
}

/** 上一篇（更早）与下一篇（更新） */
export function getAdjacentPosts(current: Post, posts: Post[]): { older?: Post; newer?: Post } {
  const index = posts.findIndex((post) => post.id === current.id);
  return {
    newer: index > 0 ? posts[index - 1] : undefined,
    older: index >= 0 && index < posts.length - 1 ? posts[index + 1] : undefined,
  };
}

/** 把文章正文中的标题整理成目录（只保留 h2 / h3） */
export function buildToc(headings: Heading[]): Heading[] {
  return headings
    .filter((heading) => heading.depth === 2 || heading.depth === 3)
    .map((heading) => ({ ...heading, text: heading.text.replace(/<[^>]+>/g, '') }));
}

/** 文章所在分类的便捷读取 */
export function postCategory(post: Post) {
  return getCategory(post.data.category);
}
