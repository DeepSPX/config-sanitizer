/**
 * 文本扫描：将输入文本拆分为行，并输出异常字符「发现项」与统计信息。
 */
import { getCharInfo } from './rules.js';
import { t } from './i18n.js';

// 按换行符拆分文本，返回 { lines, stats }
export function splitLines(text) {
  const lines = [];
  const stats = { crlf: 0, lf: 0, cr: 0 };
  let i = 0;
  let start = 0;

  while (i < text.length) {
    const c = text.charCodeAt(i);
    if (c === 0x0D) { // \r
      if (text.charCodeAt(i + 1) === 0x0A) {
        lines.push({ content: text.slice(start, i), term: 'crlf' });
        stats.crlf++;
        i += 2;
      } else {
        lines.push({ content: text.slice(start, i), term: 'cr' });
        stats.cr++;
        i += 1;
      }
      start = i;
    } else if (c === 0x0A) { // \n
      lines.push({ content: text.slice(start, i), term: 'lf' });
      stats.lf++;
      i += 1;
      start = i;
    } else {
      i += 1;
    }
  }

  lines.push({ content: text.slice(start), term: null });
  return { lines, stats };
}

// 检测全部异常字符，返回 findings / summary / lineStats / mixed / lines
export function detect(text) {
  const findings = [];
  const summary = { 'zero-width': 0, whitespace: 0, tab: 0, fullwidth: 0, control: 0 };

  let i = 0;
  while (i < text.length) {
    const cp = text.codePointAt(i);
    const width = cp > 0xFFFF ? 2 : 1;
    const info = getCharInfo(cp);

    if (info && Object.prototype.hasOwnProperty.call(summary, info.category)) {
      let name = info.nameArgs ? t(info.nameKey, ...info.nameArgs) : t(info.nameKey);
      if (cp === 0xFEFF && i === 0) name = t('char.bom');
      const hint = info.hintKey ? t(info.hintKey) : t('cat.' + info.category + '.hint');

      findings.push({
        index: i,
        length: width,
        codePoint: cp,
        category: info.category,
        name,
        hint,
        display: info.display || String.fromCodePoint(cp),
      });
      summary[info.category]++;
    }
    i += width;
  }

  const { lines, stats: lineStats } = splitLines(text);
  const mixed =
    (lineStats.crlf > 0 ? 1 : 0) + (lineStats.lf > 0 ? 1 : 0) + (lineStats.cr > 0 ? 1 : 0) > 1;

  return { findings, summary, lineStats, mixed, lines };
}
