/**
 * 应用入口：状态管理、事件绑定、统计摘要、主题切换、Tooltip 与 Toast。
 */
import { CATEGORY_META, RULES } from './rules.js';
import { detect } from './detector.js';
import { cleanText } from './cleaner.js';
import { render } from './renderer.js';
import { getSampleText } from './sample.js';
import { LANGUAGES, t, applyI18n, setLang, getLang } from './i18n.js';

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
const langToggle = document.getElementById('lang-toggle');
const langMenu = document.getElementById('lang-menu');
const langCurrent = document.getElementById('lang-current');

const enabled = {};
for (const r of RULES) enabled[r.id] = r.default;

// ---- 规则复选框 ----
function buildRules() {
  rulesEl.replaceChildren();
  const frag = document.createDocumentFragment();
  for (const r of RULES) {
    const label = document.createElement('label');
    label.className = 'rule';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = enabled[r.id];
    cb.addEventListener('change', () => { enabled[r.id] = cb.checked; });

    const span = document.createElement('span');
    span.textContent = t('rule.' + r.id);
    span.title = t('rule.' + r.id + '.hint');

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
    frag.appendChild(makeStat(meta.colorVar, t('cat.' + id), count));
  }

  const leCount = lineStats.crlf + lineStats.lf + lineStats.cr;
  if (leCount > 0) {
    const type = lineStats.crlf ? 'CRLF' : lineStats.lf ? 'LF' : 'CR';
    const label = mixed
      ? t('stats.mixed', lineStats.crlf, lineStats.lf, lineStats.cr)
      : t('stats.unified', type, leCount);
    frag.appendChild(makeStat('--hl-line-ending', label, mixed ? t('stats.warnMixed') : t('stats.ok'), mixed ? 'stat-danger' : 'stat-ok'));
    if (mixed) total += leCount;
  }

  const totalEl = document.createElement('span');
  totalEl.className = 'stat stat-total';
  totalEl.textContent = t('stats.total', total);
  frag.appendChild(totalEl);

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

  const base = { auto: t('theme.follow'), light: t('theme.light'), dark: t('theme.dark') }[themeMode];
  const suffix = themeMode === 'auto' ? (dark ? t('theme.current.dark') : t('theme.current.light')) : '';
  themeBtn.textContent = `${t('theme.label')}: ${base}${suffix ? ' (' + suffix + ')' : ''}`;
}

// ---- 关于弹窗 ----
function openAbout() { aboutModal.hidden = false; }
function closeAbout() { aboutModal.hidden = true; }

// ---- 语言切换 ----
function updateLangCurrent() {
  const code = getLang();
  document.documentElement.lang = code;
  const lang = LANGUAGES.find((l) => l.code === code);
  langCurrent.textContent = lang ? lang.label : code;
  langMenu.querySelectorAll('button[data-lang]').forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === code);
  });
}

function changeLanguage(code) {
  setLang(code);
  applyI18n();
  buildRules();
  updateLangCurrent();
  applyTheme();
  update();
}

function openLangMenu() {
  langMenu.hidden = false;
  langToggle.setAttribute('aria-expanded', 'true');
}

function closeLangMenu() {
  langMenu.hidden = true;
  langToggle.setAttribute('aria-expanded', 'false');
}

// ---- 初始化 ----
let debounceTimer;

function init() {
  applyI18n();
  buildRules();
  applyTheme();
  updateLangCurrent();

  inputEl.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(update, 150);
  });

  document.getElementById('btn-sample').addEventListener('click', () => {
    inputEl.value = getSampleText();
    update();
  });

  document.getElementById('btn-clean').addEventListener('click', () => {
    const cleaned = cleanText(inputEl.value, enabled);
    if (cleaned === inputEl.value) {
      showToast(t('toast.nothing'));
    } else {
      inputEl.value = cleaned;
      update();
      showToast(t('toast.cleaned'));
    }
  });

  document.getElementById('btn-copy').addEventListener('click', async () => {
    const ok = await copyText(cleanText(inputEl.value, enabled));
    showToast(ok ? t('toast.copied') : t('toast.copyFail'));
  });

  themeBtn.addEventListener('click', () => {
    themeMode = themeMode === 'auto' ? 'light' : themeMode === 'light' ? 'dark' : 'auto';
    localStorage.setItem(THEME_KEY, themeMode);
    applyTheme();
  });
  mq.addEventListener('change', applyTheme);

  // 语言菜单开关
  langToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (langMenu.hidden) openLangMenu(); else closeLangMenu();
  });
  langMenu.querySelectorAll('button[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      changeLanguage(btn.dataset.lang);
      closeLangMenu();
    });
  });
  document.addEventListener('click', (e) => {
    if (!langMenu.hidden && !e.target.closest('.lang-switcher')) closeLangMenu();
  });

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

  inputEl.value = getSampleText();
  update();
}

init();

