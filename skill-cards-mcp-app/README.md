# Skill Cards MCP App

基于 [MCP Apps (SEP-1865)](https://github.com/modelcontextprotocol/ext-apps) 与 Antigravity 插件扩展构建的**本地 Skill 实时扫描与交互式卡片面板**，采用主题自适应轻拟态玻璃视觉。

## 核心能力

- **多目录实时扫盘与自动去重**：默认按生效优先级扫描当前工作区、Antigravity 全局（`~/.gemini/config/skills`）、共享池（`~/.agents/skills`）、Antigravity 插件（`~/.gemini/config/plugins/*/skills`）与 Claude Code（`~/.claude/skills`），支持工具栏一键切换纳入 Antigravity 内置技能及 Codex / Cursor 技能。
- **同名多副本与差异检测**：自动合并指向同一真实目录的软链接并标注全来源徽标；对不同目录下的独立实体副本计算 `SKILL.md` 哈希，标注生效优先级及内容差异。
- **AI 实时语义归类 + 持久化缓存**：
  - 对话内调用 `scan_local_skills` → Agent 实时归纳分类 → 调用 `open_skill_cards` 渲染并自动缓存到 `${PLUGIN_DATA}/categories-cache.json`；
  - 从侧边栏或全局视图直接点开（空入参 `{}`）时自动复用缓存分类，并对新装技能动态聚类兜底；
  - 详情抽屉支持手动调整或新建分类并即时持久化。
- **三入口与双向联动（Antigravity）**：
  - 支持对话内嵌、侧边栏 `+` 菜单（`aux_pane`）与左侧全局边栏（`global`）；
  - 面板内一键实时刷新（`app_refresh_skills`）、按需拉取完整 `SKILL.md` 与目录文件清单（`app_get_skill_detail`）；
  - 支持「在对话中使用」（`app.sendMessage`）、「附为下条上下文」（`app.updateModelContext`）以及侧边栏直接打开 `SKILL.md` 原文件（`com.google.antigravity/toggle-aux-pane`）。

## 目录结构

```text
skill-cards-mcp-app/
├── plugin.json                   # Antigravity 插件清单
├── mcp_config.json               # MCP Server 启动配置
├── assets/logo.svg               # 插件矢量图标
├── bin/skill-cards-server        # Node 启动包装脚本
├── server/
│   ├── index.mjs                 # MCP Server（5 个工具 + ui://skill-cards/app.html）
│   └── scanner.mjs               # 多目录实时扫描、去重、哈希对比与缓存模块
├── ui/
│   ├── src/template.html         # 主题自适应轻拟态玻璃样式与页面骨架
│   ├── src/main.ts               # @modelcontextprotocol/ext-apps 交互逻辑
│   └── dist/app.html             # 单文件自包含构建产物（零外部 CDN 依赖）
├── scripts/build-ui.mjs          # esbuild 单文件打包脚本
└── skills/skill-cards-app/
    └── SKILL.md                  # 引导 Agent 执行「扫盘 → 语义归类 → 打开面板」的配套 Skill
```

## 安装到 Antigravity

要求：Node.js 20+。

```bash
# 1. 复制到 Antigravity 全局插件目录
cp -R skill-cards-mcp-app ~/.gemini/config/plugins/skill-cards-app

# 2. 安装运行依赖（MCP SDK / Ext-Apps / Zod）
npm --prefix ~/.gemini/config/plugins/skill-cards-app install

# 3. （可选）修改 UI 源码后重新打包单文件 app.html
npm --prefix ~/.gemini/config/plugins/skill-cards-app run build:ui
```

安装完成后，在 Antigravity 的 **Plugins / Customizations** 中启用 **Skill Cards** 即可在左侧全局边栏、右侧 `+` 菜单和对话中使用。

## MCP 工具一览

| 工具名 | 可见性 | 作用 |
| :--- | :--- | :--- |
| `scan_local_skills` | Model | 实时扫描本地技能并返回紧凑 TSV 摘要供模型动态分类 |
| `open_skill_cards` | Model / App | 打开或刷新 Skill Cards 交互面板（挂载 `aux_pane` 与 `global` 入口），支持写入并持久化 AI 分类 |
| `app_refresh_skills` | App Only | 面板内点「刷新」或切换扫描范围时实时重扫磁盘 |
| `app_get_skill_detail` | App Only | 点击卡片时按需读取完整 `SKILL.md` 正文与完整目录文件清单 |
| `app_update_skill_category` | App Only | 在详情抽屉中修改/新建分类并持久化 |
