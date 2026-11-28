# oaken

马业坤（oaken）的个人网站，参考 [idoubi.ai](https://idoubi.ai/zh) 的信息架构与视觉风格复刻：首页、博客、作品、关于，支持中英文切换与深色 / 浅色主题。

> 页面内容优先实时读取 mayekun.com 的后端公开接口，5 分钟缓存；接口不可用时自动回退到本地内容。ICP 备案号：桂ICP备2024029466号-3。

## 技术栈

- [Next.js 16](https://nextjs.org/)（App Router，`/zh`、`/en` 双语，ISR 5 分钟）
- [React 19](https://react.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- Markdown 文章（`react-markdown` + `remark-gfm` + `rehype-raw` + `rehype-sanitize`）
- 数据来源：mayekun.com 的 `bProfile` / `bArticle` / `bWork` / `bCategory` 公开接口

## 本地运行

```powershell
npm install
npm run dev
```

打开 http://localhost:3000 ，会自动跳转到 `/zh` 或 `/en`。

生产构建：

```powershell
npm run build
npm start
```

## 数据来源与更新

- **统计数字**：首页的「精华帖子 / 博客文章 / 项目」由后端数据实时计算 —— 推荐文章数、文章总数、作品总数。
- **文章列表与详情**：读取 `bArticle/queryPage`。列表接口已经返回完整正文，因此文章详情也直接使用列表数据（后端详情接口目前不可用）。
- **作品**：读取 `bWork/queryPage`，标题、描述、链接与顺序都以后台为准；封面优先使用后端 `cover`，缺失时使用渐变首字母封面。
- **个人信息**：关于页的职位、所在地与 GitHub / Gitee / 网站链接读取 `bProfile/detail/1`。
- **缓存**：以上请求通过 `unstable_cache` 缓存，页面 `revalidate = 300`，后台更新后最多 5 分钟生效。
- **列表过滤**：博客列表会隐藏标题含「测试」或正文少于 50 字的草稿，避免测试内容出现在首页；统计数字仍按后端全量计算。
- **接口失败**：所有请求都有超时与失败兜底，会自动回退到 `src/data` 与 `content/posts` 中的本地内容，构建不会因为后端不可用而中断。
- **图片**：后端返回的 `api.mayekun.com` 地址会自动重写为 `https://www.mayekun.com/admin/upload/...`；私有存储地址或不可访问的头像会回退到 `my.jpg`。

可用环境变量覆盖接口地址：

```powershell
$env:MAYEKUN_API_BASE="https://www.mayekun.com/admin"
$env:MAYEKUN_ASSET_BASE="https://www.mayekun.com"
```

## 目录结构

```
content/posts/zh/      中文文章（本地兜底，也是部分文章的清理版本）
content/posts/en/      英文文章翻译
public/                头像、文章封面、favicon 等静态资源
src/app/
  layout.tsx           根布局（字体、主题脚本）
  page.tsx             根据语言偏好重定向到 /zh 或 /en
  [locale]/
    layout.tsx         双语布局与 SEO
    page.tsx           首页（Hero / 作品 / 近期文章）
    blog/              博客列表与文章详情
    products/          作品列表（分类筛选）
    about/             关于我
    privacy/ terms/    隐私政策与服务条款
src/components/        导航、页脚、卡片、Markdown 渲染、目录、语言切换等
src/data/
  site.ts              站点名称、社交链接、邮箱、导航
  products.ts          双语作品与英文描述映射
  posts.ts             双语文章元信息与后端 ID 映射
src/i18n/
  index.ts             语言配置
  dictionaries/zh.ts   中文全站文案
  dictionaries/en.ts   英文全站文案
  path.ts              带语言前缀的链接工具
src/lib/
  mayekun.ts           后端接口请求、缓存、图片地址与正文清洗
  content.ts           后端数据与本地中英文内容的合并逻辑
```

## 中英文

- 路由前缀：`/zh` 与 `/en`，右上角语言按钮可切换，选择会写入 Cookie。
- 访问 `/` 时会根据 Cookie 自动跳转到之前选择的语言。
- 界面文案在 `src/i18n/dictionaries/` 中维护。
- 中文文章直接来自后端；英文文章使用 `content/posts/en/` 的本地翻译，并通过 `src/data/posts.ts` 的 `backendId` 与后端文章对应。
- 新发布的中文文章会自动出现在中文站点；如果还没有英文翻译，英文列表不会显示它，直接访问英文链接时会显示中文原文并提示暂无英文版本。

## 新增一篇文章

1. 在 mayekun.com 后台发布文章，最多 5 分钟后中文站点自动同步；
2. 如需英文版本，在 `content/posts/en/` 新建同名 Markdown；
3. 在 `src/data/posts.ts` 增加一条带 `backendId` 的元信息：

```ts
{
  slug: "my-new-post",
  backendId: 14,
  title: { zh: "文章标题", en: "Post title" },
  excerpt: { zh: "一句话摘要", en: "A one-line summary." },
  date: "2026-12-01",
  cover: "/covers/cover-1.svg",
  tags: { zh: ["标签"], en: ["Tag"] },
}
```

## 修改站点信息

1. **基础信息**：编辑 `src/data/site.ts`，替换邮箱、社交链接与 `url`。
2. **作品英文描述**：编辑 `src/data/products.ts` 中按标题匹配的本地数据；中文描述与作品列表以后端为准。
3. **图片**：替换 `public/favicon.svg` 与兜底封面。头像优先使用后端返回地址，不可用时回退到 `https://www.mayekun.com/my.jpg`；浏览器标签图标由 `src/app/icon.tsx` 从头像自动裁成 64×64 PNG。
4. **ICP 备案号**：在 `src/i18n/dictionaries/zh.ts` 与 `en.ts` 的 `footer.icp` 中修改。

## 部署

这个站点用了 ISR、动态文章路由和 `/icon` 生成，需要 **Node.js 运行时**，不能只上传静态文件。

### 方式 A：Vercel

把项目推到 GitHub，在 Vercel 导入仓库，框架会自动识别为 Next.js，直接部署即可。部署环境需要能访问 `https://www.mayekun.com/admin/api/web/...`。

### 方式 B：自己的服务器（Node + PM2 + Nginx）

要求：Node.js 20+（推荐 22 LTS）、Nginx、能访问 mayekun.com 后端，项目目录可写 `.next/cache`。

1. 上传代码到服务器，安装依赖并构建：

```bash
cd /var/www/oaken
npm ci
npm run build
```

2. 配置环境变量（可选，默认已是 mayekun.com）：

```bash
cp .env.example .env.production
# 编辑 .env.production，按需修改 MAYEKUN_API_BASE / MAYEKUN_ASSET_BASE
```

3. 启动服务：

```bash
npm start -- -p 3000
```

或者用 PM2 常驻：

```bash
npm i -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

`ecosystem.config.cjs` 使用单实例 fork 模式，因为 ISR 缓存写在本地 `.next/cache`。

4. 配置 Nginx 反向代理：

```bash
cp deploy/nginx.conf.example /etc/nginx/conf.d/oaken.conf
# 替换 server_name 为你的域名
nginx -t
systemctl reload nginx
```

示例配置见 `deploy/nginx.conf.example`，HTTPS 可用 `certbot --nginx -d 你的域名` 自动配置。

5. 后续更新：

```bash
cd /var/www/oaken
git pull
npm ci
npm run build
pm2 restart oaken
```

### 如果这个域名要直接替换 mayekun.com

- Nginx 必须保留原来的 `/admin/` 与 `/upload/` 反向代理，否则后端接口和文章/作品图片会失效。
- 原来的 `/my.jpg` 需要继续可访问，或者复制到 `public/my.jpg` 并修改 `src/data/site.ts` 与 `src/app/icon.tsx` 中的头像地址。
- 修改 `src/data/site.ts` 里的 `url` 为新域名（影响 sitemap 和分享卡片）。
- `MAYEKUN_ASSET_BASE` 保持 `https://www.mayekun.com`，浏览器仍从原站读取上传图片。

构建时会请求后端；如果服务器暂时访问不到 mayekun.com，会使用本地兜底内容，但实时数据不会更新。

## 字体

页面通过 Google Fonts 加载 Inter、Source Serif 4、Noto Serif SC 与 JetBrains Mono。如果访问较慢，可以删除 `src/app/layout.tsx` 中的字体 `<link>`，使用系统字体回退。
