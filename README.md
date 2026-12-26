# Cysime / Yukiakari 个人主页

基于 **Next.js 15 + React 19 + Tailwind CSS v4** 构建的 **Material 3 Expressive (MD3E)** 个人主页，同时兼容 **Cloudflare Pages / Workers 边缘 SSR** 与 **腾讯云纯静态导出 / SCF** 混合部署。

## 视觉与交互特性

- **Yukiakari 蓝色系动态取色**：以头像主色衍生三套蓝调主题种子（钴蓝 / 晴蓝 / 靛蓝），支持深浅色双向平滑切换（View Transitions 圆形扩散动画）与冷灰蓝深色表面层级。
- **Apple Music 最近在听小组件**：800×800 高清封面全出血交叉淡入、底部光学暗角 + 渐进磨砂可读性遮罩、5 秒进度条圆点同步轮换、超长歌名/专辑名自动左右平移，以及原生锚定歌单弹出层。
- **ChronoFrame 摄影集随机轮换**：自动读取 `gallery.yukiakari.net/api/photos/visible` 公开照片缩略图（自动过滤私密/加密相册），双缓冲静默交叉淡入。
- **MD3E 底部悬浮工具栏 & 底部滚动模糊**：原生 CSS Anchor Positioning 滑块指示器、滚动驱动的卡片渐入模糊与底部柔光遮罩。

## 日常手工修改指南

所有可手工修改的文本与配置已集中整理到 [`app/data.ts`](./app/data.ts)，带完整中文注释：

- **页眉域名、页脚文案与 SEO**：修改 `SITE_CONFIG`（支持双域名访问自动亮蓝）
- **个人资料与自我介绍**：修改 `PROFILE`
- **社交平台与邮箱**：修改 `SOCIAL_SECTION`、`EMAIL`、`SOCIAL_LINKS`
- **摄影集 / 画稿册卡片**：修改 `PROJECTS`
- **近期文章区块与 RSS**：修改 `WRITING_SECTION`、`RSS_URL`
- **Apple Music 歌单**：修改 `LISTENING_PLAYLIST`

如需修改页眉/页脚结构或新增自定义链接，可查看 [`app/home-client.tsx`](./app/home-client.tsx) 中标注了 `页眉区域` 与 `页脚区域` 的注释区块。

## 本地开发与构建

```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# Cloudflare Pages / Workers 完整构建（含 /api/music、/api/gallery、/api/rss 边缘接口）
npm run pages:build

# 腾讯云 COS / EdgeOne / SCF 纯静态导出（产物输出至 ./out，自动预烘焙歌单、相册与 RSS）
npm run build:static
```

> 如需在纯静态站点上继续实时同步动态数据，可将 [`scf/index.mjs`](./scf/index.mjs) 部署至腾讯云函数 SCF（零依赖），并在静态构建时设置 `NEXT_PUBLIC_SCF_API_URL`。
