/**
 * 按勾选规则清洗文本，返回干净结果。
 * enabled: { [ruleId]: boolean }
 */
import { getCharInfo, toHalfwidth } from './rules.js';

export function cleanText(text, enabled) {
  let out = '';
  let i = 0;

  while (i < text.length) {
    const cp = text.codePointAt(i);
    const width = cp > 0xFFFF ? 2 : 1;

    // 换行归一化
    if (cp === 0x0D) { // \r
      if (enabled['line-ending']) {
        out += '\n';
        if (text.charCodeAt(i + 1) === 0x0A) i += 1; // 吞掉 CRLF 中的 \n
      } else {
        out += '\r';
      }
      i += 1;
      continue;
    }
    if (cp === 0x0A) { // \n
      out += '\n';
      i += 1;
      continue;
    }

    const info = getCharInfo(cp);
    if (!info) {
      out += String.fromCodePoint(cp);
      i += width;
      continue;
    }

    switch (info.category) {
      case 'zero-width':
      case 'control':
        out += enabled[info.category] ? '' : String.fromCodePoint(cp);
        break;
      case 'whitespace':
        out += enabled.whitespace ? ' ' : String.fromCodePoint(cp);
        break;
      case 'tab':
        out += enabled.tab ? '  ' : String.fromCodePoint(cp);
        break;
      case 'fullwidth': {
        const half = toHalfwidth(cp);
        out += enabled.fullwidth && half ? half : String.fromCodePoint(cp);
        break;
      }
      default:
        out += String.fromCodePoint(cp);
    }
    i += width;
  }

  return out;
}
