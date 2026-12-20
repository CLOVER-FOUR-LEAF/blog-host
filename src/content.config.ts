import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORY_IDS } from './data/categories';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    /** 文章标题 */
    title: z.string().min(2).max(80),
    /** 摘要：用于列表卡片、SEO 描述与 RSS */
    summary: z.string().min(10).max(220),
    /** 发布日期，例如 2026-12-18 */
    pubDate: z.coerce.date(),
    /** 更新日期（可选） */
    updatedDate: z.coerce.date().optional(),
    /** 分类 id，对应 src/data/categories.ts */
    category: z.enum(CATEGORY_IDS),
    /** 标签，自由添加；会自动生成标签页 */
    tags: z.array(z.string().min(1)).min(1).max(6),
    /** 封面图：默认使用 public/covers/ 下的 SVG，也可以换成自己的图片 */
    cover: z.string().startsWith('/'),
    /** 封面图的无障碍描述 */
    coverAlt: z.string().min(2),
    /** 是否在首页「编者精选」中展示 */
    featured: z.boolean().default(false),
    /** 精选排序：数字越小越靠前（1 为头条大图） */
    featuredOrder: z.number().int().min(1).optional(),
    /** 草稿：true 时不会出现在构建结果中 */
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
