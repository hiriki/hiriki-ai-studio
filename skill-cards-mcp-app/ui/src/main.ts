import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import { z } from 'zod/v4';

interface SourceMount {
  sourceId: string;
  shortLabel: string;
  sourceLabel?: string;
  mountPath?: string;
  isSymlink: boolean;
  symlinkTarget?: string | null;
}

interface SkillCopy {
  rank: number;
  isPrimary: boolean;
  differsFromPrimary: boolean;
  realPath: string;
  realPathAbs: string;
  skillMdPath: string;
  skillMdPathAbs: string;
  fileCount: number;
  totalBytes: number;
  mtime: number;
  version?: string | null;
  mounts: SourceMount[];
}

interface SkillItem {
  name: string;
  category: string;
  description: string;
  version?: string | null;
  author?: string | null;
  bins?: string[];
  primarySourceId: string;
  sources: SourceMount[];
  sourceIds: string[];
  hasMultipleCopies: boolean;
  copiesDiffer: boolean;
  copyCount: number;
  fileCount: number;
  totalBytes: number;
  mtime: number;
  hasScripts: boolean;
  hasReferences: boolean;
  realPath: string;
  realPathAbs: string;
  skillMdPath: string;
  skillMdPathAbs: string;
  copies: SkillCopy[];
}

interface CategoryItem {
  name: string;
  count: number;
  desc?: string;
  color: string;
}

interface SourceSummary {
  id: string;
  label: string;
  short: string;
  count: number;
}

interface RootInfo {
  sourceId: string;
  label: string;
  shortLabel: string;
  dir: string;
}

interface SkillsPayload {
  generatedAt: string;
  generatedLocal: string;
  classificationMode: 'ai-realtime' | 'ai-cached' | 'auto-dynamic';
  total: number;
  multiCopyCount: number;
  diffCopyCount: number;
  categories: CategoryItem[];
  categoryColorMap: Record<string, string>;
  sources: SourceSummary[];
  scannedRoots: RootInfo[];
  scanOptions: {
    cwd: string;
    includeBuiltin: boolean;
    includeOtherAgents: boolean;
  };
  initialFilters?: {
    query?: string;
    category?: string;
    source?: string;
  };
  skills: SkillItem[];
}

interface SkillDetailPayload {
  name: string;
  realPath: string;
  realPathAbs: string;
  skillMdPath: string;
  skillMdPathAbs: string;
  headings: string[];
  excerpt: string;
  fullBody: string;
  fileCount: number;
  totalBytes: number;
  files: Array<{ rel: string; bytes: number; mtime: number }>;
  copies: SkillCopy[];
}

const app = new App({ name: 'Skill Cards', version: '1.0.0' }, {});
const TogglePaneResultSchema = z.object({ isError: z.boolean().optional() }).passthrough();

const state: {
  data: SkillsPayload | null;
  query: string;
  category: string;
  source: string;
  onlyMultiCopy: boolean;
  sort: 'name' | 'mtime' | 'size' | 'dup';
  selectedName: string | null;
  detailCache: Map<string, SkillDetailPayload>;
  showFullMd: boolean;
  refreshing: boolean;
  canMessage: boolean;
  canUpdateContext: boolean;
  canCallTools: boolean;
} = {
  data: null,
  query: '',
  category: 'ALL',
  source: 'ALL',
  onlyMultiCopy: false,
  sort: 'name',
  selectedName: null,
  detailCache: new Map(),
  showFullMd: false,
  refreshing: false,
  canMessage: false,
  canUpdateContext: false,
  canCallTools: false,
};

const $ = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtDate(ms?: number): string {
  if (!ms) return '-';
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function fmtBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(2)} MB`;
}

let toastTimer: number | null = null;
function showToast(msg: string): void {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t.classList.remove('show'), 2100);
}

async function copyText(text: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`已复制 ${label}`);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(`已复制 ${label}`);
    } catch {
      showToast('复制失败，请手动选中复制');
    }
    document.body.removeChild(ta);
  }
}

function applyThemeFromContext(ctx: any): void {
  if (!ctx) return;
  if (ctx.theme) {
    applyDocumentTheme(ctx.theme);
    document.documentElement.setAttribute('data-theme', ctx.theme);
  }
  if (ctx.styles?.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
}

function applyCapabilities(): void {
  const caps = app.getHostCapabilities() as Record<string, unknown> | undefined;
  state.canCallTools = Boolean(caps?.serverTools);
  state.canMessage = Boolean(caps?.message);
  state.canUpdateContext = Boolean(caps?.updateModelContext);

  $('btn-ai-classify').style.display = state.canMessage ? 'inline-flex' : 'none';
  $('btn-refresh').style.display = state.canCallTools ? 'inline-flex' : 'none';
  $('toggle-builtin').style.display = state.canCallTools ? 'inline-flex' : 'none';
  $('toggle-other').style.display = state.canCallTools ? 'inline-flex' : 'none';
}

function setData(payload: SkillsPayload, applyInitialFilters = false): void {
  state.data = payload;
  state.detailCache.clear();

  if (applyInitialFilters && payload.initialFilters) {
    if (payload.initialFilters.query) {
      state.query = payload.initialFilters.query;
      ($<HTMLInputElement>('search-input')).value = state.query;
      $('search-wrap').classList.toggle('has-val', Boolean(state.query));
    }
    if (payload.initialFilters.category) state.category = payload.initialFilters.category;
    if (payload.initialFilters.source) state.source = payload.initialFilters.source;
  }

  // Ensure selected category/source still exist after refresh
  if (state.category !== 'ALL' && !payload.categories.some((c) => c.name === state.category)) {
    state.category = 'ALL';
  }
  if (state.source !== 'ALL' && !payload.sources.some((s) => s.id === state.source)) {
    state.source = 'ALL';
  }

  $('loading-box').style.display = 'none';
  $('card-grid').style.display = 'grid';
  $('page-foot').style.display = 'flex';

  renderHeader();
  renderTabs();
  renderSources();
  renderGrid();
  renderFooter();

  if (state.selectedName) {
    const stillExists = payload.skills.some((s) => s.name === state.selectedName);
    if (stillExists) void openDrawer(state.selectedName);
    else closeDrawer();
  }
}

function renderHeader(): void {
  const d = state.data;
  if (!d) return;

  $('live-time').textContent = `${d.total} 技能 · ${d.generatedLocal.slice(11)}`;

  const modePill = $('mode-pill');
  modePill.style.display = 'inline-flex';
  modePill.textContent =
    d.classificationMode === 'ai-realtime'
      ? 'AI 实时归类'
      : d.classificationMode === 'ai-cached'
        ? 'AI 分类缓存'
        : '动态聚类';

  $('toggle-builtin').classList.toggle('active', d.scanOptions.includeBuiltin);
  $('toggle-other').classList.toggle('active', d.scanOptions.includeOtherAgents);

  const dupBtn = $('btn-dup');
  if (d.multiCopyCount > 0) {
    dupBtn.style.display = 'inline-flex';
    dupBtn.textContent = `多副本 ${d.multiCopyCount}${d.diffCopyCount > 0 ? ` · ${d.diffCopyCount} 差异` : ''}`;
    dupBtn.classList.toggle('active', state.onlyMultiCopy);
  } else {
    dupBtn.style.display = 'none';
    state.onlyMultiCopy = false;
  }
}

function renderTabs(): void {
  const d = state.data;
  if (!d) return;
  const el = $('cat-tabs');
  const allBtn = `<button type="button" class="tab-btn${state.category === 'ALL' ? ' active' : ''}" data-cat="ALL">全部 <span>${d.total}</span></button>`;
  const btns = d.categories
    .map((c) => {
      const active = state.category === c.name ? ' active' : '';
      return `<button type="button" class="tab-btn${active}" data-cat="${esc(c.name)}" title="${esc(c.desc || c.name)}"><span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)} <span>${c.count}</span></button>`;
    })
    .join('');
  el.innerHTML = allBtn + btns;
}

function renderSources(): void {
  const d = state.data;
  if (!d) return;
  const el = $('src-strip');
  const allBtn = `<button type="button" class="src-chip${state.source === 'ALL' ? ' active' : ''}" data-src="ALL">全部来源</button>`;
  const btns = d.sources
    .map((s) => {
      const active = state.source === s.id ? ' active' : '';
      return `<button type="button" class="src-chip${active}" data-src="${esc(s.id)}">${esc(s.short)} (${s.count})</button>`;
    })
    .join('');
  el.innerHTML = `<span class="strip-label">来源：</span>${allBtn}${btns}`;
}

function getFiltered(): SkillItem[] {
  const d = state.data;
  if (!d) return [];
  const q = state.query.trim().toLowerCase();

  let list = d.skills.filter((s) => {
    if (state.category !== 'ALL' && s.category !== state.category) return false;
    if (state.source !== 'ALL' && !s.sourceIds.includes(state.source)) return false;
    if (state.onlyMultiCopy && !s.hasMultipleCopies) return false;
    if (q) {
      const hay = [
        s.name,
        s.description,
        s.category,
        s.realPath,
        ...(s.bins || []),
        ...(s.sources || []).map((x) => `${x.shortLabel} ${x.sourceLabel || ''}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  list = [...list];
  if (state.sort === 'mtime') {
    list.sort((a, b) => b.mtime - a.mtime || a.name.localeCompare(b.name));
  } else if (state.sort === 'size') {
    list.sort((a, b) => b.totalBytes - a.totalBytes || a.name.localeCompare(b.name));
  } else if (state.sort === 'dup') {
    list.sort(
      (a, b) =>
        Number(b.copiesDiffer) - Number(a.copiesDiffer) ||
        Number(b.hasMultipleCopies) - Number(a.hasMultipleCopies) ||
        a.name.localeCompare(b.name)
    );
  } else {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }
  return list;
}

function renderGrid(): void {
  const d = state.data;
  if (!d) return;
  const list = getFiltered();
  const grid = $('card-grid');
  const empty = $('empty-state');
  const isFiltered = Boolean(
    state.query || state.category !== 'ALL' || state.source !== 'ALL' || state.onlyMultiCopy
  );

  const catMeta = d.categories.find((c) => c.name === state.category);
  const catHint =
    state.category !== 'ALL' && catMeta?.desc
      ? ` · <span class="cat-desc-hint">${esc(catMeta.desc)}</span>`
      : '';

  $('result-meta').innerHTML = isFiltered
    ? `匹配 ${list.length} / ${d.total} 个 Skill${catHint}`
    : `共加载 ${d.total} 个本地 Skill（来自 ${d.scannedRoots.length} 个目录）`;
  $('reset-btn').style.display = isFiltered ? 'inline-block' : 'none';

  if (!list.length) {
    grid.innerHTML = '';
    grid.style.display = 'none';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  grid.style.display = 'grid';

  grid.innerHTML = list
    .map((s) => {
      const dotColor = d.categoryColorMap[s.category] || '#3b82f6';
      const dupBadge = s.hasMultipleCopies
        ? `<span class="dup-tag${s.copiesDiffer ? ' diff' : ''}">${s.copiesDiffer ? '多副本·差异' : `${s.copyCount} 副本`}</span>`
        : '';
      const srcPills = s.sources
        .map(
          (src, i) =>
            `<span class="mount-pill${i === 0 ? ' primary' : ''}" title="${esc(src.sourceLabel || src.shortLabel)}">${esc(src.shortLabel)}${src.isSymlink ? ' ↗' : ''}</span>`
        )
        .join('');
      const caps: string[] = [];
      if (s.hasScripts) caps.push('<span class="cap-pill">scripts</span>');
      if (s.hasReferences) caps.push('<span class="cap-pill">refs</span>');
      if (s.bins && s.bins.length) caps.push(`<span class="cap-pill">bin:${esc(s.bins[0])}</span>`);

      return `<button type="button" class="card" data-skill="${esc(s.name)}">
        <div class="card-head">
          <div class="card-title-wrap"><span class="dot" style="background:${esc(dotColor)}"></span><span class="card-name">${esc(s.name)}</span></div>
          <div class="card-badges">${dupBadge}<span class="cat-tag">${esc(s.category)}</span></div>
        </div>
        <p class="card-desc">${esc(s.description)}</p>
        <div class="card-sources">${srcPills}</div>
        <div class="card-foot">
          <div class="foot-left"><span>${s.fileCount} 文件</span><span>${fmtBytes(s.totalBytes)}</span>${caps.join('')}</div>
          <span>${fmtDate(s.mtime)}</span>
        </div>
      </button>`;
    })
    .join('');
}

function renderFooter(): void {
  const d = state.data;
  if (!d) return;
  $('roots-list').innerHTML = d.scannedRoots
    .map((r) => `<span class="root-chip">${esc(r.shortLabel)}: ${esc(r.dir)}</span>`)
    .join('');
}

async function openFileInSidePane(absPath: string): Promise<void> {
  const uri = absPath.startsWith('file://') ? absPath : `file://${encodeURI(absPath)}`;
  try {
    const res = await app.request(
      {
        method: 'com.google.antigravity/toggle-aux-pane',
        params: { tabType: 'fileView', uri },
      },
      TogglePaneResultSchema
    );
    if (res && res.isError) {
      await copyText(absPath, '文件路径（当前视图不支持侧边栏直开）');
    } else {
      showToast('已在侧边栏打开 SKILL.md');
    }
  } catch {
    await copyText(absPath, '文件路径（已复制到剪贴板）');
  }
}

async function sendUseSkillMessage(skill: SkillItem): Promise<void> {
  if (!state.canMessage) return;
  try {
    const res = await app.sendMessage({
      role: 'user',
      content: [{ type: 'text', text: `请加载并使用 ${skill.name} skill，告诉我它可以帮我做什么以及如何开始。` }],
    });
    if (res?.isError) showToast('发送消息被宿主拒绝');
    else showToast(`已在对话中发起调用 ${skill.name}`);
  } catch {
    showToast('发送消息失败');
  }
}

async function attachSkillContext(skill: SkillItem): Promise<void> {
  if (!state.canUpdateContext) return;
  try {
    await app.updateModelContext({
      content: [
        {
          type: 'text',
          text: `Selected local skill: ${skill.name}\nSKILL.md path: ${skill.skillMdPathAbs}\nCategory: ${skill.category}\nDescription: ${skill.description}`,
          _meta: {
            'com.google.antigravity/ui': {
              label: `Skill: ${skill.name}`,
              description: skill.description.slice(0, 120),
            },
          },
        } as any,
      ],
    });
    showToast(`已将 ${skill.name} 附加到下条消息上下文`);
  } catch {
    showToast('附加上下文失败');
  }
}

async function triggerAiReclassify(): Promise<void> {
  if (!state.canMessage || !state.data) return;
  const opts = state.data.scanOptions;
  const flags: string[] = [];
  if (opts.includeBuiltin) flags.push('包含内置 Skill');
  if (opts.includeOtherAgents) flags.push('包含 Codex/Cursor Skill');
  const scopeNote = flags.length ? `（${flags.join('、')}）` : '';
  try {
    await app.sendMessage({
      role: 'user',
      content: [
        {
          type: 'text',
          text: `请调用 scan_local_skills 实时扫描我当前的本地 Skill${scopeNote}，按当前技能构成重新做一次语义归类，然后调用 open_skill_cards 刷新面板分类。`,
        },
      ],
    });
    showToast('已请求对话 Agent 实时重新归类');
  } catch {
    showToast('发起重新归类失败');
  }
}

async function refreshLive(overrideOpts?: Partial<SkillsPayload['scanOptions']>): Promise<void> {
  if (!state.canCallTools || state.refreshing) return;
  const currOpts = state.data?.scanOptions || { cwd: '', includeBuiltin: false, includeOtherAgents: false };
  const nextOpts = { ...currOpts, ...(overrideOpts || {}) };

  state.refreshing = true;
  ($<HTMLButtonElement>('btn-refresh')).disabled = true;
  $('refresh-icon').classList.add('spin');

  try {
    const res = await app.callServerTool({
      name: 'app_refresh_skills',
      arguments: nextOpts,
    });
    if (res.isError) {
      showToast('刷新扫描失败');
    } else if (res.structuredContent) {
      setData(res.structuredContent as unknown as SkillsPayload, false);
      showToast(`已实时刷新 · 共 ${(res.structuredContent as any).total} 个 Skill`);
    }
  } catch {
    showToast('刷新调用异常');
  } finally {
    state.refreshing = false;
    ($<HTMLButtonElement>('btn-refresh')).disabled = false;
    $('refresh-icon').classList.remove('spin');
  }
}

async function saveCategoryChange(skillName: string, newCat: string): Promise<void> {
  if (!state.canCallTools || !state.data) return;
  const trimmed = newCat.trim();
  if (!trimmed) {
    showToast('分类名不能为空');
    return;
  }
  try {
    const res = await app.callServerTool({
      name: 'app_update_skill_category',
      arguments: {
        name: skillName,
        category: trimmed,
        ...state.data.scanOptions,
      },
    });
    if (res.isError) {
      showToast('保存分类失败');
    } else if (res.structuredContent) {
      setData(res.structuredContent as unknown as SkillsPayload, false);
      showToast(`已将 ${skillName} 移至「${trimmed}」`);
    }
  } catch {
    showToast('保存分类异常');
  }
}

function renderDrawerContent(skill: SkillItem, detail: SkillDetailPayload | null, loadingDetail: boolean): void {
  const d = state.data!;
  const dotColor = d.categoryColorMap[skill.category] || '#3b82f6';
  $('drawer-title').textContent = skill.name;

  const subTags = [
    `<span class="cat-tag"><span class="dot" style="background:${esc(dotColor)};display:inline-block;margin-right:5px"></span>${esc(skill.category)}</span>`,
    skill.version ? `<span class="cat-tag">v${esc(skill.version)}</span>` : '',
    skill.bins?.length ? `<span class="cat-tag">CLI: ${esc(skill.bins.join(', '))}</span>` : '',
    skill.hasMultipleCopies
      ? `<span class="dup-tag${skill.copiesDiffer ? ' diff' : ''}">${skill.copiesDiffer ? `${skill.copyCount} 个差异副本` : `${skill.copyCount} 个一致副本`}</span>`
      : '',
  ]
    .filter(Boolean)
    .join('');
  $('drawer-sub').innerHTML = subTags;

  const copiesHtml = skill.copies
    .map((c) => {
      const statusBadge = c.isPrimary
        ? `<span class="mount-pill primary">生效中 · 优先级 #${c.rank}</span>`
        : `<span class="dup-tag${c.differsFromPrimary ? ' diff' : ''}">次级副本 #${c.rank} · ${c.differsFromPrimary ? '内容有差异' : '与主副本一致'}</span>`;
      const mountsHtml = c.mounts
        .map(
          (m) =>
            `<div class="mount-line">• [${esc(m.shortLabel)}] ${esc(m.mountPath || '')}${m.isSymlink ? ` ↗ ${esc(m.symlinkTarget || '')}` : ' (实体目录)'}</div>`
        )
        .join('');
      return `<div class="copy-box${c.isPrimary ? ' primary' : ''}">
        <div class="copy-head">${statusBadge}<span>${c.fileCount} 文件 · ${fmtBytes(c.totalBytes)} · ${fmtDate(c.mtime)}</span></div>
        <div class="mono-path">真实目录：${esc(c.realPath)}</div>
        ${mountsHtml}
      </div>`;
    })
    .join('');

  const catOptions = d.categories
    .map((c) => `<option value="${esc(c.name)}"${c.name === skill.category ? ' selected' : ''}>${esc(c.name)}</option>`)
    .join('');

  let mdSectionHtml = '<div class="md-pre">正在按需读取完整 SKILL.md 与文件树…</div>';
  let filesSectionHtml = '<div class="files-list">加载中…</div>';

  if (detail && !loadingDetail) {
    const headingsHtml = detail.headings.length
      ? `<div class="headings-row">${detail.headings.map((h) => `<span class="h-pill">${esc(h)}</span>`).join('')}</div>`
      : '';
    const mdText = state.showFullMd ? detail.fullBody : detail.excerpt;
    const toggleLabel = state.showFullMd ? '切回摘要' : '展开全文';
    mdSectionHtml = `
      <div class="sec-title">
        <span>SKILL.md ${state.showFullMd ? '完整正文' : '摘要预览'}</span>
        <button type="button" class="btn" id="btn-toggle-md" style="height:24px;padding:0 8px">${toggleLabel}</button>
      </div>
      ${headingsHtml}
      <pre class="md-pre">${esc(mdText || '（正文为空）')}</pre>
    `;

    const fileRows = detail.files
      .map((f) => `<div class="file-row"><span>${esc(f.rel)}</span><span class="file-size">${fmtBytes(f.bytes)}</span></div>`)
      .join('');
    filesSectionHtml = `
      <div class="sec-title"><span>目录文件清单（共 ${detail.fileCount} 个文件${detail.fileCount > detail.files.length ? `，展示前 ${detail.files.length} 项` : ''}）</span></div>
      <div class="files-list">${fileRows || '<div class="file-row">无文件</div>'}</div>
    `;
  } else {
    mdSectionHtml = `<div class="sec-title"><span>SKILL.md 预览</span></div>${mdSectionHtml}`;
    filesSectionHtml = `<div class="sec-title"><span>目录文件清单（共 ${skill.fileCount} 个文件）</span></div>${filesSectionHtml}`;
  }

  $('drawer-body').innerHTML = `
    <div class="actions-row">
      ${state.canMessage ? '<button type="button" class="btn btn-primary" id="act-use">在对话中使用</button>' : ''}
      ${state.canUpdateContext ? '<button type="button" class="btn" id="act-ctx">附为下条上下文</button>' : ''}
      <button type="button" class="btn" id="act-open-file">打开 SKILL.md</button>
      <button type="button" class="btn" id="act-copy-prompt">复制调用词</button>
      <button type="button" class="btn" id="act-copy-path">复制路径</button>
    </div>

    <section>
      <h2 class="sec-title"><span>简介</span></h2>
      <p class="full-desc">${esc(skill.description)}</p>
    </section>

    ${
      state.canCallTools
        ? `<section>
      <h2 class="sec-title"><span>调整分类（自动持久化）</span></h2>
      <div class="cat-edit-row">
        <select id="cat-select" class="select-ctrl" style="height:30px;flex:1 1 130px">${catOptions}</select>
        <input id="cat-custom" class="cat-input" type="text" placeholder="或输入新分类名…" />
        <button type="button" class="btn" id="btn-save-cat">保存</button>
      </div>
    </section>`
        : ''
    }

    <section>
      <h2 class="sec-title"><span>来源与副本（${skill.copyCount} 份物理目录）</span></h2>
      ${copiesHtml}
    </section>

    <section>${mdSectionHtml}</section>
    <section>${filesSectionHtml}</section>
  `;

  if ($('act-use')) $('act-use').onclick = () => void sendUseSkillMessage(skill);
  if ($('act-ctx')) $('act-ctx').onclick = () => void attachSkillContext(skill);
  $('act-open-file').onclick = () => void openFileInSidePane(skill.skillMdPathAbs);
  $('act-copy-prompt').onclick = () => void copyText(`请使用 ${skill.name} skill `, '调用提示词');
  $('act-copy-path').onclick = () => void copyText(skill.skillMdPathAbs, 'SKILL.md 路径');

  if ($('btn-save-cat')) {
    $('btn-save-cat').onclick = () => {
      const customVal = ($<HTMLInputElement>('cat-custom')).value.trim();
      const selectVal = ($<HTMLSelectElement>('cat-select')).value;
      void saveCategoryChange(skill.name, customVal || selectVal);
    };
  }
  if ($('btn-toggle-md')) {
    $('btn-toggle-md').onclick = () => {
      state.showFullMd = !state.showFullMd;
      renderDrawerContent(skill, detail, false);
    };
  }
}

async function openDrawer(skillName: string): Promise<void> {
  const d = state.data;
  if (!d) return;
  const skill = d.skills.find((x) => x.name === skillName);
  if (!skill) return;

  state.selectedName = skill.name;
  state.showFullMd = false;

  const cached = state.detailCache.get(skill.name) || null;
  renderDrawerContent(skill, cached, !cached && state.canCallTools);

  $('drawer-backdrop').classList.add('open');
  $('drawer').classList.add('open');
  $('drawer-close').focus();

  if (!cached && state.canCallTools) {
    try {
      const res = await app.callServerTool({
        name: 'app_get_skill_detail',
        arguments: {
          name: skill.name,
          ...d.scanOptions,
        },
      });
      if (!res.isError && res.structuredContent) {
        const detail = res.structuredContent as unknown as SkillDetailPayload;
        state.detailCache.set(skill.name, detail);
        if (state.selectedName === skill.name) {
          renderDrawerContent(skill, detail, false);
        }
      }
    } catch {
      if (state.selectedName === skill.name) {
        showToast('读取 SKILL.md 详情失败');
      }
    }
  }
}

function closeDrawer(): void {
  state.selectedName = null;
  $('drawer-backdrop').classList.remove('open');
  $('drawer').classList.remove('open');
}

function resetFilters(): void {
  state.query = '';
  state.category = 'ALL';
  state.source = 'ALL';
  state.onlyMultiCopy = false;
  ($<HTMLInputElement>('search-input')).value = '';
  $('search-wrap').classList.remove('has-val');
  renderHeader();
  renderTabs();
  renderSources();
  renderGrid();
}

// Wire DOM events
$('search-input').addEventListener('input', (e) => {
  state.query = (e.target as HTMLInputElement).value;
  $('search-wrap').classList.toggle('has-val', Boolean(state.query));
  renderGrid();
});
$('clear-search').addEventListener('click', () => {
  state.query = '';
  ($<HTMLInputElement>('search-input')).value = '';
  $('search-wrap').classList.remove('has-val');
  $('search-input').focus();
  renderGrid();
});
$('sort-select').addEventListener('change', (e) => {
  state.sort = (e.target as HTMLSelectElement).value as typeof state.sort;
  renderGrid();
});
$('cat-tabs').addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest('[data-cat]');
  if (!btn) return;
  state.category = btn.getAttribute('data-cat') || 'ALL';
  renderTabs();
  renderGrid();
});
$('src-strip').addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest('[data-src]');
  if (!btn) return;
  state.source = btn.getAttribute('data-src') || 'ALL';
  renderSources();
  renderGrid();
});
$('btn-dup').addEventListener('click', () => {
  state.onlyMultiCopy = !state.onlyMultiCopy;
  renderHeader();
  renderGrid();
});
$('btn-refresh').addEventListener('click', () => void refreshLive());
$('toggle-builtin').addEventListener('click', () => {
  if (!state.data) return;
  void refreshLive({ includeBuiltin: !state.data.scanOptions.includeBuiltin });
});
$('toggle-other').addEventListener('click', () => {
  if (!state.data) return;
  void refreshLive({ includeOtherAgents: !state.data.scanOptions.includeOtherAgents });
});
$('btn-ai-classify').addEventListener('click', () => void triggerAiReclassify());
$('card-grid').addEventListener('click', (e) => {
  const card = (e.target as HTMLElement).closest('[data-skill]');
  const name = card?.getAttribute('data-skill');
  if (name) void openDrawer(name);
});
$('reset-btn').addEventListener('click', resetFilters);
$('empty-reset').addEventListener('click', resetFilters);
$('drawer-backdrop').addEventListener('click', closeDrawer);
$('drawer-close').addEventListener('click', closeDrawer);
$('filter-toggle').addEventListener('click', () => {
  const strip = $('src-strip');
  const collapsed = strip.classList.toggle('collapsed');
  $('filter-toggle').setAttribute('aria-expanded', String(!collapsed));
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.selectedName) closeDrawer();
    else if (state.query) {
      state.query = '';
      ($<HTMLInputElement>('search-input')).value = '';
      $('search-wrap').classList.remove('has-val');
      renderGrid();
    }
  } else if (e.key === '/' && document.activeElement !== $('search-input') && !state.selectedName) {
    e.preventDefault();
    $('search-input').focus();
  }
});

// Register ALL MCP App handlers BEFORE app.connect()
app.ontoolinput = () => {
  if (!state.data) {
    $('loading-box').style.display = 'block';
    $('loading-box').textContent = '正在实时扫描本地 Skill 目录…';
  }
};

app.ontoolresult = (result) => {
  if (result.isError) {
    $('loading-box').style.display = 'block';
    $('loading-box').textContent = '扫描本地 Skill 失败，请点击右上角「刷新」重试。';
    return;
  }
  if (result.structuredContent) {
    setData(result.structuredContent as unknown as SkillsPayload, true);
  }
};

app.ontoolcancelled = () => {
  if (!state.data) {
    $('loading-box').style.display = 'block';
    $('loading-box').textContent = '已取消本次扫描，可点击右上角「刷新」重新加载。';
  }
};

app.onhostcontextchanged = (ctx) => {
  applyThemeFromContext(ctx);
};

async function boot(): Promise<void> {
  await app.connect();
  applyThemeFromContext(app.getHostContext());
  applyCapabilities();

  // Safety fallback: if opened without an incoming toolresult (e.g. direct reload), pull live data
  window.setTimeout(() => {
    if (!state.data && state.canCallTools) {
      void refreshLive();
    }
  }, 450);
}

boot().catch((err) => {
  $('loading-box').style.display = 'block';
  $('loading-box').textContent = `连接宿主失败：${String(err?.message || err)}`;
});
