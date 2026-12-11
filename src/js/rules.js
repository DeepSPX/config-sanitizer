/**
 * 字符分类定义与清洗映射表
 * 所有逻辑在浏览器本地运行，不上传任何数据。
 */

export const CATEGORY_META = {
  'zero-width': { colorVar: '--hl-zero-width-fg' },
  'whitespace': { colorVar: '--hl-whitespace-fg' },
  'tab':        { colorVar: '--hl-tab-fg' },
  'fullwidth':  { colorVar: '--hl-fullwidth-fg' },
  'control':    { colorVar: '--hl-control-fg' },
};

export const LINE_ENDING_META = {
  crlf: { name: 'CRLF 换行 (\\r\\n)', cp: 'U+000D U+000A', display: '␍␊', hint: 'Windows 风格换行，与 LF 混用会导致 diff 噪声与兼容性问题。' },
  lf:   { name: 'LF 换行 (\\n)', cp: 'U+000A', display: '␊', hint: 'Unix 风格换行，与 CRLF 混用会导致 diff 噪声与兼容性问题。' },
  cr:   { name: '孤立 CR 换行 (\\r)', cp: 'U+000D', display: '␍', hint: '非常规换行，多数解析器不识别，可能导致整行丢失。' },
};

export const RULES = [
  { id: 'zero-width', default: true },
  { id: 'whitespace', default: true },
  { id: 'tab', default: true },
  { id: 'fullwidth', default: true },
  { id: 'control', default: true },
  { id: 'line-ending', default: true },
];

const PUNCT_TO_HALF = {
  0x2018: "'", 0x2019: "'", 0x201A: "'",
  0x201C: '"', 0x201D: '"', 0x201E: '"',
  0x2010: '-', 0x2011: '-', 0x2012: '-', 0x2013: '-', 0x2014: '-', 0x2015: '-',
  0x2026: '...',
  0x3001: ',', 0x3002: '.',
  0x3008: '<', 0x3009: '>', 0x300A: '<', 0x300B: '>',
  0x300C: '"', 0x300D: '"', 0x300E: "'", 0x300F: "'",
  0x3010: '[', 0x3011: ']', 0x3014: '[', 0x3015: ']',
};

export function toHalfwidth(cp) {
  if (PUNCT_TO_HALF[cp] !== undefined) return PUNCT_TO_HALF[cp];
  if (cp >= 0xFF01 && cp <= 0xFF5E) return String.fromCharCode(cp - 0xFEE0);
  return null;
}

const C0_NAMES = ['空字符 NULL', '标题开始 SOH', '正文开始 STX', '正文结束 ETX', '传输结束 EOT', '查询 ENQ', '确认 ACK', '响铃 BEL', '退格 BS', '水平制表符 TAB', '换行 LF', '垂直制表符 VT', '换页 FF', '回车 CR', '移出 SO', '移入 SI', '数据链路转义 DLE', '设备控制1 DC1', '设备控制2 DC2', '设备控制3 DC3', '设备控制4 DC4', '否认 NAK', '同步空闲 SYN', '块结束 ETB', '取消 CAN', '媒介结束 EM', '替换 SUB', '转义 ESC', '文件分隔符 FS', '组分隔符 GS', '记录分隔符 RS', '单元分隔符 US'];

const WS = [
  [0x00A0, 'char.ws.00A0'],
  [0x3000, 'char.ws.3000'],
  [0x1680, 'char.ws.1680'],
  [0x2000, 'char.ws.2000'],
  [0x2001, 'char.ws.2001'],
  [0x2002, 'char.ws.2002'],
  [0x2003, 'char.ws.2003'],
  [0x2004, 'char.ws.2004'],
  [0x2005, 'char.ws.2005'],
  [0x2006, 'char.ws.2006'],
  [0x2007, 'char.ws.2007'],
  [0x2008, 'char.ws.2008'],
  [0x2009, 'char.ws.2009'],
  [0x200A, 'char.ws.200A'],
  [0x202F, 'char.ws.202F'],
  [0x205F, 'char.ws.205F'],
  [0x2028, 'char.ws.2028'],
  [0x2029, 'char.ws.2029'],
];

const PUNCT = [
  [0x2018, 'char.p.2018'], [0x2019, 'char.p.2019'], [0x201A, 'char.p.201A'],
  [0x201C, 'char.p.201C'], [0x201D, 'char.p.201D'], [0x201E, 'char.p.201E'],
  [0x2010, 'char.p.2010'], [0x2011, 'char.p.2011'], [0x2012, 'char.p.2012'],
  [0x2013, 'char.p.2013'], [0x2014, 'char.p.2014'], [0x2015, 'char.p.2015'],
  [0x2026, 'char.p.2026'],
  [0x3001, 'char.p.3001'], [0x3002, 'char.p.3002'],
  [0x3008, 'char.p.3008'], [0x3009, 'char.p.3009'],
  [0x300A, 'char.p.300A'], [0x300B, 'char.p.300B'],
  [0x300C, 'char.p.300C'], [0x300D, 'char.p.300D'],
  [0x300E, 'char.p.300E'], [0x300F, 'char.p.300F'],
  [0x3010, 'char.p.3010'], [0x3011, 'char.p.3011'],
  [0x3014, 'char.p.3014'], [0x3015, 'char.p.3015'],
];

const BIDI = [
  [0x061C, 'bidi.061C'],
  [0x200E, 'bidi.200E'], [0x200F, 'bidi.200F'],
  [0x202A, 'bidi.202A'], [0x202B, 'bidi.202B'], [0x202C, 'bidi.202C'],
  [0x202D, 'bidi.202D'], [0x202E, 'bidi.202E'],
  [0x2066, 'bidi.2066'], [0x2067, 'bidi.2067'],
  [0x2068, 'bidi.2068'], [0x2069, 'bidi.2069'],
];

const CHAR_TABLE = (() => {
  const t = new Map();
  const add = (cp, category, nameKey, display, nameArgs, hintKey) =>
    t.set(cp, { category, nameKey, display, nameArgs, hintKey });

  add(0x200B, 'zero-width', 'char.200B', '·', null, 'char.200B.hint');
  add(0x200C, 'zero-width', 'char.200C', '·');
  add(0x200D, 'zero-width', 'char.200D', '·');
  add(0x2060, 'zero-width', 'char.2060', '·');
  add(0x180E, 'zero-width', 'char.180E', '·');
  add(0xFEFF, 'zero-width', 'char.FEFF', '·', null, 'char.FEFF.hint');
  add(0x0009, 'tab', 'char.0009', '⇥');

  for (const [cp, key] of WS) add(cp, 'whitespace', key, '␣');
  for (const [cp, key] of PUNCT) add(cp, 'fullwidth', key);
  for (const [cp, key] of BIDI) add(cp, 'control', key, '▪');

  for (let cp = 0xFF01; cp <= 0xFF5E; cp++) {
    add(cp, 'fullwidth', 'name.fullwidthAscii', null, [String.fromCharCode(cp), String.fromCharCode(cp - 0xFEE0)]);
  }

  for (let cp = 0x00; cp <= 0x1F; cp++) {
    if (cp === 0x09 || cp === 0x0A || cp === 0x0D) continue;
    add(cp, 'control', 'c0.' + cp, String.fromCharCode(0x2400 + cp));
  }
  add(0x7F, 'control', 'char.7F', '␡');
  for (let cp = 0x80; cp <= 0x9F; cp++) {
    add(cp, 'control', 'name.c1', '▪', [cp.toString(16).toUpperCase().padStart(4, '0')]);
  }

  return t;
})();

export function getCharInfo(cp) {
  const info = CHAR_TABLE.get(cp);
  if (!info) return null;
  return {
    category: info.category,
    nameKey: info.nameKey,
    nameArgs: info.nameArgs || null,
    hintKey: info.hintKey || null,
    display: info.display,
  };
}

