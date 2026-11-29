# oaken

马业坤（oaken）的个人网站，参考 [idoubi.ai](https://idoubi.ai/zh) 的信息架构与视觉风格复刻：首页、博客、作品、关于，支持中英文切换与深色 / 浅色主题。

> 文章、作品、分类与个人信息由项目内置的 SQLite 后台管理（`/admin`），页面 5 分钟 ISR 缓存；数据可从原 mayekun.com SmartAdmin 后台一键迁移。Vercel 部署时会自动回退到原 mayekun.com 接口（见下文）。ICP 备案号：桂ICP备2024029466号-3。

## 技术栈

- [Next.js 16](https://nextjs.org/)（App Router，`/zh`、`/en` 双语，ISR 5 分钟）
- [React 19](https://react.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [SQLite](https://www.sqlite.org/)（`better-sqlite3`）+ 内置管理后台
- Markdown 文章（`react-markdown` + `remark-gfm` + `rehype-raw` + `rehype-sanitize`）
- 数据来源：本地 `data/oaken.db`，可由原 mayekun.com 的 `bProfile` / `bArticle` / `bWork` / `bCategory` 接口迁移

## 本地运行

```powershell
npm install
npm run db:import   # 可选：从原 SmartAdmin 后台迁移数据
npm run dev
```

打开 http://localhost:3000 ，会自动跳转到 `/zh` 或 `/en`。后台位于 http://localhost:3000/admin ，初始密码见 `data/.admin-password`。

生产构建：

```powershell
npm run build
npm start
```

## 数据来源与更新

- **内容来源**：`CONTENT_SOURCE=db` 使用本地 SQLite（默认）；`CONTENT_SOURCE=api` 使用原 mayekun.com SmartAdmin 接口。在 Vercel 上会自动使用 `api`，因为 serverless 运行时无法持久化 SQLite 文件。
- **存储**：SQLite，默认 `data/oaken.db`（`DATABASE_PATH` 可覆盖）；上传图片在 `data/uploads`（`UPLOAD_DIR` 可覆盖）。这两个目录需要持久化，备份时直接复制 `data/`。
- **后台**：访问 `/admin` 登录。首次启动会自动创建管理员（默认用户名 `admin`），随机密码写入 `data/.admin-password`，也可用 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 在首次启动前指定。登录后可在「个人信息」页修改密码。
- **内容管理**：文章（Markdown 正文）、作品、分类、个人信息都可以在后台增删改；保存后会触发重新验证，网站最多 5 分钟内生效。
- **统计数字**：首页的「精华帖子 / 博客文章 / 项目」由数据库实时计算——推荐文章数、文章总数、作品总数。
- **文章列表**：按 `create_time` 倒序。中文文章来自本地数据库；英文文章使用 `content/posts/en/` 的本地翻译，通过 `src/data/posts.ts` 的 `backendId` 与数据库文章对应。
- **列表过滤**：博客列表会隐藏标题含「测试」或正文少于 50 字的文章；统计数字仍按全量计算。
- **公开接口**：`/api/site/profile`、`/api/site/articles`、`/api/site/works`、`/api/site/categories` 返回 JSON，供外部消费。
- **迁移**：`npm run db:import` 从原 SmartAdmin 接口拉取数据，并把封面、头像与正文图片下载到 `data/uploads`。默认只补缺失记录，加 `--force` 覆盖已有记录。
- **图片**：后台新建内容时可直接上传图片；数据库里以 `/uploads/...` 保存。旧数据里 `api.mayekun.com` 的地址会自动重写为 `MAYEKUN_ASSET_BASE`，私有存储地址会回退到 `my.jpg`。

可用环境变量覆盖：

```powershell
$env:CONTENT_SOURCE="db"                 # db 本地库 / api 原接口
$env:MAYEKUN_API_BASE="https://www.mayekun.com/admin"
$env:ADMIN_USERNAME="admin"              # 首次启动创建的管理员
$env:ADMIN_PASSWORD="your-password"      # 不设置则自动生成
$env:DATABASE_PATH="./data/oaken.db"
$env:UPLOAD_DIR="./data/uploads"
$env:MAYEKUN_ASSET_BASE="https://www.mayekun.com"
```

## 目录结构

```
data/                  SQLite 数据库、上传图片、初始管理员密码（已 gitignore）
scripts/               import-smartadmin.ts 一次性迁移脚本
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
  admin/               内置后台（登录、文章、作品、分类、个人信息）
  api/site/            公开 JSON 接口
  uploads/             上传图片访问路由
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
  mayekun.ts           内容读取、缓存、图片地址与正文清洗
  content.ts           数据库数据与本地中英文内容的合并逻辑
  auth.ts              后台会话与登录校验
  uploads.ts           图片上传与存储
  password.ts          密码哈希与校验
  db/                  SQLite 连接、表结构与内容增删改查
```

## 中英文

- 路由前缀：`/zh` 与 `/en`，右上角语言按钮可切换，选择会写入 Cookie。
- 访问 `/` 时会根据 Cookie 自动跳转到之前选择的语言。
- 界面文案在 `src/i18n/dictionaries/` 中维护。
- 中文文章直接来自本地数据库；英文文章使用 `content/posts/en/` 的本地翻译，并通过 `src/data/posts.ts` 的 `backendId` 与数据库文章对应。
- 新发布的中文文章会自动出现在中文站点；如果还没有英文翻译，英文列表不会显示它，直接访问英文链接时会显示中文原文并提示暂无英文版本。

## 新增一篇文章

1. 登录 `/admin`，进入「文章」→「新建文章」，填写标题与 Markdown 正文，按需上传封面后保存；
2. 如需英文版本，在 `content/posts/en/` 新建同名 Markdown；
3. 在 `src/data/posts.ts` 增加一条带 `backendId` 的元信息（`backendId` 即后台文章列表里的 ID）：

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

### 方式 A：Vercel（只读站点）

Vercel 上会自动把 `CONTENT_SOURCE` 视为 `api`，页面读取原 mayekun.com 接口，可以用来看线上站点；但 SQLite 和本地图片上传不可用，`/admin` 后台无法使用。需要后台时请用下面的自建服务器方式。

### 方式 B：自己的服务器（Node + PM2 + Nginx）

要求：Node.js 20+（推荐 22 LTS）、Nginx，项目目录里的 `data/` 与 `.next/cache` 可写。

1. 上传代码到服务器，安装依赖：

```bash
cd /var/www/oaken
npm ci
```

2. （可选）从原 SmartAdmin 后台迁移数据：

```bash
npm run db:import
# 覆盖已有记录：npm run db:import -- --force
```

数据写入 `data/oaken.db`，图片下载到 `data/uploads`。也可以把本地已经迁移好的 `data/` 目录直接上传到服务器。

3. 配置环境变量（生产环境建议设置管理员密码）：

```bash
cp .env.example .env.production
# 编辑 .env.production，至少设置 ADMIN_USERNAME / ADMIN_PASSWORD
# 首次启动若未设置密码，会生成到 data/.admin-password
```

4. 构建并启动：

```bash
npm run build
npm start -- -p 3000
```

或者用 PM2 常驻：

```bash
npm i -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

`ecosystem.config.cjs` 使用单实例 fork 模式，因为 ISR 缓存和 SQLite 都在本地。

5. 配置 Nginx 反向代理：

```bash
cp deploy/nginx.conf.example /etc/nginx/conf.d/oaken.conf
# 替换 server_name 为你的域名
nginx -t
systemctl reload nginx
```

示例配置见 `deploy/nginx.conf.example`，HTTPS 可用 `certbot --nginx -d 你的域名` 自动配置。

6. 后续更新：

```bash
cd /var/www/oaken
git pull
npm ci
npm run build
pm2 restart oaken
```

`data/` 不在 git 里，更新不会覆盖数据库和上传文件；建议定期备份 `data/` 目录。

### 如果这个域名要直接替换 mayekun.com

- Nginx 需要保留原来的 `/upload/` 反向代理，否则数据库里仍指向旧站的图片会失效；`/admin` 现在是本站的 Next.js 后台，不要再反代给旧后端。
- 原来的 `/my.jpg` 需要继续可访问，或者复制到 `public/my.jpg` 并修改 `src/data/site.ts` 与 `src/app/icon.tsx` 中的头像地址。
- 修改 `src/data/site.ts` 里的 `url` 为新域名（影响 sitemap 和分享卡片）。
- `MAYEKUN_ASSET_BASE` 保持 `https://www.mayekun.com`，浏览器仍从原站读取尚未迁移的上传图片。

构建和运行时会读取本地数据库；如果 `data/` 为空，会使用 `src/data` 与 `content/posts` 里的本地兜底内容。

## 字体

页面通过 Google Fonts 加载 Inter、Source Serif 4、Noto Serif SC 与 JetBrains Mono。如果访问较慢，可以删除 `src/app/layout.tsx` 中的字体 `<link>`，使用系统字体回退。
