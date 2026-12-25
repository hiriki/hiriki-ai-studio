---
name: skill-cards-app
description: >-
  使用 Skill Cards MCP App 实时扫描、AI 动态语义分类并交互式展示本地全部 Skill
  （支持侧边栏/全局视图、卡片内一键刷新、多副本排查、查看完整 SKILL.md、侧边栏直接打开原文件以及一键在对话中使用）。
  当用户说「打开 Skill Cards」「用 MCP App 看本地 skill」「打开技能卡片面板」「重新归类本地 skill」时使用。
---

# Skill Cards MCP App 使用指引

本插件提供 MCP 服务器 `skill-cards-app_skill_cards` 与交互式 MCP App 面板（同时挂载在侧边栏 `+` 菜单与左侧全局视图）。

## 推荐调用流程（带 AI 实时语义归类）

当用户在对话中要求查看、刷新或重新归类本地 Skill 时，执行以下两步：

1. **先调用 `scan_local_skills`**：
   传入当前工作区 `cwd`（如有）及按需参数 `includeBuiltin`、`includeOtherAgents`，获取全量去重后的精简 TSV 清单。
2. **实时语义归纳分类，再调用 `open_skill_cards`**：
   通读所有 Skill 的名称与简介，按本次实际构成动态归纳 **4–8 个互斥直观的中文分类**（每类附一句话 `desc`，`mapping` 覆盖全部 Skill 名称），然后调用 `open_skill_cards`：
   - 传入 `categories: [{ name, desc }]` 与 `mapping: { "<skill-name>": "<category-name>" }`（以及相同的 `cwd` / `includeBuiltin` / `includeOtherAgents` / 可选 `query` / `category` / `source`）。
   - 该调用会自动把实时分类持久化到插件数据目录并打开/更新侧边栏的 **Skill Cards** 交互面板；以后用户直接从左侧边栏或 `+` 菜单点开时也会自动沿用这份分类。
3. **简洁回复**：
   用 1–2 句话汇总总数、实时分类与多副本提醒，无需在正文中罗列全部 Skill 明细。
