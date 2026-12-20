/**
 * 站点全局配置 —— 修改这里即可完成大部分个性化。
 * 同时被 astro.config.mjs、页面组件与 RSS 使用。
 */
export const siteConfig = {
  /** 站点名称（中文） */
  name: '四叶集',
  /** 站点英文名 / 副标 */
  englishName: 'CLOVER NOTES',
  /** 首页 <title> 与描述 */
  title: '四叶集 · 在代码与生活之间，拾起闪光的碎片',
  description:
    '四叶集是 Clover 的个人博客，记录前端技术、阅读观影、生活随笔与思维方法。不追热点，只写值得反复咀嚼的小事。',
  /** 站点正式地址：部署后请改成你的 Cloudflare Pages 域名或自定义域名（末尾不要带斜杠） */
  url: 'https://blog-host.pages.dev',
  /** 默认语言 */
  lang: 'zh-CN',
  locale: 'zh_CN',
  /** 版权起始年份 */
  since: 2026,
  author: {
    name: 'Clover',
    role: '前端开发者 · 写字的人',
    bio: '一名前端开发者，也是一个喜欢散步、拍树影、读闲书的人。相信把一件事写清楚，是理解它的开始。',
    github: 'https://github.com/CLOVER-FOUR-LEAF',
  },
  /** 首页与页脚的导航项；href 统一带尾斜杠 */
  nav: [
    { label: '首页', href: '/', key: 'home' },
    { label: '文章', href: '/posts/', key: 'posts' },
    { label: '分类', href: '/categories/', key: 'categories' },
    { label: '标签', href: '/tags/', key: 'tags' },
    { label: '关于', href: '/about/', key: 'about' },
  ],
  /** 页脚的一句话 */
  footerNote: '慢慢写，认真活。',
  /** 每页文章数量（首页最新文章使用） */
  latestCount: 6,
  /** 社交分享默认图（放在 public/ 下） */
  ogImage: '/og.png',
  /** 源码仓库地址 */
  repo: 'https://github.com/CLOVER-FOUR-LEAF/blog-host',
};

export default siteConfig;
