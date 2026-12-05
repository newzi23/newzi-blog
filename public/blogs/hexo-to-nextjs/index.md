---
title: 从 Hexo 迁移到 Next.js：这个博客现在怎么写、怎么发布
aliases:
  - 博客迁移记录
  - Next.js 博客写作流程
date: 2026-12-05
updated: 2026-12-05
environment: Next.js 16 + React + TypeScript，Vercel 部署，Obsidian 编辑 Markdown。
tags:
  - Next.js
  - Obsidian
  - 博客
category: 建站
summary: 记录本站从 Hexo 迁移后的实际结构：保留卡片界面，文章在构建时生成 HTML，用 Obsidian 写 Markdown，推送 GitHub 后自动发布。
hidden: false
---

## 从哪里来

本站最初使用 Hexo、Butterfly 和 GitHub Pages，[开张时的记录](/blog/hello-blog)仍然保留，作为旧方案的存档。现在的博客使用 Next.js，界面与代码基于 [YYsuni 的开源博客项目](https://github.com/YYsuni/2025-blog-public)定制，搬运来源为 [IllumiLove/YYsuni-Blog](https://github.com/IllumiLove/YYsuni-Blog)，自己的源码与文章放在 [newzi23/newzi-blog](https://github.com/newzi23/newzi-blog)。

这篇记录当前的目录和发布方式，方便以后维护，也方便想采用相似工作流的人参考。

## 内容还是 Markdown 文件

迁移后没有引入内容数据库。每篇文章一个目录：

```text
public/
  blogs/
    hexo-to-nextjs/
      index.md       # 正文与 frontmatter
      config.json    # 自动生成的元数据
    index.json       # 自动生成的文章索引
```

`index.md` 开头的 YAML frontmatter 是文章标题、日期、标签和摘要的唯一来源。例如：

```yaml
---
title: 一篇新的折腾记录
date: 2026-12-05
updated: 2026-12-05
category: 折腾
tags:
  - Linux
summary: 这篇文章解决了什么问题。
hidden: false
---
```

`updated` 表示内容编辑日期，不自动等于“全部步骤已重新实测”。需要表达验证范围时，应在正文中写出实际测试时间、版本与结果。

## 在 Obsidian 里写

Obsidian 仓库要打开在项目的 **`public/` 目录**。这样附件的绝对路径相对 `public/` 生成，例如 `/blogs/hexo-to-nextjs/example.webp`，发布后可以直接使用。

日常步骤是：

1. 在 `blogs/` 下建立文章目录，创建 `index.md`。
2. 写 frontmatter 和正文，把图片放在同目录。
3. 本地预览，检查链接、代码块和手机排版。
4. 提交并推送到 GitHub。

元数据不需要手工维护多份：`scripts/blog-sync.mjs` 会在开发和构建前同步生成单篇配置、总索引、分类与 Obsidian 文章目录。直接修改生成的 JSON，下次同步时可能被覆盖。

## 推送之后发生什么

```text
Obsidian / 文本编辑器
        ↓ 保存 Markdown
Git 提交并推送到 GitHub
        ↓ 触发 Vercel 构建
同步 frontmatter → 渲染页面 → 发布
        ↓
https://murin.dpdns.org
```

文章正文、目录和代码高亮在构建时生成 HTML，访问文章时可以直接读取正文。首页文章入口、文章归档和关于介绍也使用构建期内容；筛选、图片放大和复制代码等操作再由浏览器接管。

本地预览与构建：

```bash
pnpm dev
pnpm build
```

当前正式部署使用 Vercel。项目也保留了 Cloudflare 的适配配置，但它不是本站现在的发布入口。

## 保留风格，也让内容更好找

这轮调整继续保留卡片式首页，同时让文章标题和摘要有更大的展示空间，提供明确的全部文章入口。项目页用来集中展示博客源码和 OpenList 分支，技术文章则补充适用环境与更新说明。

RSS 地址是 [/rss.xml](/rss.xml)。不想定期打开网页时，也可以通过阅读器订阅更新。
