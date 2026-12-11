/**
 * 应用入口：状态管理、事件绑定、统计摘要、主题切换、Tooltip 与 Toast。
 */
import { CATEGORY_META, RULES } from './rules.js';
import { detect } from './detector.js';
import { cleanText } from './cleaner.js';
import { render } from './renderer.js';
import { SAMPLE_TEXT } from './sample.js';

const inputEl = document.getElementById('input');
const viewEl = document.getElementById('view');
const statsEl = document.getElementById('stats');
const rulesEl = document.getElementById('rules');
const tooltipEl = document.getElementById('tooltip');
const toastEl = document.getElementById('toast');
const themeBtn = document.getElementById('theme-toggle');
const aboutToggle = document.getElementById('about-toggle');
const aboutModal = document.getElementById('about-modal');
const aboutClose = document.getElementById('about-close');
const aboutBackdrop = aboutModal.querySelector('.modal-backdrop');

const enabled = {};
for (const r of RULES) enabled[r.id] = r.default;

// ---- 规则复选框 ----
function buildRules() {
  const frag = document.createDocumentFragment();
  for (const r of RULES) {
    const label = document.createElement('label');
    label.className = 'rule';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = r.default;
    cb.addEventListener('change', () => { enabled[r.id] = cb.checked; });

    const span = document.createElement('span');
    span.textContent = r.label;
    span.title = r.hint;

    label.append(cb, span);
    frag.appendChild(label);
  }
  rulesEl.appendChild(frag);
}

// ---- 统计摘要 ----
function makeStat(colorVar, label, value, extraClass = '') {
  const el = document.createElement('span');
  el.className = 'stat ' + extraClass;

  const dot = document.createElement('span');
  dot.className = 'swatch';
  dot.style.background = `var(${colorVar})`;

  const l = document.createElement('span');
  l.className = 'stat-label';
  l.textContent = label;

  const v = document.createElement('span');
  v.className = 'stat-value';
  v.textContent = value;

  el.append(dot, l, v);
  return el;
}

function renderStats(summary, lineStats, mixed) {
  const frag = document.createDocumentFragment();
  let total = 0;

  for (const [id, meta] of Object.entries(CATEGORY_META)) {
    const count = summary[id] || 0;
    total += count;
    frag.appendChild(makeStat(meta.colorVar, meta.label, count));
  }

  const leCount = lineStats.crlf + lineStats.lf + lineStats.cr;
  if (leCount > 0) {
    const label = mixed
      ? `混合换行 CRLF×${lineStats.crlf} LF×${lineStats.lf} CR×${lineStats.cr}`
      : `换行统一 (${lineStats.crlf ? 'CRLF' : lineStats.lf ? 'LF' : 'CR'}×${leCount})`;
    frag.appendChild(makeStat('--hl-line-ending', label, mixed ? '⚠ 混用' : '✓', mixed ? 'stat-danger' : 'stat-ok'));
    if (mixed) total += leCount;
  }

  const t = document.createElement('span');
  t.className = 'stat stat-total';
  t.textContent = `共 ${total} 处异常`;
  frag.appendChild(t);

  statsEl.replaceChildren(frag);
}

// ---- 更新视图与统计 ----
function update() {
  const result = detect(inputEl.value);
  render(viewEl, result);
  renderStats(result.summary, result.lineStats, result.mixed);
}

// ---- 复制到剪贴板（带兜底） ----
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) { /* 回退 */ }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

// ---- Toast ----
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2200);
}

// ---- Tooltip ----
function showTooltip(badge) {
  tooltipEl.replaceChildren();
  const rows = [
    ['tt-name', badge.dataset.name],
    ['tt-cp', badge.dataset.cp],
    ['tt-hint', badge.dataset.hint],
  ];
  for (const [cls, val] of rows) {
    if (!val) continue;
    const div = document.createElement('div');
    div.className = cls;
    div.textContent = val;
    tooltipEl.appendChild(div);
  }

  tooltipEl.hidden = false;
  const rect = badge.getBoundingClientRect();
  const tt = tooltipEl.getBoundingClientRect();

  let left = rect.left + rect.width / 2 - tt.width / 2;
  let top = rect.top - tt.height - 8;
  if (top < 4) top = rect.bottom + 8;
  left = Math.max(4, Math.min(left, window.innerWidth - tt.width - 4));

  tooltipEl.style.left = `${left}px`;
  tooltipEl.style.top = `${top}px`;
}

function hideTooltip() {
  tooltipEl.hidden = true;
}

// ---- 主题 ----
const THEME_KEY = 'cs-theme';
const mq = window.matchMedia('(prefers-color-scheme: dark)');
let themeMode = localStorage.getItem(THEME_KEY) || 'auto';

function applyTheme() {
  const dark = themeMode === 'dark' || (themeMode === 'auto' && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';

  const base = { auto: '跟随系统', light: '浅色', dark: '深色' }[themeMode];
  const suffix = themeMode === 'auto' ? (dark ? '（当前深色）' : '（当前浅色）') : '';
  themeBtn.textContent = `主题：${base}${suffix}`;
}

// ---- 关于弹窗 ----
function openAbout() { aboutModal.hidden = false; }
function closeAbout() { aboutModal.hidden = true; }

// ---- 初始化 ----
let debounceTimer;

function init() {
  buildRules();
  applyTheme();

  inputEl.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(update, 150);
  });

  document.getElementById('btn-sample').addEventListener('click', () => {
    inputEl.value = SAMPLE_TEXT;
    update();
  });

  document.getElementById('btn-clean').addEventListener('click', () => {
    const cleaned = cleanText(inputEl.value, enabled);
    if (cleaned === inputEl.value) {
      showToast('未发现需要清理的异常字符');
    } else {
      inputEl.value = cleaned;
      update();
      showToast('已按勾选规则完成清洗');
    }
  });

  document.getElementById('btn-copy').addEventListener('click', async () => {
    const ok = await copyText(cleanText(inputEl.value, enabled));
    showToast(ok ? '已复制干净文本' : '复制失败，请手动复制');
  });

  themeBtn.addEventListener('click', () => {
    themeMode = themeMode === 'auto' ? 'light' : themeMode === 'light' ? 'dark' : 'auto';
    localStorage.setItem(THEME_KEY, themeMode);
    applyTheme();
  });
  mq.addEventListener('change', applyTheme);

  // 关于弹窗开关
  aboutToggle.addEventListener('click', openAbout);
  aboutClose.addEventListener('click', closeAbout);
  aboutBackdrop.addEventListener('click', closeAbout);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !aboutModal.hidden) closeAbout();
  });

  viewEl.addEventListener('mouseover', (e) => {
    const badge = e.target.closest('.badge');
    if (badge) showTooltip(badge);
  });
  viewEl.addEventListener('mouseout', (e) => {
    if (e.target.closest('.badge')) hideTooltip();
  });

  inputEl.value = SAMPLE_TEXT;
  update();
}

init();

