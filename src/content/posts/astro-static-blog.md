---
title: '把博客装进静态文件里：一次 Astro 建站手记'
summary: '从内容集合、Markdown 渲染到 Cloudflare Pages 自动部署，记录用 Astro 搭建这个博客的完整过程，以及那些值得提前知道的小细节。'
pubDate: 2026-12-18
updatedDate: 2026-12-19
category: tech
tags: ['Astro', '静态站点', '前端']
cover: '/covers/clover-code.svg'
coverAlt: '深绿色背景上的四叶草线稿与代码花括号'
featured: true
featuredOrder: 1
---

每次动了“重新做一个博客”的念头，最先冒出来的往往不是写什么，而是用什么写。折腾过不少方案之后，这一次我选了最朴素的一种：**把所有页面提前生成成静态文件，然后交给 CDN 去分发。**

这个站点是用 [Astro](https://astro.build/) 搭的。没有数据库，没有服务端渲染，也没有沉重的客户端框架。浏览器拿到的就是 HTML、CSS、几段很小的 JavaScript，以及一些刚好够用的字体文件。

## 为什么是静态博客

静态博客的好，用过的人大多能说出几条：

- **快**。页面在构建时就已经写好，访问时不需要等待服务器查库、拼模板。
- **稳**。没有运行时依赖，也就少了很多“半夜服务挂了”的可能。
- **省心**。纯静态资源可以免费托管在 Cloudflare Pages、GitHub Pages 这类平台上。
- **可迁移**。文章是文件夹里的 Markdown，十年后换个生成器也能接着用。

有人会担心静态站点不够“动态”。但个人博客真正需要动态的地方其实很少：搜索可以用构建时生成的数据在前端完成，评论可以交给第三方服务，至于更新，本来也是写完文章、提交、推送这几步。把复杂度留给构建流程，把简单留给访问者，这笔账很划算。

## 一张内容地图

整个项目没有太多层级，打开目录基本就能猜到每个文件夹在做什么：

```text
blog-host/
├── public/                 # 原样拷贝的静态资源：封面、图标、_headers
├── src/
│   ├── components/         # 页头、页脚、文章卡片等可复用组件
│   ├── content/posts/      # 所有文章（Markdown）
│   ├── data/               # 站点与分类配置
│   ├── layouts/            # 页面骨架与 SEO 元数据
│   ├── lib/                # 读取文章、日期格式化等工具函数
│   ├── pages/              # 每个文件对应一条路由
│   └── styles/             # 设计变量与全局样式
├── astro.config.mjs
├── site.config.mjs
└── wrangler.toml
```

写一篇新文章，只需要在 `src/content/posts/` 里新建一个 `.md` 文件。分类页、标签页、RSS、站点地图和首页列表都会在下次构建时自动更新，不需要改任何页面代码。

## 用内容集合管理文章

Astro 的“内容集合”（Content Collections）有点像给 Markdown 加了一张类型清晰的表格。先定义每篇文章必须有哪些字段，构建时会自动校验，漏写或写错格式都会直接报错，而不是等上线后才发现页面缺了一块。

```ts
// src/content.config.ts
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    pubDate: z.coerce.date(),
    category: z.enum(['tech', 'life', 'reading', 'thinking']),
    tags: z.array(z.string()),
    cover: z.string(),
    draft: z.boolean().default(false),
  }),
});
```

有了这层约束，模板里就可以放心地使用 `post.data.title`、`post.data.category`。新增分类时，只要在分类配置里加一项，再把它的 `id` 放进 `z.enum`，对应的列表页和详情页会自动生成。

## 让页面自己照顾自己

静态不等于简陋。一个完整的博客，除了看得见的页面，还需要一些“看不见但很重要”的东西：

1. **元数据**：每个页面都有独立的标题、描述、canonical 地址，以及 Open Graph 信息，分享到社交平台时不会只是一条光秃秃的链接。
2. **结构化数据**：文章页输出 `BlogPosting` 的 JSON-LD，帮助搜索引擎理解作者、发布时间和分类。
3. **RSS 与站点地图**：`/rss.xml` 让读者可以用阅读器订阅，`/sitemap-index.xml` 方便爬虫收录。
4. **自定义 404 页**：Cloudflare Pages 会自动把 `404.html` 用在找不到的地址上。
5. **阅读体验**：目录跟随滚动高亮、代码块一键复制、顶部阅读进度条——这些都用原生 JavaScript 写成，不依赖任何框架。

我刻意没有引入 UI 组件库。按钮、卡片、标签这些元素用原生 CSS 写一遍，反而更容易保持风格统一，也不会为了一个图标打包几百 KB 的代码。

## 部署到 Cloudflare Pages

部署这一步比想象中简单。把仓库推到 GitHub 之后，在 Cloudflare Pages 里连接这个仓库，填入两条设置即可：

| 配置项 | 值 |
| --- | --- |
| 构建命令 | `npm run build` |
| 构建输出目录 | `dist` |
| Node.js 版本 | `22`（项目里的 `.nvmrc` 也会生效） |

之后每次推送到 `main` 分支，Cloudflare 都会自动拉取代码、执行构建并发布。如果不想用控制台，也可以配置好 `CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID`，让仓库里的 GitHub Actions 工作流代劳。

项目根目录的 `wrangler.toml` 只做了一件事：告诉 Wrangler 和 Pages 构建系统“产物在 `dist` 目录”。

```toml
name = "blog-host"
compatibility_date = "2026-12-20"
pages_build_output_dir = "./dist"
```

还有一个容易忽略的小细节：`public/_headers`。它让 Cloudflare 给带哈希的静态资源加上长期缓存头，同时为全站补上几个基础安全响应头。纯静态站点同样值得认真对待这些配置。

## 写在最后

建站本身不是目的，它只是让“写下来”这件事变得更顺手一点。工具选一个够用的，剩下的时间，还是留给阅读、思考和敲下第一行字。

如果你也想拥有一个自己的角落，不妨从最简单的方式开始：一个 Markdown 文件，一条构建命令，然后把它推到网上。剩下的，慢慢来。
