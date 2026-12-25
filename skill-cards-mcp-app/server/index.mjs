#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';
import {
  scanSkills,
  getSkillDetail,
  updateSingleSkillCategory,
  formatCompactScanText,
} from './scanner.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const APP_URI = 'ui://skill-cards/app.html';

function parseServerArgs(argv) {
  let dataDir = path.join(PLUGIN_ROOT, '.data');
  let appHtmlPath = process.env.SKILL_CARDS_APP_HTML || path.join(PLUGIN_ROOT, 'ui', 'dist', 'app.html');

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--data-dir=')) dataDir = a.slice('--data-dir='.length);
    else if (a.startsWith('--data_dir=')) dataDir = a.slice('--data_dir='.length);
    else if ((a === '--data-dir' || a === '--data_dir') && argv[i + 1]) dataDir = argv[++i];
    else if (a.startsWith('--app-html=')) appHtmlPath = a.slice('--app-html='.length);
    else if (a === '--app-html' && argv[i + 1]) appHtmlPath = argv[++i];
  }

  if (!dataDir) dataDir = path.join(os.tmpdir(), 'skill-cards-app-data');
  return { dataDir: path.resolve(dataDir), appHtmlPath: path.resolve(appHtmlPath) };
}

const { dataDir, appHtmlPath } = parseServerArgs(process.argv.slice(2));

function buildSummaryText(data) {
  const cats = data.categories.map((c) => `${c.name}(${c.count})`).join('、');
  const dupNote = data.multiCopyCount > 0
    ? `；检测到 ${data.multiCopyCount} 个多副本 Skill（${data.diffCopyCount} 个存在内容差异）`
    : '';
  const unmappedNote = data.unmappedCount > 0
    ? `；另有 ${data.unmappedCount} 个未在映射中的 Skill 已自动归类`
    : '';
  return `已实时扫描 ${data.total} 个本地 Skill（模式：${data.classificationMode}，目录：${data.scannedRoots.length} 个）：${cats}${dupNote}${unmappedNote}。`;
}

const server = new McpServer(
  { name: 'skill-cards-app', version: '1.0.0' },
  { capabilities: { tools: {}, resources: {} } }
);

const UI_RESOURCE_META = {
  ui: { prefersBorder: false },
  'com.google.antigravity/ui': { scrollable: true },
};

registerAppResource(
  server,
  'Skill Cards App',
  APP_URI,
  {
    description: 'Interactive frosted-glass local Skill Cards viewer and manager',
    mimeType: RESOURCE_MIME_TYPE,
    _meta: UI_RESOURCE_META,
  },
  async () => {
    const html = fs.readFileSync(appHtmlPath, 'utf8');
    return {
      contents: [
        {
          uri: APP_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: html,
          _meta: UI_RESOURCE_META,
        },
      ],
    };
  }
);

// 1. Model-facing compact scan tool (used before live AI categorization)
server.registerTool(
  'scan_local_skills',
  {
    title: 'Scan Local Skills',
    description:
      'Real-time scan of local skill directories (workspace, Antigravity global, ~/.agents/skills, plugins, ~/.claude/skills, plus optional builtin/Codex/Cursor). Returns a compact TSV list (name, source, description) so the model can semantically categorize all skills before calling open_skill_cards.',
    inputSchema: {
      cwd: z.string().optional().describe('Optional workspace directory to scan for project-local skills'),
      includeBuiltin: z.boolean().optional().describe('Include Antigravity built-in skills'),
      includeOtherAgents: z.boolean().optional().describe('Include ~/.codex/skills and ~/.cursor/skills'),
    },
  },
  async (args = {}) => {
    const data = scanSkills({
      cwd: args.cwd || '',
      includeBuiltin: Boolean(args.includeBuiltin),
      includeOtherAgents: Boolean(args.includeOtherAgents),
      dataDir,
    });
    return {
      content: [{ type: 'text', text: formatCompactScanText(data) }],
    };
  }
);

// 2. Primary UI tool (inline + side pane '+' menu + left sidebar global view)
registerAppTool(
  server,
  'open_skill_cards',
  {
    title: 'Skill Cards',
    description:
      'Open or update the interactive Skill Cards UI showing real-time local skills. Pass optional AI-generated categories & mapping from scan_local_skills to persist and apply live semantic categorization; when called with empty {} (e.g. from sidebar/aux_pane entrypoint), scans disk live and reuses cached AI categories.',
    inputSchema: {
      cwd: z.string().optional().describe('Optional workspace directory for project-local skills'),
      includeBuiltin: z.boolean().optional().describe('Include Antigravity built-in skills'),
      includeOtherAgents: z.boolean().optional().describe('Include ~/.codex/skills and ~/.cursor/skills'),
      query: z.string().optional().describe('Optional initial search keyword filter'),
      category: z.string().optional().describe('Optional initial category filter'),
      source: z.string().optional().describe('Optional initial source filter id'),
      categories: z
        .array(
          z.union([
            z.string(),
            z.object({
              name: z.string(),
              desc: z.string().optional(),
            }),
          ])
        )
        .optional()
        .describe('Optional AI-generated ordered category definitions'),
      mapping: z
        .record(z.string())
        .optional()
        .describe('Optional AI-generated mapping from skill name to category name'),
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'Skill Cards' },
          { type: 'global', title: 'Skill Cards' },
        ],
      },
    },
  },
  async (args = {}) => {
    const data = scanSkills({
      cwd: args.cwd || '',
      includeBuiltin: Boolean(args.includeBuiltin),
      includeOtherAgents: Boolean(args.includeOtherAgents),
      query: args.query || '',
      category: args.category || '',
      source: args.source || '',
      categories: args.categories || null,
      mapping: args.mapping || null,
      dataDir,
    });
    return {
      content: [{ type: 'text', text: buildSummaryText(data) }],
      structuredContent: data,
    };
  }
);

// 3. App-only live refresh tool
registerAppTool(
  server,
  'app_refresh_skills',
  {
    title: 'Refresh Local Skills (App Only)',
    description: 'Re-scans local skill directories live when triggered from the Skill Cards UI.',
    inputSchema: {
      cwd: z.string().optional(),
      includeBuiltin: z.boolean().optional(),
      includeOtherAgents: z.boolean().optional(),
    },
    _meta: {
      ui: { visibility: ['app'] },
    },
  },
  async (args = {}) => {
    const data = scanSkills({
      cwd: args.cwd || '',
      includeBuiltin: Boolean(args.includeBuiltin),
      includeOtherAgents: Boolean(args.includeOtherAgents),
      dataDir,
    });
    return {
      content: [{ type: 'text', text: buildSummaryText(data) }],
      structuredContent: data,
    };
  }
);

// 4. App-only on-demand detail loader (full SKILL.md + complete file tree)
registerAppTool(
  server,
  'app_get_skill_detail',
  {
    title: 'Get Skill Detail (App Only)',
    description: 'Loads full SKILL.md content and directory file listing on demand for a selected skill.',
    inputSchema: {
      name: z.string(),
      cwd: z.string().optional(),
      includeBuiltin: z.boolean().optional(),
      includeOtherAgents: z.boolean().optional(),
    },
    _meta: {
      ui: { visibility: ['app'] },
    },
  },
  async (args) => {
    try {
      const detail = getSkillDetail({
        name: args.name,
        cwd: args.cwd || '',
        includeBuiltin: args.includeBuiltin ?? true,
        includeOtherAgents: args.includeOtherAgents ?? true,
      });
      return {
        content: [{ type: 'text', text: `Loaded detail for ${detail.name}` }],
        structuredContent: detail,
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: 'text', text: String(err?.message || err) }],
      };
    }
  }
);

// 5. App-only persistent category editor
registerAppTool(
  server,
  'app_update_skill_category',
  {
    title: 'Update Skill Category (App Only)',
    description: 'Reassigns a skill category and persists the updated mapping to plugin data.',
    inputSchema: {
      name: z.string(),
      category: z.string(),
      categoryDesc: z.string().optional(),
      cwd: z.string().optional(),
      includeBuiltin: z.boolean().optional(),
      includeOtherAgents: z.boolean().optional(),
    },
    _meta: {
      ui: { visibility: ['app'] },
    },
  },
  async (args) => {
    try {
      updateSingleSkillCategory(dataDir, args.name, args.category, args.categoryDesc || '');
      const data = scanSkills({
        cwd: args.cwd || '',
        includeBuiltin: Boolean(args.includeBuiltin),
        includeOtherAgents: Boolean(args.includeOtherAgents),
        dataDir,
      });
      return {
        content: [{ type: 'text', text: `Updated ${args.name} -> ${args.category}` }],
        structuredContent: data,
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: 'text', text: String(err?.message || err) }],
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('[skill-cards-app] fatal error:', err);
  process.exit(1);
});
