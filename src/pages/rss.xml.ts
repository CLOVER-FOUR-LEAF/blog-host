import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { siteConfig } from '../../site.config.mjs';
import { getPostUrl, getPublishedPosts, postCategory } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();

  return rss({
    title: `${siteConfig.name} · ${siteConfig.englishName}`,
    description: siteConfig.description,
    site: context.site ?? siteConfig.url,
    trailingSlash: true,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.summary,
      link: getPostUrl(post),
      categories: [postCategory(post).name, ...post.data.tags],
    })),
    customData: `<language>zh-CN</language><copyright>© ${siteConfig.since} ${siteConfig.author.name} · ${siteConfig.name}</copyright>`,
  });
}
