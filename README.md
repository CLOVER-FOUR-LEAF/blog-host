# 四叶集 · Clover Notes

一个简洁、耐看、零后端的静态个人博客模板。基于 **Astro 5** 构建，使用 Markdown 写作，默认适配 **Cloudflare Pages** 与 **Git 自动构建发布**。

![四叶集预览](./public/og.png)

## 特性

- **四个核心页面**：首页、文章列表、文章详情、关于页，另附分类索引 / 分类详情、标签云 / 标签详情、404 页。
- **纯静态、零后端**：构建结果只有 HTML、CSS、少量原生 JavaScript 与自托管字体，可直接托管在任何静态平台。
- **内容集合校验**：文章元数据由 Zod 校验，漏写字段或格式错误会在构建阶段直接报错。
- **分类与标签**：4 个固定分类（可自由增删）+ 自由标签；分类页、标签页、RSS、站点地图全部自动生成。
- **阅读体验**：响应式布局、亮 / 暗主题（跟随系统并可手动切换）、文章目录滚动高亮、阅读进度条、代码块一键复制、复制文章链接、上下篇与相关推荐。
- **文章列表搜索与筛选**：在 `/posts/` 页面按关键词搜索标题、摘要、标签，或按分类筛选；无需后端，无 JavaScript 时也能正常浏览全部文章。
- **细节完善**：每页独立标题 / 描述 / canonical / Open Graph / Twitter Card，文章页输出 `BlogPosting` 与面包屑 JSON-LD，提供 `/rss.xml`、`/sitemap-index.xml`、`/robots.txt`、`_headers` 缓存与安全响应头。
- **自托管字体**：思源宋体、思源黑体与 Fraunces 通过 Fontsource 打包，运行时不请求任何第三方域名，国内访问稳定。
- **零运行时依赖**：没有 React / Vue 等客户端框架，交互脚本不到 8 KB（未压缩）。

## 技术栈

| 分层 | 选择 |
| --- | --- |
| 静态站点生成 | [Astro 5](https://astro.build/)（`output: 'static'`） |
| 内容 | Markdown + Astro Content Collections + Zod |
| 样式 | 原生 CSS + 设计变量（无 Tailwind 等框架） |
| 交互 | 原生 TypeScript，约 6 KB |
| 字体 | `@fontsource-variable/noto-serif-sc`、`noto-sans-sc`、`fraunces` |
| 订阅与收录 | `@astrojs/rss`、`@astrojs/sitemap` |
| 托管 | Cloudflare Pages（`wrangler.toml` + `public/_headers`） |
| 自动发布 | Cloudflare Pages Git 集成 **或** GitHub Actions |

## 快速开始

环境要求：**Node.js ≥ 20.3**（推荐 22，项目已提供 `.nvmrc`）与 npm。

```bash
npm install        # 安装依赖
npm run dev        # 启动开发服务器 → http://localhost:4321
npm run build      # 生产构建 → dist/
npm run preview    # 本地预览构建结果 → http://localhost:4321
npm run check      # Astro + TypeScript 类型检查
```

## 目录结构

```text
blog-host/
├── .github/workflows/deploy.yml   # GitHub Actions：构建 + 可选部署到 Cloudflare Pages
├── public/
│   ├── _headers                   # Cloudflare Pages 响应头（缓存、安全头）
│   ├── covers/                    # 9 张自绘 SVG 文章封面（可替换为自己的图片）
│   ├── favicon.svg                # 站点图标
│   ├── apple-touch-icon.png       # iOS 主屏图标
│   ├── og.png                     # 默认社交分享图（1200×630）
│   ├── noise.svg                  # 纸张纹理
│   └── site.webmanifest           # PWA manifest
├── src/
│   ├── components/                # 页头、页脚、卡片、列表行、目录、作者卡等
│   ├── content/posts/             # 所有文章（Markdown）
│   ├── data/categories.ts         # 分类名称、描述、配色
│   ├── layouts/BaseLayout.astro   # HTML 骨架与 SEO 元数据
│   ├── lib/posts.ts               # 文章查询、日期格式化、阅读时长、相关推荐等
│   ├── pages/
│   │   ├── index.astro            # 首页
│   │   ├── posts/index.astro      # 文章列表（搜索 + 分类筛选）
│   │   ├── posts/[...slug].astro  # 文章详情
│   │   ├── categories/            # 分类索引与分类详情
│   │   ├── tags/                  # 标签云与标签详情
│   │   ├── about.astro            # 关于页
│   │   ├── 404.astro              # 自定义 404
│   │   ├── rss.xml.ts             # RSS 2.0
│   │   └── robots.txt.ts          # robots.txt（自动带上站点域名）
│   ├── scripts/main.ts            # 主题切换、菜单、进度条、目录高亮、筛选、复制等
│   ├── styles/                    # global / home / post / pages 四份样式
│   └── content.config.ts          # 内容集合 Schema
├── astro.config.mjs               # Astro 构建配置（站点地址、sitemap、代码高亮）
├── site.config.mjs                # 站点全局配置（名称、作者、导航、URL 等）
├── wrangler.toml                  # Cloudflare Pages 项目配置
├── tsconfig.json
├── package.json
├── .nvmrc                         # Node 版本：22
├── .gitignore
└── .editorconfig
```

## 写一篇新文章

在 `src/content/posts/` 下新建一个 `.md` 文件，文件名就是文章 URL（例如 `my-new-post.md` → `/posts/my-new-post/`）：

```markdown
---
title: '文章标题'
summary: '一到两句话的摘要，会显示在卡片、SEO 描述与 RSS 中。'
pubDate: 2026-12-20
updatedDate: 2026-12-20        # 可选
category: tech                  # tech | life | reading | thinking
tags: ['Astro', '写作']          # 1–6 个标签
cover: '/covers/clover-code.svg' # public/ 下的路径，也可以换成自己的图片
coverAlt: '封面的文字描述'
featured: false                 # 是否进入首页「编者精选」
featuredOrder: 4                # 可选；精选排序，1 为头条大图
draft: false                    # true 时不会出现在构建结果里
---

正文从这里开始，使用标准 Markdown 写作即可……
```

保存后重新构建（或开发服务器会自动刷新），首页、文章列表、分类页、标签页、RSS 和站点地图都会自动更新。

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题（2–80 字符） |
| `summary` | 是 | 摘要（10–220 字符） |
| `pubDate` | 是 | 发布日期，`YYYY-MM-DD` |
| `updatedDate` | 否 | 更新日期，会在文章页与 `article:modified_time` 中展示 |
| `category` | 是 | 四个分类 id 之一 |
| `tags` | 是 | 1–6 个标签，自由填写；中文标签 URL 会自动编码 |
| `cover` | 是 | 以 `/` 开头的站内图片路径 |
| `coverAlt` | 是 | 封面无障碍描述 |
| `featured` / `featuredOrder` | 否 | 首页「编者精选」展示与排序 |
| `draft` | 否 | 草稿开关 |

> 正文支持标题（自动生成目录）、列表、任务清单、引用、表格、行内代码与带语法高亮的代码块（亮 / 暗双主题，构建时由 Shiki 生成，运行时零开销）。

## 个性化配置

### 1. 站点信息：`site.config.mjs`

修改站点名称、英文副标、描述、作者信息、GitHub 地址、导航项、页脚文案、默认分享图等。**部署后请务必将 `url` 改成你的真实域名**（末尾不带斜杠），它会影响 canonical、Open Graph、RSS 与站点地图里的绝对地址：

```js
url: 'https://blog-host.pages.dev', // ← 换成你的域名，例如 https://notes.example.com
```

### 2. 分类：`src/data/categories.ts`

每个分类包含 `name`、`english`、`tagline`、`description`、亮 / 暗两套强调色与序号。新增分类时：
1. 在 `CATEGORY_IDS` 与 `categories` 数组里添加一项；
2. 已有文章即可使用新的 `category` 值，分类索引页和详情页会自动生成。

### 3. 主题与样式：`src/styles/`

- `global.css`：设计变量（颜色、字体、圆角、阴影、容器宽度）、基础重置、按钮、标签、卡片、列表行、页头页脚。
- `home.css`：首页 Hero、分类导航、编者精选、最新文章、写作宣言。
- `post.css`：文章页头、封面、正文排版（`.prose`）、目录、代码块、表格、作者卡、上下篇、相关推荐。
- `pages.css`：文章列表筛选器、分类页、标签页、关于页、404。

亮 / 暗主题由 `:root` 与 `[data-theme='dark']` 两组变量控制；分类色由 `[data-cat]` 变量控制。

### 4. 封面、图标与分享图

- 文章封面：替换 `public/covers/` 中的 SVG，或把自己的图片放进 `public/` 并在 frontmatter 中引用。
- 站点图标：`public/favicon.svg`、`public/apple-touch-icon.png`。
- 默认分享图：`public/og.png`（1200×630）。替换后，所有未单独指定图片的页面都会使用它。

## 部署到 Cloudflare Pages

项目已包含 `wrangler.toml`（项目名 `blog-host`，输出目录 `./dist`）、`public/_headers` 与 GitHub Actions 工作流。两种自动发布方式**任选其一**即可：

### 方式 A：Cloudflare Pages Git 集成（推荐，最少配置）

1. 把仓库推送到 GitHub（本仓库 `origin` 已设置为 `git@github.com:CLOVER-FOUR-LEAF/blog-host.git`）：

   ```bash
   git add .
   git commit -m "chore: initial blog"
   git push -u origin main
   ```

2. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择 `CLOVER-FOUR-LEAF/blog-host`。
3. 构建设置：

   | 配置项 | 值 |
   | --- | --- |
   | Framework preset | Astro |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | 留空（仓库根目录） |
   | 环境变量 | `NODE_VERSION = 22`（`.nvmrc` 也会被识别） |

4. 点击 **Save and Deploy**。之后每次推送到 `main` 都会自动构建并发布；向其他分支或 PR 推送时会生成预览部署。

> 使用方式 A 时不需要在 GitHub 配置任何 Secret：`.github/workflows/deploy.yml` 仍然会执行构建校验，但会在部署步骤自动跳过（不会报错）。

### 方式 B：GitHub Actions 自动部署

如果不想在 Cloudflare 控制台连接仓库，可以让 GitHub Actions 直接调用 Wrangler 部署：

1. 在 Cloudflare Dashboard 创建一个 API Token（权限：**Account → Cloudflare Pages → Edit**），并记下 Account ID。
2. 在 GitHub 仓库 **Settings → Secrets and variables → Actions** 新增：
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
3. 推送到 `main`（或在 Actions 页面手动触发 `workflow_dispatch`）。工作流会：
   - `npm ci` + `npm run build`，并上传 `dist` 构建产物；
   - 自动确保名为 `blog-host` 的 Pages 项目存在（已存在时忽略错误）；
   - 执行 `wrangler pages deploy dist --project-name=blog-host --branch=main` 发布到生产环境。

> 请勿同时启用方式 A 与方式 B，否则同一次推送会触发两次部署。若你的 Pages 项目不叫 `blog-host`，请同步修改 `wrangler.toml` 的 `name` 与 `.github/workflows/deploy.yml` 里的项目名。

### 手动部署（可选）

```bash
npm run build
npx wrangler pages deploy dist --project-name=blog-host
```

首次使用 Wrangler 会要求登录 Cloudflare 账号。

### 部署后检查清单

- [ ] 将 `site.config.mjs` 中的 `url` 改为实际访问域名（如 `https://blog-host.pages.dev` 或自定义域名）。
- [ ] 在 Cloudflare Pages 项目中绑定自定义域名（如需）。
- [ ] 确认 `https://你的域名/rss.xml`、`/sitemap-index.xml`、`/robots.txt`、`/404.html` 可正常访问。
- [ ] 把 `https://你的域名/sitemap-index.xml` 提交到 Google Search Console / Bing Webmaster Tools（可选）。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动开发服务器（热更新） |
| `npm run build` | 构建生产版本到 `dist/` |
| `npm run preview` | 本地预览 `dist/` |
| `npm run check` | 运行 Astro / TypeScript 类型检查 |
| `npm run astro -- --help` | 查看 Astro CLI 的更多能力 |

## 自定义域名与 HTTPS

在 Cloudflare Pages 项目的 **Custom domains** 中添加域名并按提示配置 DNS 后，Cloudflare 会自动签发并续期 HTTPS 证书。若同时使用自定义域名与 `pages.dev` 域名，建议在 `site.config.mjs` 中填写自定义域名作为 `url`，并在 Cloudflare 中设置 301 跳转到主域名，避免重复收录。

## 设计说明

- **配色**：暖纸色底、墨绿正文、陶土橙与蜂蜜金点缀；暗色模式使用松墨绿底与柔和米白，避免纯黑纯白的刺眼对比。
- **字体**：标题使用思源宋体（Noto Serif SC），正文使用思源黑体（Noto Sans SC），英文与数字点缀使用 Fraunces，代码使用系统等宽字体栈。
- **封面**：9 张封面均为手写 SVG 矢量插画，与站点配色统一，无外部图片依赖、任意分辨率清晰。
- **可访问性**：语义化地标、跳过导航链接、`aria-current`、可见焦点样式、按钮 `aria-pressed` / `aria-expanded`、尊重 `prefers-reduced-motion`、色彩对比度达到 WCAG AA。
- **性能**：图片懒加载（文章详情封面使用 `eager` + `fetchpriority="high"`，首页头条卡片使用 `eager`）、字体按字符集分片、CSS 按页面拆分、单一不到 8 KB 的原生脚本，运行时零第三方请求。

## 许可

模板代码可自由用于个人与商业项目；文章内容与自绘封面仅作为示例，发布前可替换为你自己的内容。
