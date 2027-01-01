# 雪之家 · Yukiakari's Igloo

基于 **Next.js 15 + React 19 + Tailwind CSS v4** 构建的 **Material 3 Expressive (MD3E)** 个人主页，同时兼容 **Cloudflare Pages / Workers** 与 **Tencent EdgeOne Makers** 全栈边缘部署。

## 视觉与交互特性

- **晴空冰蓝（Clear Sky Azure）MD3E 配色**：以头像主色衍生的晴空冰蓝浅/深色阶，默认跟随设备深浅色，点击右上角时钟旁的太阳/月亮图标即可触发 View Transitions 圆形扩散切换。
- **首屏一体 Bento 构图**：左侧承载个人简介与轻量化内联联系/社交链接，右侧上下叠排「摄影集」（自动解析相册 RSS 缩略图并双缓冲静默交叉淡入）与「画稿册」两张精炼卡片。
- **极简底部悬浮导航栏 & 底部滚动模糊**：仅保留「概览 / 博客」两项，配合原生 CSS Anchor Positioning 滑块指示器与滚动驱动柔光遮罩。

## 日常手工修改指南

所有可手工修改的文本与配置已集中整理到 [`app/data.ts`](./app/data.ts)，带完整中文注释：

- **页眉域名、页脚备案号与 SEO**：修改 `SITE_CONFIG`（支持双域名访问自动亮蓝）
- **个人资料与自我介绍**：修改 `PROFILE`
- **联系邮箱与社交链接**：修改 `EMAIL`、`SOCIAL_LINKS`
- **摄影集 / 画稿册卡片与 RSS**：修改 `GALLERY_RSS_URL`、`PROJECTS`
- **博客文章区块与 RSS**：修改 `WRITING_SECTION`、`RSS_URL`

如需修改页眉/页脚结构或新增自定义链接，可查看 [`app/home-client.tsx`](./app/home-client.tsx) 中标注了 `页眉区域` 与 `页脚区域` 的注释区块。

## 本地开发与部署

```bash
# 安装依赖
npm install

# 本地开发
npm run dev
```

### 1. Cloudflare Pages / Workers

- **构建命令**：`npm run pages:build`
- **输出目录**：`.vercel/output/static`
- 内置同源 Edge 路由：`/api/gallery`、`/api/rss`。

### 2. EdgeOne Makers（原 EdgeOne Pages）

- **框架预设**：Next.js（支持 Next.js 15 App Router + Route Handlers）
- **构建命令**：`npm run build`
- **输出目录**：`.next`
- 同样原生支持同源 `/api/gallery`、`/api/rss` 路由，无需额外配置。
