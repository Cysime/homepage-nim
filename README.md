# Cysime / Yukiakari 个人主页

基于 **Next.js 15 + React 19 + Tailwind CSS v4** 构建的 **Material 3 Expressive (MD3E)** 个人主页，同时兼容 **Cloudflare Pages / Workers 边缘 SSR** 与 **腾讯云 SCF Web 函数 + COS 挂载静态文件** 混合部署。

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

## 部署方式

### 1. Cloudflare Pages / Workers（边缘 SSR）

```bash
npm install
npm run pages:build
```

内置同源 Edge 路由：`/api/music`、`/api/gallery`、`/api/rss`。

### 2. 腾讯云 SCF Web 函数（Node.js 24）+ COS 静态文件挂载（推荐，替代 SWS）

使用 [`scf/scf_bootstrap`](./scf/scf_bootstrap) + [`scf/server.mjs`](./scf/server.mjs) 两个零依赖文件即可在**单个 Web 函数**内同时托管 COS 静态文件与同源 `/api/*` 动态接口（无需 SWS、无需 `node_modules`、无需配置 CORS 或 `NEXT_PUBLIC_SCF_API_URL`）：

1. **创建 SCF Web 函数**：
   - 函数类型：**Web 函数**
   - 运行环境：**Nodejs 24.11**（亦兼容 Nodejs 22 / 20 / 18）
   - 上传代码：仅上传 `scf/scf_bootstrap`（权限 `755`）与 `scf/server.mjs` 两个文件即可（函数代码不到 15 KB）。
   - 监听端口：默认 `9000`（`0.0.0.0:9000`）。
2. **挂载 COS 静态目录**：
   - 在 SCF 控制台「扩展存储」挂载你的 COS 存储桶（例如挂载到本地路径 `/mnt/cos`）。
   - 在 SCF 环境变量设置 `STATIC_DIR=/mnt/cos`（如果是 `/mnt/cos` 可不填，默认已自动探测）。
3. **持续更新静态文件（GitHub Actions -> COS）**：
   ```bash
   npm run build:static
   # 将生成的 ./out 目录同步上传至 COS 对应路径即可，无需重新部署 SCF 云函数
   ```
4. **验证**：访问 `https://<你的函数域名>/healthz`，确认返回 `{"ok": true, "staticReady": true}`；访问 `/api/music`、`/api/gallery`、`/api/rss` 即可获取实时动态数据。

> 仓库亦保留了事件函数版 [`scf/index.mjs`](./scf/index.mjs)（通过 `NEXT_PUBLIC_SCF_API_URL` 跨域调用），按需选用即可。
