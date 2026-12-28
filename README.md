# hiriki-ai-studio

Personal AI-crafted interactive web studio & creative experiments.

## Projects

### 1. `mixology-studio/` — 调酒空间 (Nocturne Counter)

沉浸式深夜吧台鸡尾酒调制交互网页（完整收录 2024 IBA 官方 102 款经典配方 + 1 款圣诞限定）：

- **直接体验**：双击打开 [`mixology-studio/index.html`](./mixology-studio/index.html)（零依赖单文件 HTML，离线可用，桌面与手机均已适配）。
- **源码结构**：
  - `mixology-studio/src/` — 模块化源码（流体波浪物理、吧台器具、出口对齐倒酒与滴落、入杯 3D 吧勺搅拌、双层装饰、轮播酒单、Web Audio 程序化拟音）。
  - `mixology-studio/build.js` — 零依赖构建脚本，运行 `node mixology-studio/build.js` 可重新生成独立单文件 `mixology-studio/index.html`。

### 2. `skill-cards-mcp-app/` — 本地 Skill 实时卡片（Antigravity MCP App）

基于 MCP Apps (SEP-1865) 与 `@modelcontextprotocol/ext-apps` 的本地 Skill 实时扫描、AI 动态语义归类与轻拟态玻璃风交互卡片插件：

- **核心特性**：多目录实时扫描去重与多副本差异检测、Agent 实时语义分类与持久化缓存、侧边栏/全局视图常驻入口、面板内一键刷新、按需加载完整 `SKILL.md`、一键发起对话调用与侧边栏直开原文件。
- **安装说明**：详见 [`skill-cards-mcp-app/README.md`](./skill-cards-mcp-app/README.md)。
