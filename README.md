# yyn's home

一个记录生活、学习和灵感的个人博客。它以二次元视觉为基调，把文章、日记、音乐、相册和互动内容放在同一个轻量的 Astro 站点里；前台负责浏览体验，后台负责内容维护，部署后由 Cloudflare Pages 自动发布。

## 站点一览

博客的整体视觉采用柔和的浅色/深色主题、玻璃拟态导航、卡片化信息布局和星光/粒子背景。首页的二次元背景可以轮播，页面之间使用平滑过渡；桌面端和手机端都会根据屏幕宽度调整布局。

### 主要功能

- **首页**：个人介绍、头像与头像框、站点运行时间、文章摘要、个人动态、日历和侧栏组件。
- **文章总览**：按文章分类整理成文件夹，进入分类后再按月份和时间线查看文章，支持标签、搜索和文章详情。
- **日记**：独立的日记列表、心情信息、置顶日记和详情页；侧栏日历可以定位有记录的日期。
- **个人动态**：朋友圈式动态流，支持文字、图片、点赞、评论和回复。站长回复可以显示站长头像与身份标识。
- **音乐**：歌单、播放/暂停、切歌、音量、收藏、封面和播放进度控制。播放器会在站内页面切换时保持播放状态。
- **相册**：相册封面和照片集合，打开后可以在照片轮播和照片墙之间切换，支持三张照片并列的聚焦展示、左右切换和大图查看。
- **友链**：小卡片式友链列表，展示头像、名称和简介，点击卡片即可访问对方网站。
- **留言板**：基于 Twikoo 的留言和评论，支持表情、回复和站长身份识别。
- **关于**：带有开场动效和终端式交互的个人介绍页面，可以通过指令逐步查看公开的个人信息、经历和荣誉。
- **桌宠与动效**：Q 版桌宠、星光/粒子背景、浅色和深色主题，以及响应式交互细节。

## 页面导航

| 页面 | 地址 | 用途 |
| --- | --- | --- |
| 首页 | <code>/</code> | 查看最新内容和站点概览 |
| 文章总览 | <code>/archive/</code> | 按分类、月份和时间线浏览文章 |
| 日记 | <code>/diary/</code> | 浏览日记和心情记录 |
| 音乐 | <code>/music/</code> | 播放博客歌单 |
| 相册 | <code>/albums/</code> | 浏览照片集合 |
| 友链 | <code>/friends/</code> | 查看交换友链 |
| 留言板 | <code>/guestbook/</code> | 留言和查看评论 |
| 关于 | <code>/about/</code> | 通过交互页面了解站主 |
| 后台管理 | <code>/admin/</code> | 管理文章、动态和站点资料 |

## 界面展示

下面的图片是当前博客界面的记录，图片仅用于 README 展示，不参与网站构建。

<details open>
<summary>博客前台</summary>

<table>
  <tr>
    <td><img src="docs/screenshots/home.png" alt="博客页面示例 1" width="420"></td>
    <td><img src="docs/screenshots/archive.png" alt="博客页面示例 2" width="420"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/diary.png" alt="博客页面示例 3" width="420"></td>
    <td><img src="docs/screenshots/music.png" alt="博客页面示例 4" width="420"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/albums.png" alt="博客页面示例 5" width="420"></td>
    <td><img src="docs/screenshots/friends.png" alt="博客页面示例 6" width="420"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/guestbook.png" alt="博客页面示例 7" width="420"></td>
    <td><img src="docs/screenshots/about.png" alt="博客页面示例 8" width="420"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/moments.png" alt="博客页面示例 9" width="420"></td>
    <td><img src="docs/screenshots/profile.png" alt="博客页面示例 10" width="420"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/calendar.png" alt="博客页面示例 11" width="420"></td>
    <td></td>
  </tr>
</table>
</details>

<details open>
<summary>后台管理系统</summary>

后台采用左侧模块导航和右侧编辑工作区。文章、动态、相册、首页背景和个人资料分别维护，保存后会通过 GitHub 提交并触发 Cloudflare Pages 部署。

<table>
  <tr>
    <td><img src="docs/screenshots/admin-posts.png" alt="后台文章管理" width="420"></td>
    <td><img src="docs/screenshots/admin-moments.png" alt="后台动态编辑" width="420"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/admin-albums.png" alt="后台相册管理" width="420"></td>
    <td><img src="docs/screenshots/admin-backgrounds.png" alt="后台首页背景管理" width="420"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/admin-profile.png" alt="后台个人资料管理" width="420"></td>
    <td></td>
  </tr>
</table>
</details>

## 后台能管理什么

登录 <code>/admin/</code> 后，可以在不直接编辑文件的情况下维护这些内容：

- 文章：新建、编辑 Markdown、保存草稿、发布、隐藏和删除。
- 动态：编辑文字、日期、图片、草稿状态和发布状态。
- 音乐：上传音频、设置歌曲信息和封面、维护歌单。
- 荣誉墙：增加、修改和删除个人荣誉记录。
- 友链：维护网站名称、主页、头像和简介。
- 相册：创建和删除相册，编辑封面、描述、照片地址和照片日期，并查看预览。
- 留言板：修改标题、说明和 Twikoo 地址，并进入 Twikoo 的评论管理。
- 首页背景：上传、排序、替换和移除首页轮播背景，调整桌面端和移动端焦点位置。
- 站点设置：修改网站名称、浏览器标签图标和全站默认字体。
- 个人资料：修改站主名称、身份、简介、头像、头像框、社交链接、技能和兴趣；头像框可以单独调整缩放、水平位置和垂直位置。

后台保存的是仓库内容。保存成功后会创建 GitHub Commit，Cloudflare Pages 检测到提交后会重新构建，线上页面通常需要等待本次部署完成才会更新。

## 技术栈

- [Astro 5](https://astro.build/)：页面和静态构建
- [Tailwind CSS](https://tailwindcss.com/)：基础样式
- [Svelte](https://svelte.dev/)：交互组件
- Astro Content Collections：文章和日记的数据校验
- [Pagefind](https://pagefind.app/)：静态全文搜索
- Cloudflare Pages + Pages Functions：部署和后台 API
- GitHub Contents API：后台读取和提交仓库内容
- [Twikoo](https://twikoo.js.org/)：留言板评论服务
- 腾讯云 COS：可选的图片和音频对象存储
- Swup：站内页面切换和过渡效果

## 数据和文件存储

项目采用“文件即内容”的方式维护站点数据：

- <code>src/content/posts/</code>：文章 Markdown
- <code>src/content/diary/</code>：日记 Markdown
- <code>src/data/</code>：音乐、荣誉、友链、相册、个人资料和首页背景配置
- <code>src/data/site.json</code>：网站名称和浏览器图标配置
- <code>public/audio/</code>：未迁移到对象存储时的本地音频
- <code>public/images/</code>：未迁移到对象存储时的本地图片
- <code>functions/api/admin/</code>：Cloudflare Pages 后台接口

配置腾讯云 COS 后，后台上传的图片和音乐会直接写入 COS，并把公开链接保存到项目数据中；没有配置 COS 时，接口会按当前配置回退到 GitHub 仓库存储。COS 密钥只应保存在 Cloudflare 的加密环境变量中。

评论数据存放在 Twikoo 服务，动态点赞和站长身份认证使用 Cloudflare D1（需要按 <code>docs/moments-schema.sql</code> 创建数据库并绑定 <code>MOMENTS_DB</code>）。

## 本地运行

环境要求：Node.js 20+、pnpm 9+ 和 Git。

~~~powershell
corepack pnpm install
corepack pnpm dev
~~~

浏览器打开终端显示的地址，通常是 <code>http://localhost:4321/</code>。

常用命令：

| 命令 | 作用 |
| --- | --- |
| <code>corepack pnpm install</code> | 安装依赖 |
| <code>corepack pnpm dev</code> | 启动本地开发服务器 |
| <code>corepack pnpm check</code> | 检查 Astro、TypeScript 和内容数据 |
| <code>corepack pnpm build</code> | 生成生产构建和 Pagefind 搜索索引 |
| <code>corepack pnpm preview</code> | 预览 <code>dist/</code> 构建结果 |
| <code>corepack pnpm format</code> | 使用 Biome 格式化代码 |
| <code>corepack pnpm new-post slug "文章标题"</code> | 创建文章模板 |

注意：普通 <code>astro dev</code> 只渲染后台页面，不会自动模拟 Cloudflare Pages Functions。要测试后台登录、GitHub 写入和上传，请使用 Cloudflare Pages Preview，或按 <code>docs/admin-deployment.md</code> 配置 Wrangler 本地环境。

## Cloudflare Pages 部署

1. 将 GitHub 仓库连接到 Cloudflare Pages。
2. 构建命令填写 <code>corepack pnpm build</code>。
3. 输出目录填写 <code>dist</code>。
4. 在 Production（需要预览时也配置 Preview）环境中添加变量：

| 变量 | 用途 |
| --- | --- |
| <code>GITHUB_TOKEN</code> | 只授予当前仓库 Contents Read and write 的 Fine-grained Token |
| <code>GITHUB_OWNER</code> | GitHub 用户名或组织名 |
| <code>GITHUB_REPO</code> | 仓库名 |
| <code>GITHUB_BRANCH</code> | 分支名，通常为 <code>main</code> |
| <code>ADMIN_PASSWORD</code> | 后台登录密码 |
| <code>ADMIN_SESSION_SECRET</code> | 会话签名密钥，必须与后台密码不同 |
| <code>ADMIN_EMAIL</code> | 站长回复动态评论时使用的邮箱 |
| <code>COS_SECRET_ID</code> | 腾讯云 COS SecretId，可选 |
| <code>COS_SECRET_KEY</code> | 腾讯云 COS SecretKey，可选 |
| <code>COS_BUCKET</code> | COS 存储桶名称，可选 |
| <code>COS_REGION</code> | COS 地域，可选 |
| <code>COS_DOMAIN</code> | 自定义访问域名，可选 |
| <code>COS_PREFIX</code> | COS 对象前缀，可选 |

部署完成后访问 <code>/admin/</code>。不要把 Token、后台密码、会话密钥或 COS 密钥写进仓库、<code>src/</code>、<code>public/</code> 或公开文档。

## 内容编辑方式

### 文章

文章放在 <code>src/content/posts/</code>，可以用命令创建模板：

~~~powershell
corepack pnpm new-post my-first-post "我的第一篇文章"
~~~

文章的基本 frontmatter：

~~~yaml
---
title: 我的第一篇文章
published: 2026-01-01
description: 文章摘要
image: ./cover.jpg
tags: [学习]
category: 算法
draft: false
hidden: false
---
~~~

也可以直接在后台文章模块中编辑，保存后等待 Cloudflare Pages 完成部署。

### 日记

日记放在 <code>src/content/diary/</code>，主要字段包括 <code>title</code>、<code>date</code>、<code>mood</code>、<code>excerpt</code>、<code>cover</code>、<code>tags</code>、<code>pinned</code>、<code>draft</code> 和 <code>hidden</code>。日期格式使用 <code>YYYY-MM-DD</code>。

### 音乐、相册和首页背景

推荐通过后台上传和编辑。若手动维护数据，请先运行 <code>corepack pnpm check</code> 和 <code>corepack pnpm build</code>，确认路径、日期和公开链接有效后再提交。

## 安全与发布检查

- 不提交 <code>GITHUB_TOKEN</code>、<code>ADMIN_PASSWORD</code>、<code>ADMIN_SESSION_SECRET</code> 或 COS 密钥。
- GitHub Token 只授予当前仓库的 Contents 权限。
- 公开上传的图片和音乐应拥有版权或明确的使用许可。
- 后台每次保存都会创建 GitHub Commit，不要短时间重复点击保存。
- 发布前运行 <code>corepack pnpm check</code> 和 <code>corepack pnpm build</code>。
- 推送后在 Cloudflare Pages 的 Deployments 中确认构建和 Functions 都成功。

更多维护细节请查看 [docs/USAGE.zh-CN.md](docs/USAGE.zh-CN.md)、[docs/admin-deployment.md](docs/admin-deployment.md) 和 [docs/COS_IMAGES_MIGRATION.zh-CN.md](docs/COS_IMAGES_MIGRATION.zh-CN.md)。

## 许可证

本项目基于 [Fuwari](https://github.com/saicaca/fuwari)，遵循仓库中的 MIT License。请保留原项目的版权和许可证声明。




# 个人博客模板

基于 Astro、Svelte、Tailwind CSS 和 Fuwari 的个人博客框架。保留首页大头像、动态背景、文章、心情日历与日记、音乐播放器、友链、荣誉墙、小游戏、深浅主题、搜索和可选后台。

此版本使用示例身份和内容，不附带个人音频、私人头像、真实联系方式或已连接的留言服务。

**第一次使用：请从 [从零部署完整指南](docs/DEPLOYMENT.zh-CN.md) 开始。** 按顺序完成创建自己的 GitHub 仓库、本地预览、Cloudflare Pages 上线、后台管理，以及音乐、日记、友链、荣誉墙和留言服务配置；附常见错误排查与上线验收清单。

同一份完整教程已作为公开文章放入 [src/content/posts/blog-deployment-guide.md](src/content/posts/blog-deployment-guide.md)，部署后可在首页、文章总览或 `/posts/blog-deployment-guide/` 阅读。后续修改教程时，请同步更新文档版和文章版。

## 本地预览

建议使用 Node.js 22，以及 pnpm 9.14.4。先将自己的仓库 clone 到本地，下面以 `D:\Projects\my-blog` 为例：

```powershell
cd D:\Projects\my-blog
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

打开终端显示的地址，通常是 `http://localhost:4321/`。停止服务按 Ctrl+C。

```powershell
corepack pnpm build
corepack pnpm preview
```

构建命令会生成静态页面和 Pagefind 搜索索引。开发模式不生成完整搜索索引，搜索请用 build + preview 验证。

## 修改入口

| 内容 | 文件 |
| --- | --- |
| 标题、头像、昵称、简介、导航、主题色、社交链接 | `src/config.ts` |
| 网站正式地址（影响 sitemap、RSS、规范链接） | `astro.config.mjs` 的 site |
| 关于页面的城市、专业、兴趣和介绍 | `src/pages/about.astro` |
| 首页兴趣标签 | `src/components/HomeHero.astro` |
| 文章、日记 | `src/content/posts/`、`src/content/diary/` |
| 荣誉墙、友链、歌单、留言板配置 | `src/data/` |
| 随机语录 | `src/data/quotes.ts` |
| 示例头像和背景 | `public/images/avatar.svg`、`public/images/banner.svg` |

[完整部署指南](docs/DEPLOYMENT.zh-CN.md) · [写作与使用文档](docs/USAGE.zh-CN.md) · [文章与日记格式](docs/CONTENT_GUIDE.md) · [后台配置](docs/admin-deployment.md) · [模板清理说明](docs/TEMPLATE_REVIEW.md)

## 部署到 Cloudflare Pages

将这个目录上传到你自己的新 GitHub 仓库，连接 Cloudflare Pages：

- 项目类型：Pages，连接 Git 仓库。
- 构建命令：`pnpm build`。
- 输出目录：`dist`。
- 项目根目录：仓库根目录。
- 构建环境变量：`NODE_VERSION=22`、`PNPM_VERSION=9.14.4`。

前台可以直接部署；后台需要同仓库中的 `functions/` 和你自己的服务端环境变量。单独上传 `dist` 只能得到静态页面，不会部署后台接口。保存后台内容后会提交到你的 GitHub，再触发站点重新构建。

## 可选服务

- 留言板：模板默认关闭，填写自己的 Twikoo 服务地址后启用。
- 音乐：模板为空歌单，放入自己的音频并填写数据文件后启用。
- 后台：`/admin/`，默认没有密码、Token 和仓库配置，不提供公共演示账户。
- 统计：保留原有计数组件，显示效果取决于网络和计数服务；本地回退数字仅代表当前浏览器。



## 来源与许可

框架基于 [Fuwari](https://github.com/saicaca/fuwari) 修改，保留其 [MIT License](LICENSE) 与版权声明。原主题的多语言说明保留作上游参考，本模板的部署与使用以当前 README 和中文使用文档为准。模板附带的 SVG 示例图片由简单矢量图形组成，可以随模板使用；文章页显示的 CC 协议是内容展示配置，与源码 MIT 许可分开设置。
