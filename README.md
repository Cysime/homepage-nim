# Cysime / Yukiakari 个人主页

基于 **Next.js 15 + React 19 + Tailwind CSS v4** 构建的 **Material 3 Expressive (MD3E)** 个人主页，同时兼容 **Cloudflare Pages / Workers** 与 **Tencent EdgeOne Makers** 全栈边缘部署。

## 视觉与交互特性

- **Yukiakari 蓝色系动态取色**：以头像主色衍生三套蓝调主题种子（矢车菊蓝 / 晴空冰蓝 / 暮色靛蓝），默认跟随设备深浅色，支持 View Transitions 圆形扩散切换与冷灰蓝深色表面层级。
- **Apple Music 最近在听小组件**：800×800 高清封面全出血交叉淡入、底部光学暗角 + 渐进磨砂可读性遮罩、5 秒进度条圆点同步轮换、超长歌名/专辑名自动左右平移，以及原生锚定歌单弹出层。
- **摄影集 RSS 随机轮换**：自动解析 `gallery.yukiakari.net/feed.xml`（Afilmory RSS）中的 AVIF 缩略图，双缓冲静默交叉淡入，离线或不支持时自动兜底本地封面。
- **MD3E 底部悬浮工具栏 & 底部滚动模糊**：原生 CSS Anchor Positioning 滑块指示器、滚动驱动的卡片渐入模糊与底部柔光遮罩。

## 日常手工修改指南

所有可手工修改的文本与配置已集中整理到 [`app/data.ts`](./app/data.ts)，带完整中文注释：

- **页眉域名、页脚文案与 SEO**：修改 `SITE_CONFIG`（支持双域名访问自动亮蓝）
- **个人资料与自我介绍**：修改 `PROFILE`
- **社交平台与邮箱**：修改 `SOCIAL_SECTION`、`EMAIL`、`SOCIAL_LINKS`
- **摄影集 / 画稿册卡片与 RSS**：修改 `GALLERY_RSS_URL`、`PROJECTS`
- **近期文章区块与 RSS**：修改 `WRITING_SECTION`、`RSS_URL`
- **Apple Music 歌单**：修改 `LISTENING_PLAYLIST`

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
- 内置同源 Edge 路由：`/api/music`、`/api/gallery`、`/api/rss`。

### 2. EdgeOne Makers（原 EdgeOne Pages）

- **框架预设**：Next.js（支持 Next.js 15 App Router + Route Handlers）
- **构建命令**：`npm run build`
- **输出目录**：`.next`
- 同样原生支持同源 `/api/music`、`/api/gallery`、`/api/rss` 路由，无需额外配置。
