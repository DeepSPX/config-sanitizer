/**
 * 右侧高亮视图渲染：行号 + 逐字符着色 + 换行符标记。
 */
import { LINE_ENDING_META } from './rules.js';
import { t } from './i18n.js';

const termLength = (term) => (term === 'crlf' ? 2 : term === 'lf' || term === 'cr' ? 1 : 0);

export function render(viewEl, result) {
  const byIndex = new Map();
  for (const f of result.findings) byIndex.set(f.index, f);

  const frag = document.createDocumentFragment();
  let globalIndex = 0;

  result.lines.forEach((line, lineNo) => {
    const row = document.createElement('div');
    row.className = 'line';

    const num = document.createElement('span');
    num.className = 'line-number';
    num.textContent = lineNo + 1;
    row.appendChild(num);

    const code = document.createElement('code');
    code.className = 'line-content';

    let i = 0;
    while (i < line.content.length) {
      const cp = line.content.codePointAt(i);
      const width = cp > 0xFFFF ? 2 : 1;
      const finding = byIndex.get(globalIndex + i);

      if (finding) {
        const span = document.createElement('span');
        span.className = 'badge ' + finding.category;
        span.textContent = finding.display;
        span.dataset.name = finding.name;
        span.dataset.cp = 'U+' + finding.codePoint.toString(16).toUpperCase().padStart(4, '0');
        span.dataset.hint = finding.hint;
        code.appendChild(span);
      } else {
        code.appendChild(document.createTextNode(line.content.slice(i, i + width)));
      }
      i += width;
    }

    // 仅在混用时标出换行符
    if (line.term && result.mixed) {
      const meta = LINE_ENDING_META[line.term];
      const span = document.createElement('span');
      span.className = 'badge line-ending ' + line.term;
      span.textContent = meta.display;
      span.dataset.name = t('le.' + line.term);
      span.dataset.cp = meta.cp;
      span.dataset.hint = t('le.' + line.term + '.hint');
      code.appendChild(span);
    }

    row.appendChild(code);
    frag.appendChild(row);

    globalIndex += line.content.length + termLength(line.term);
  });

  viewEl.replaceChildren(frag);
}
