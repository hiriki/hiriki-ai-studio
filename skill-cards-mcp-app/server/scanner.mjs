import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

const HOME = os.homedir();
const SKIP_DIRS = new Set(['.git', 'node_modules', '.DS_Store', '__pycache__', '.next', 'dist', '.cache']);
const MAX_FILES_WALK = 240;
const MAX_FILES_DETAIL = 120;
const SCAN_DESC_LIMIT = 65;

export const SOURCE_META = {
  workspace: { label: '工作区', short: 'Workspace', priority: 10 },
  'agy-global': { label: 'Antigravity 全局', short: 'Antigravity', priority: 20 },
  'agents-shared': { label: '.agents 共享', short: '.agents', priority: 30 },
  'agy-plugin': { label: 'Antigravity 插件', short: 'Plugin', priority: 40 },
  claude: { label: 'Claude Code', short: 'Claude', priority: 50 },
  builtin: { label: 'Antigravity 内置', short: 'Built-in', priority: 60 },
  codex: { label: 'Codex', short: 'Codex', priority: 70 },
  cursor: { label: 'Cursor', short: 'Cursor', priority: 80 },
};

const PALETTE = [
  '#3b82f6',
  '#06b6d4',
  '#8b5cf6',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#6366f1',
  '#14b8a6',
];

function safeExistsDir(dirPath) {
  try {
    return fs.statSync(dirPath).isDirectory();
  } catch {
    return false;
  }
}

function safeRealpath(p) {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
}

function isInsideInternalScratch(dirPath) {
  const resolved = path.resolve(dirPath);
  const agyBrain = path.resolve(HOME, '.gemini', 'antigravity', 'brain');
  return resolved === agyBrain || resolved.startsWith(agyBrain + path.sep);
}

export function shortenHome(p) {
  if (!p) return '';
  if (p === HOME) return '~';
  if (p.startsWith(HOME + path.sep)) return '~/' + p.slice(HOME.length + 1);
  return p;
}

export function formatLocalDateTime(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function discoverWorkspaceSkillDirs(cwd) {
  if (!cwd) return [];
  const resolvedCwd = path.resolve(cwd);
  const resolvedHome = path.resolve(HOME);
  if (resolvedCwd === resolvedHome || isInsideInternalScratch(resolvedCwd)) {
    return [];
  }

  const dirs = [];
  const seen = new Set();
  const candidates = ['.agents/skills', '.agent/skills', '_agents/skills', '_agent/skills', '.claude/skills'];
  let curr = resolvedCwd;
  let depth = 0;

  while (curr && curr !== resolvedHome && depth < 12) {
    for (const rel of candidates) {
      const candidate = path.join(curr, rel);
      if (safeExistsDir(candidate)) {
        const real = safeRealpath(candidate);
        if (!seen.has(real)) {
          seen.add(real);
          dirs.push({
            dir: candidate,
            sourceId: 'workspace',
            sourceLabel: SOURCE_META.workspace.label,
            shortLabel: SOURCE_META.workspace.short,
            priority: SOURCE_META.workspace.priority + depth,
            pluginName: null,
          });
        }
      }
    }
    if (fs.existsSync(path.join(curr, '.git'))) break;
    const parent = path.dirname(curr);
    if (parent === curr) break;
    curr = parent;
    depth++;
  }
  return dirs;
}

export function buildScanRoots(opts = {}) {
  const roots = [];
  roots.push(...discoverWorkspaceSkillDirs(opts.cwd));

  const addRoot = (dir, sourceId, pluginName = null) => {
    if (!safeExistsDir(dir)) return;
    const meta = SOURCE_META[sourceId];
    roots.push({
      dir,
      sourceId,
      sourceLabel: pluginName ? `${meta.label} (${pluginName})` : meta.label,
      shortLabel: pluginName ? `${meta.short}:${pluginName}` : meta.short,
      priority: meta.priority,
      pluginName,
    });
  };

  addRoot(path.join(HOME, '.gemini', 'config', 'skills'), 'agy-global');
  addRoot(path.join(HOME, '.agents', 'skills'), 'agents-shared');

  const pluginsRoot = path.join(HOME, '.gemini', 'config', 'plugins');
  if (safeExistsDir(pluginsRoot)) {
    try {
      for (const entry of fs.readdirSync(pluginsRoot, { withFileTypes: true })) {
        if (entry.name.startsWith('.')) continue;
        addRoot(path.join(pluginsRoot, entry.name, 'skills'), 'agy-plugin', entry.name);
      }
    } catch {
      // ignore
    }
  }

  addRoot(path.join(HOME, '.claude', 'skills'), 'claude');

  if (opts.includeBuiltin) {
    addRoot(path.join(HOME, '.gemini', 'antigravity', 'builtin', 'skills'), 'builtin');
  }
  if (opts.includeOtherAgents) {
    addRoot(path.join(HOME, '.codex', 'skills'), 'codex');
    addRoot(path.join(HOME, '.cursor', 'skills'), 'cursor');
  }

  return roots;
}

function unquoteYaml(val) {
  const s = val.trim();
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return s.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (s.length >= 2 && s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  return s;
}

export function parseFrontmatter(rawText) {
  const text = rawText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const match = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) return { data: { metadata: {} }, body: text };

  const fmBlock = match[1];
  const body = text.slice(match[0].length);
  const lines = fmBlock.split('\n');
  const data = { metadata: {} };
  const bins = [];

  let i = 0;
  let inMetadata = false;
  let inRequires = false;
  let inBins = false;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i++;
      continue;
    }

    const indent = line.match(/^(\s*)/)[1].length;
    if (indent === 0) {
      inMetadata = false;
      inRequires = false;
      inBins = false;
      const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
      if (!kv) {
        i++;
        continue;
      }
      const key = kv[1];
      const rawVal = kv[2].trim();

      if (key === 'metadata' && !rawVal) {
        inMetadata = true;
        i++;
        continue;
      }

      if (/^[>|][+-]?$/.test(rawVal)) {
        const isFolded = rawVal.startsWith('>');
        const blockLines = [];
        i++;
        let baseIndent = null;
        while (i < lines.length) {
          const next = lines[i];
          if (!next.trim()) {
            blockLines.push('');
            i++;
            continue;
          }
          const nextIndent = next.match(/^(\s*)/)[1].length;
          if (nextIndent === 0) break;
          if (baseIndent === null) baseIndent = nextIndent;
          blockLines.push(next.slice(Math.min(baseIndent, nextIndent)));
          i++;
        }
        while (blockLines.length && blockLines[blockLines.length - 1] === '') blockLines.pop();
        if (isFolded) {
          const paragraphs = [];
          let buf = [];
          for (const bl of blockLines) {
            if (bl === '') {
              if (buf.length) {
                paragraphs.push(buf.join(' '));
                buf = [];
              }
            } else {
              buf.push(bl.trim());
            }
          }
          if (buf.length) paragraphs.push(buf.join(' '));
          data[key] = paragraphs.join('\n\n');
        } else {
          data[key] = blockLines.join('\n');
        }
        continue;
      }

      data[key] = unquoteYaml(rawVal);
      i++;
      continue;
    }

    if (inMetadata) {
      const trimmed = line.trim();
      if (indent <= 2) {
        inRequires = false;
        inBins = false;
        const kv = trimmed.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (kv) {
          const mk = kv[1];
          const mv = kv[2].trim();
          if (mk === 'requires' && !mv) inRequires = true;
          else if (mv) data.metadata[mk] = unquoteYaml(mv);
        }
      } else if (inRequires) {
        const kv = trimmed.match(/^bins:\s*(.*)$/);
        if (kv) {
          const bv = kv[1].trim();
          if (bv.startsWith('[') && bv.endsWith(']')) {
            const inner = bv.slice(1, -1).trim();
            if (inner) {
              for (const item of inner.split(',')) {
                const cleaned = unquoteYaml(item);
                if (cleaned) bins.push(cleaned);
              }
            }
          } else {
            inBins = true;
          }
        } else if (inBins && trimmed.startsWith('- ')) {
          const item = unquoteYaml(trimmed.slice(2));
          if (item) bins.push(item);
        }
      }
    }
    i++;
  }

  if (bins.length) data.metadata.bins = [...new Set(bins)];
  return { data, body };
}

function walkSkillFiles(realDir, collectList = false) {
  let fileCount = 0;
  let totalBytes = 0;
  let latestMtime = 0;
  let hasScripts = false;
  let hasReferences = false;
  let hasExamples = false;
  let hasAssets = false;
  const files = [];

  function walk(dir, relPrefix) {
    if (fileCount >= MAX_FILES_WALK) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => {
      if (a.name === 'SKILL.md') return -1;
      if (b.name === 'SKILL.md') return 1;
      return a.name.localeCompare(b.name);
    });
    for (const entry of entries) {
      if (SKIP_DIRS.has(entry.name)) continue;
      if (entry.name.startsWith('.') && entry.name !== '.env.example') continue;
      const full = path.join(dir, entry.name);
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      let st;
      try {
        st = fs.statSync(full);
      } catch {
        continue;
      }
      if (st.isDirectory()) {
        if (rel === 'scripts') hasScripts = true;
        else if (rel === 'references' || rel === 'docs') hasReferences = true;
        else if (rel === 'examples') hasExamples = true;
        else if (rel === 'assets' || rel === 'resources') hasAssets = true;
        walk(full, rel);
      } else if (st.isFile()) {
        fileCount++;
        totalBytes += st.size;
        if (st.mtimeMs > latestMtime) latestMtime = st.mtimeMs;
        if (collectList && files.length < MAX_FILES_DETAIL) {
          files.push({ rel, bytes: st.size, mtime: st.mtimeMs });
        }
      }
    }
  }

  walk(realDir, '');
  return { fileCount, totalBytes, latestMtime, hasScripts, hasReferences, hasExamples, hasAssets, files };
}

function extractHeadings(body) {
  const headings = [];
  let inCode = false;
  for (const line of body.split('\n')) {
    if (line.trim().startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (!inCode) {
      const hm = line.match(/^(#{1,3})\s+(.+)$/);
      if (hm) {
        const title = hm[2].replace(/[`*_~]/g, '').trim();
        if (title && headings.length < 12) headings.push(title);
      }
    }
  }
  return headings;
}

export function getCacheFilePath(dataDir) {
  return path.join(dataDir, 'categories-cache.json');
}

export function loadCachedCategories(dataDir) {
  if (!dataDir) return null;
  const p = getCacheFilePath(dataDir);
  try {
    if (!fs.existsSync(p)) return null;
    const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (!raw || typeof raw !== 'object' || !raw.mapping) return null;
    return raw;
  } catch {
    return null;
  }
}

export function saveCachedCategories(dataDir, spec) {
  if (!dataDir) return;
  fs.mkdirSync(dataDir, { recursive: true });
  const p = getCacheFilePath(dataDir);
  const payload = {
    updatedAt: new Date().toISOString(),
    categories: Array.isArray(spec.categories) ? spec.categories : [],
    mapping: spec.mapping && typeof spec.mapping === 'object' ? spec.mapping : {},
  };
  fs.writeFileSync(p, JSON.stringify(payload, null, 2), 'utf8');
  return payload;
}

export function updateSingleSkillCategory(dataDir, skillName, categoryName, categoryDesc = '') {
  const existing = loadCachedCategories(dataDir) || { categories: [], mapping: {} };
  const trimmedCat = String(categoryName || '').trim();
  if (!trimmedCat) throw new Error('Category name cannot be empty');

  const categories = Array.isArray(existing.categories) ? [...existing.categories] : [];
  const idx = categories.findIndex((c) => (typeof c === 'string' ? c : c.name) === trimmedCat);
  if (idx === -1) {
    categories.push({ name: trimmedCat, desc: String(categoryDesc || '').trim() });
  } else if (categoryDesc && typeof categories[idx] === 'object') {
    categories[idx] = { ...categories[idx], desc: String(categoryDesc).trim() };
  }

  const mapping = { ...(existing.mapping || {}), [skillName]: trimmedCat };
  return saveCachedCategories(dataDir, { categories, mapping });
}

function buildDynamicFallbackCategory(skill, prefixCounts) {
  const seg = skill.name.split(/[-_]/)[0]?.toLowerCase();
  if (seg && (prefixCounts.get(seg) || 0) >= 2) {
    return `${seg.charAt(0).toUpperCase() + seg.slice(1)} 系列`;
  }
  if (skill.primaryPluginName) return `插件 · ${skill.primaryPluginName}`;
  if (skill.primarySourceId === 'builtin') return '内置技能';
  return '独立技能';
}

function scanRawSkills(opts = {}) {
  const roots = buildScanRoots(opts);
  const rawEntries = [];
  const scannedRoots = roots.map((r) => ({
    sourceId: r.sourceId,
    label: r.sourceLabel,
    shortLabel: r.shortLabel,
    dir: shortenHome(r.dir),
    dirAbs: r.dir,
    pluginName: r.pluginName,
  }));

  for (const root of roots) {
    let entries;
    try {
      entries = fs.readdirSync(root.dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const mountPath = path.join(root.dir, entry.name);
      let lstat;
      let stat;
      try {
        lstat = fs.lstatSync(mountPath);
        stat = fs.statSync(mountPath);
      } catch {
        continue;
      }
      if (!stat.isDirectory()) continue;

      const realPath = safeRealpath(mountPath);
      let skillMdPath = path.join(realPath, 'SKILL.md');
      if (!fs.existsSync(skillMdPath)) {
        const lowerMd = path.join(realPath, 'skill.md');
        if (fs.existsSync(lowerMd)) skillMdPath = lowerMd;
        else continue;
      }

      let rawContent;
      let skillMdStat;
      try {
        rawContent = fs.readFileSync(skillMdPath, 'utf8');
        skillMdStat = fs.statSync(skillMdPath);
      } catch {
        continue;
      }

      const { data } = parseFrontmatter(rawContent);
      const skillName = (data.name || entry.name).trim();
      const description = (data.description || '').replace(/\s+/g, ' ').trim();
      const normalizedHash = crypto
        .createHash('sha256')
        .update(rawContent.replace(/\r\n/g, '\n').trim())
        .digest('hex')
        .slice(0, 12);

      const isSymlink = lstat.isSymbolicLink();
      let symlinkTarget = null;
      if (isSymlink) {
        try {
          symlinkTarget = fs.readlinkSync(mountPath);
        } catch {
          symlinkTarget = null;
        }
      }

      rawEntries.push({
        name: skillName,
        dirName: entry.name,
        description,
        version: data.version || data.metadata?.version || null,
        author: data.author || data.metadata?.author || null,
        bins: data.metadata?.bins || [],
        skillMdPath,
        skillMdMtime: skillMdStat.mtimeMs,
        skillMdHash: normalizedHash,
        realPath,
        mountPath,
        isSymlink,
        symlinkTarget,
        sourceId: root.sourceId,
        sourceLabel: root.sourceLabel,
        shortLabel: root.shortLabel,
        priority: root.priority,
        pluginName: root.pluginName,
      });
    }
  }

  const byName = new Map();
  for (const item of rawEntries) {
    if (!byName.has(item.name)) byName.set(item.name, new Map());
    const byReal = byName.get(item.name);
    if (!byReal.has(item.realPath)) byReal.set(item.realPath, { base: item, mounts: [] });
    byReal.get(item.realPath).mounts.push({
      sourceId: item.sourceId,
      sourceLabel: item.sourceLabel,
      shortLabel: item.shortLabel,
      priority: item.priority,
      pluginName: item.pluginName,
      mountPath: shortenHome(item.mountPath),
      mountPathAbs: item.mountPath,
      isSymlink: item.isSymlink,
      symlinkTarget: item.symlinkTarget,
    });
  }

  const realDirCache = new Map();
  const skills = [];

  for (const [name, realMap] of byName.entries()) {
    const copies = [];
    for (const [realPath, group] of realMap.entries()) {
      group.mounts.sort((a, b) => a.priority - b.priority);
      const topPriority = group.mounts[0].priority;
      let fileInfo = realDirCache.get(realPath);
      if (!fileInfo) {
        fileInfo = walkSkillFiles(realPath, false);
        realDirCache.set(realPath, fileInfo);
      }
      const mtime = Math.max(group.base.skillMdMtime, fileInfo.latestMtime || 0);
      copies.push({
        realPath: shortenHome(realPath),
        realPathAbs: realPath,
        skillMdPath: shortenHome(group.base.skillMdPath),
        skillMdPathAbs: group.base.skillMdPath,
        skillMdHash: group.base.skillMdHash,
        topPriority,
        primarySourceId: group.mounts[0].sourceId,
        primaryPluginName: group.mounts[0].pluginName || null,
        mounts: group.mounts,
        fileCount: fileInfo.fileCount,
        totalBytes: fileInfo.totalBytes,
        mtime,
        hasScripts: fileInfo.hasScripts,
        hasReferences: fileInfo.hasReferences,
        hasExamples: fileInfo.hasExamples,
        hasAssets: fileInfo.hasAssets,
        version: group.base.version,
        author: group.base.author,
        bins: group.base.bins,
        description: group.base.description,
      });
    }

    copies.sort((a, b) => a.topPriority - b.topPriority || b.mtime - a.mtime);
    const primary = copies[0];
    const hasMultipleCopies = copies.length > 1;
    const copiesDiffer = hasMultipleCopies && new Set(copies.map((c) => c.skillMdHash)).size > 1;

    const allSourceMap = new Map();
    for (let idx = 0; idx < copies.length; idx++) {
      for (const m of copies[idx].mounts) {
        const key = `${m.sourceId}:${m.pluginName || ''}`;
        if (!allSourceMap.has(key)) {
          allSourceMap.set(key, {
            sourceId: m.sourceId,
            shortLabel: m.shortLabel,
            sourceLabel: m.sourceLabel,
            isSymlink: m.isSymlink,
            priority: m.priority,
            isPrimaryCopy: idx === 0,
          });
        }
      }
    }
    const sources = [...allSourceMap.values()].sort((a, b) => a.priority - b.priority);

    skills.push({
      name,
      category: '',
      description: primary.description || '（无 description 说明）',
      version: primary.version,
      author: primary.author,
      bins: primary.bins,
      primarySourceId: primary.primarySourceId,
      primaryPluginName: primary.primaryPluginName,
      sources,
      sourceIds: [...new Set(sources.map((s) => s.sourceId))],
      hasMultipleCopies,
      copiesDiffer,
      copyCount: copies.length,
      fileCount: primary.fileCount,
      totalBytes: primary.totalBytes,
      mtime: primary.mtime,
      hasScripts: primary.hasScripts,
      hasReferences: primary.hasReferences,
      hasExamples: primary.hasExamples,
      hasAssets: primary.hasAssets,
      realPath: primary.realPath,
      realPathAbs: primary.realPathAbs,
      skillMdPath: primary.skillMdPath,
      skillMdPathAbs: primary.skillMdPathAbs,
      copies: copies.map((c, idx) => ({
        rank: idx + 1,
        isPrimary: idx === 0,
        differsFromPrimary: idx > 0 && c.skillMdHash !== primary.skillMdHash,
        realPath: c.realPath,
        realPathAbs: c.realPathAbs,
        skillMdPath: c.skillMdPath,
        skillMdPathAbs: c.skillMdPathAbs,
        fileCount: c.fileCount,
        totalBytes: c.totalBytes,
        mtime: c.mtime,
        version: c.version,
        mounts: c.mounts.map((m) => ({
          sourceId: m.sourceId,
          shortLabel: m.shortLabel,
          mountPath: m.mountPath,
          isSymlink: m.isSymlink,
          symlinkTarget: m.symlinkTarget,
        })),
      })),
    });
  }

  skills.sort((a, b) => a.name.localeCompare(b.name));
  return { rawEntriesCount: rawEntries.length, scannedRoots, skills };
}

export function scanSkills({
  cwd = '',
  includeBuiltin = false,
  includeOtherAgents = false,
  query = '',
  category = '',
  source = '',
  categories = null,
  mapping = null,
  dataDir = null,
} = {}) {
  const { rawEntriesCount, scannedRoots, skills: rawSkills } = scanRawSkills({
    cwd,
    includeBuiltin,
    includeOtherAgents,
  });

  // Resolve classification source: explicit input > persisted cache > dynamic prefix fallback
  let classificationMode = 'auto-dynamic';
  let order = [];
  const descMap = new Map();
  let activeMapping = null;

  if (mapping && typeof mapping === 'object' && Object.keys(mapping).length > 0) {
    classificationMode = 'ai-realtime';
    activeMapping = mapping;
    if (Array.isArray(categories)) {
      for (const item of categories) {
        if (typeof item === 'string' && item.trim()) order.push(item.trim());
        else if (item && typeof item === 'object' && item.name) {
          const n = String(item.name).trim();
          if (n) {
            order.push(n);
            if (item.desc) descMap.set(n, String(item.desc).trim());
          }
        }
      }
    }
    saveCachedCategories(dataDir, {
      categories: order.map((n) => ({ name: n, desc: descMap.get(n) || '' })),
      mapping: activeMapping,
    });
  } else {
    const cached = loadCachedCategories(dataDir);
    if (cached && cached.mapping && Object.keys(cached.mapping).length > 0) {
      classificationMode = 'ai-cached';
      activeMapping = cached.mapping;
      if (Array.isArray(cached.categories)) {
        for (const item of cached.categories) {
          if (typeof item === 'string' && item.trim()) order.push(item.trim());
          else if (item && typeof item === 'object' && item.name) {
            const n = String(item.name).trim();
            if (n) {
              order.push(n);
              if (item.desc) descMap.set(n, String(item.desc).trim());
            }
          }
        }
      }
    }
  }

  const prefixCounts = new Map();
  for (const s of rawSkills) {
    const seg = s.name.split(/[-_]/)[0]?.toLowerCase();
    if (seg && seg.length >= 2) prefixCounts.set(seg, (prefixCounts.get(seg) || 0) + 1);
  }

  const unmappedSkills = [];
  const skills = rawSkills.map((s) => {
    let assigned = activeMapping && typeof activeMapping[s.name] === 'string' ? activeMapping[s.name].trim() : '';
    if (!assigned) {
      if (activeMapping) unmappedSkills.push(s.name);
      assigned = buildDynamicFallbackCategory(s, prefixCounts);
    }
    return { ...s, category: assigned };
  });

  const categoryCounts = new Map();
  const sourceCounts = {};
  let multiCopyCount = 0;
  let diffCopyCount = 0;

  for (const s of skills) {
    categoryCounts.set(s.category, (categoryCounts.get(s.category) || 0) + 1);
    for (const sid of s.sourceIds) {
      sourceCounts[sid] = (sourceCounts[sid] || 0) + 1;
    }
    if (s.hasMultipleCopies) multiCopyCount++;
    if (s.copiesDiffer) diffCopyCount++;
  }

  const orderedNames = [];
  const seen = new Set();
  for (const name of order) {
    if (categoryCounts.has(name) && !seen.has(name)) {
      orderedNames.push(name);
      seen.add(name);
    }
  }
  const remaining = [...categoryCounts.keys()]
    .filter((n) => !seen.has(n))
    .sort((a, b) => {
      if (a === '其他' || a === '独立技能') return 1;
      if (b === '其他' || b === '独立技能') return -1;
      return (categoryCounts.get(b) - categoryCounts.get(a)) || a.localeCompare(b, 'zh-CN');
    });
  orderedNames.push(...remaining);

  const categoryColorMap = {};
  const categoryList = orderedNames.map((name, idx) => {
    const color = name === '其他' || name === '独立技能' ? '#64748b' : PALETTE[idx % PALETTE.length];
    categoryColorMap[name] = color;
    return {
      name,
      count: categoryCounts.get(name),
      desc: descMap.get(name) || '',
      color,
    };
  });

  const sources = Object.keys(SOURCE_META)
    .filter((sid) => sourceCounts[sid] > 0)
    .map((sid) => ({
      id: sid,
      label: SOURCE_META[sid].label,
      short: SOURCE_META[sid].short,
      count: sourceCounts[sid],
    }));

  const now = new Date();
  return {
    generatedAt: now.toISOString(),
    generatedLocal: formatLocalDateTime(now),
    classificationMode,
    unmappedCount: unmappedSkills.length,
    unmappedSkills,
    total: skills.length,
    rawEntriesCount,
    multiCopyCount,
    diffCopyCount,
    categories: categoryList,
    categoryColorMap,
    sources,
    scannedRoots: scannedRoots.map(({ sourceId, label, shortLabel, dir, pluginName }) => ({
      sourceId,
      label,
      shortLabel,
      dir,
      pluginName,
    })),
    scanOptions: {
      cwd: cwd || '',
      includeBuiltin: Boolean(includeBuiltin),
      includeOtherAgents: Boolean(includeOtherAgents),
    },
    initialFilters: {
      query: query || '',
      category: category || '',
      source: source || '',
    },
    skills,
  };
}

export function getSkillDetail({ name, cwd = '', includeBuiltin = true, includeOtherAgents = true } = {}) {
  const { skills } = scanRawSkills({ cwd, includeBuiltin, includeOtherAgents });
  const target = skills.find((s) => s.name === name);
  if (!target) {
    throw new Error(`Skill "${name}" not found in local skill directories.`);
  }

  let rawMd = '';
  try {
    rawMd = fs.readFileSync(target.skillMdPathAbs, 'utf8');
  } catch (err) {
    throw new Error(`Failed to read SKILL.md: ${err.message}`);
  }

  const { body } = parseFrontmatter(rawMd);
  const headings = extractHeadings(body);
  const fileInfo = walkSkillFiles(target.realPathAbs, true);
  const cleanedBody = body.trim();
  const excerpt = cleanedBody.length > 1000 ? cleanedBody.slice(0, 1000).trimEnd() + '…' : cleanedBody;
  const fullBody = cleanedBody.length > 48000 ? cleanedBody.slice(0, 48000) + '\n\n…（已截断，请点击「在侧边栏打开原文件」查看完整内容）' : cleanedBody;

  return {
    name: target.name,
    realPath: target.realPath,
    realPathAbs: target.realPathAbs,
    skillMdPath: target.skillMdPath,
    skillMdPathAbs: target.skillMdPathAbs,
    headings,
    excerpt,
    fullBody,
    fileCount: fileInfo.fileCount,
    totalBytes: fileInfo.totalBytes,
    files: fileInfo.files,
    copies: target.copies,
  };
}

export function formatCompactScanText(data) {
  const lines = [
    `# total=${data.total} generated=${data.generatedLocal} mode=${data.classificationMode} multiCopy=${data.multiCopyCount} roots=${data.scannedRoots.map((r) => r.shortLabel).join(',')}`,
  ];
  for (const s of data.skills) {
    const src = s.primaryPluginName
      ? `Plugin:${s.primaryPluginName}`
      : (SOURCE_META[s.primarySourceId]?.short || s.primarySourceId);
    const cleanDesc = s.description.replace(/[\t\r\n]+/g, ' ');
    const desc = cleanDesc.length > SCAN_DESC_LIMIT ? cleanDesc.slice(0, SCAN_DESC_LIMIT) + '…' : cleanDesc;
    lines.push(`${s.name}\t${src}\t${desc}`);
  }
  return lines.join('\n');
}
