/**
 * 字符分类定义与清洗映射表
 * 所有逻辑在浏览器本地运行，不上传任何数据。
 */

export const CATEGORY_META = {
  'zero-width': { label: '零宽字符与 BOM', colorVar: '--hl-zero-width-fg', hint: '不可见的零宽字符，可能改变字符串内容、绕过过滤或导致键名/密码不一致。' },
  'whitespace':  { label: '非常规空白符', colorVar: '--hl-whitespace-fg', hint: '视觉上像普通空格，但不是普通空格，可能破坏缩进或导致匹配失败。' },
  'tab':         { label: '制表符 Tab', colorVar: '--hl-tab-fg', hint: 'YAML 等对缩进敏感的语言中，Tab 极易导致语法报错。' },
  'fullwidth':   { label: '全角标点与弯引号', colorVar: '--hl-fullwidth-fg', hint: '全角标点与半角标点在代码/配置中含义不同，会引发解析错误或键名不匹配。' },
  'control':     { label: '不可见控制字符', colorVar: '--hl-control-fg', hint: '可能干扰解析器、破坏语法结构或隐藏恶意内容。' },
};

export const LINE_ENDING_META = {
  crlf: { name: 'CRLF 换行 (\\r\\n)', cp: 'U+000D U+000A', display: '␍␊', hint: 'Windows 风格换行，与 LF 混用会导致 diff 噪声与兼容性问题。' },
  lf:   { name: 'LF 换行 (\\n)', cp: 'U+000A', display: '␊', hint: 'Unix 风格换行，与 CRLF 混用会导致 diff 噪声与兼容性问题。' },
  cr:   { name: '孤立 CR 换行 (\\r)', cp: 'U+000D', display: '␍', hint: '非常规换行，多数解析器不识别，可能导致整行丢失。' },
};

export const RULES = [
  { id: 'zero-width', label: '移除零宽字符与 BOM', hint: '删除所有零宽字符与 BOM。', default: true },
  { id: 'whitespace',  label: '非常规空白转普通空格', hint: 'NBSP、全角空格等转为半角空格 U+0020。', default: true },
  { id: 'tab',         label: 'Tab 转 2 个空格', hint: '制表符替换为两个半角空格。', default: true },
  { id: 'fullwidth',   label: '全角标点/弯引号转半角', hint: '全角标点与弯引号转为对应半角字符。', default: true },
  { id: 'control',     label: '移除不可见控制字符', hint: '删除除换行外的控制字符。', default: true },
  { id: 'line-ending', label: '统一为 LF 换行', hint: 'CRLF 与孤立 CR 统一转为 LF。', default: true },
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
  [0x00A0, '不间断空格 NO-BREAK SPACE (NBSP)'],
  [0x3000, '全角空格 IDEOGRAPHIC SPACE'],
  [0x1680, '欧甘文空格 OGHAM SPACE MARK'],
  [0x2000, 'EN 空铅 EN QUAD'],
  [0x2001, 'EM 空铅 EM QUAD'],
  [0x2002, 'EN 空格 EN SPACE'],
  [0x2003, 'EM 空格 EM SPACE'],
  [0x2004, '三分之一 EM 空格 THREE-PER-EM SPACE'],
  [0x2005, '四分之一 EM 空格 FOUR-PER-EM SPACE'],
  [0x2006, '六分之一 EM 空格 SIX-PER-EM SPACE'],
  [0x2007, '数字空格 FIGURE SPACE'],
  [0x2008, '标点空格 PUNCTUATION SPACE'],
  [0x2009, '细空格 THIN SPACE'],
  [0x200A, '发丝空格 HAIR SPACE'],
  [0x202F, '窄不间断空格 NARROW NO-BREAK SPACE'],
  [0x205F, '中等数学空格 MEDIUM MATHEMATICAL SPACE'],
  [0x2028, '行分隔符 LINE SEPARATOR'],
  [0x2029, '段分隔符 PARAGRAPH SEPARATOR'],
];

const PUNCT = [
  [0x2018, '左单弯引号 ‘'], [0x2019, '右单弯引号 ’'], [0x201A, '低位单弯引号 ‚'],
  [0x201C, '左双弯引号 “'], [0x201D, '右双弯引号 ”'], [0x201E, '低位双弯引号 „'],
  [0x2010, '连字号 ‐'], [0x2011, '不换行连字号 ‑'], [0x2012, '数字连字号 ‒'],
  [0x2013, '短破折号 – EN DASH'], [0x2014, '长破折号 — EM DASH'], [0x2015, '水平线 ―'],
  [0x2026, '省略号 …'],
  [0x3001, '中文顿号 、'], [0x3002, '中文句号 。'],
  [0x3008, '左书名号 〈'], [0x3009, '右书名号 〉'],
  [0x300A, '左双书名号 《'], [0x300B, '右双书名号 》'],
  [0x300C, '左直角引号 「'], [0x300D, '右直角引号 」'],
  [0x300E, '左双直角引号 『'], [0x300F, '右双直角引号 』'],
  [0x3010, '左黑方括号 【'], [0x3011, '右黑方括号 】'],
  [0x3014, '左龟甲括号 〔'], [0x3015, '右龟甲括号 〕'],
];

const BIDI = [
  [0x061C, '阿拉伯字母标记 ALM'],
  [0x200E, '左至右标记 LRM'], [0x200F, '右至左标记 RLM'],
  [0x202A, '左至右嵌入 LRE'], [0x202B, '右至左嵌入 RLE'], [0x202C, '弹出方向格式 PDF'],
  [0x202D, '左至右覆盖 LRO'], [0x202E, '右至左覆盖 RLO'],
  [0x2066, '左至右隔离 LRI'], [0x2067, '右至左隔离 RLI'],
  [0x2068, '首方向隔离 FSI'], [0x2069, '弹出方向隔离 PDI'],
];

const CHAR_TABLE = (() => {
  const t = new Map();
  const add = (cp, category, name, display, hint) => t.set(cp, { category, name, display, hint });

  add(0x200B, 'zero-width', '零宽空格 ZERO WIDTH SPACE', '·', '可插入标识符或字符串中制造肉眼无法区分的差异，常用于绕过过滤或钓鱼。');
  add(0x200C, 'zero-width', '零宽不连字符 ZERO WIDTH NON-JOINER', '·');
  add(0x200D, 'zero-width', '零宽连字符 ZERO WIDTH JOINER', '·');
  add(0x2060, 'zero-width', '词连接符 WORD JOINER', '·');
  add(0x180E, 'zero-width', '蒙古文元音分隔符 MONGOLIAN VOWEL SEPARATOR', '·');
  add(0xFEFF, 'zero-width', '零宽不换行空格 / BOM', '·', '文件开头为 BOM，中间为零宽不换行空格，可能被工具误处理或造成键名不一致。');
  add(0x0009, 'tab', '制表符 Tab CHARACTER TABULATION', '⇥');

  for (const [cp, name] of WS) add(cp, 'whitespace', name, '␣');
  for (const [cp, name] of PUNCT) add(cp, 'fullwidth', name);

  for (let cp = 0xFF01; cp <= 0xFF5E; cp++) {
    add(cp, 'fullwidth', `全角字符 ${String.fromCharCode(cp)}（半角 ${String.fromCharCode(cp - 0xFEE0)}）`);
  }

  for (let cp = 0x00; cp <= 0x1F; cp++) {
    if (cp === 0x09 || cp === 0x0A || cp === 0x0D) continue;
    add(cp, 'control', `控制字符 ${C0_NAMES[cp]}`, String.fromCharCode(0x2400 + cp));
  }
  add(0x7F, 'control', '删除符 DELETE', '␡');
  for (let cp = 0x80; cp <= 0x9F; cp++) {
    add(cp, 'control', `C1 控制字符 U+00${cp.toString(16).toUpperCase()}`, '▪');
  }
  for (const [cp, name] of BIDI) add(cp, 'control', `双向控制字符 ${name}`, '▪');

  return t;
})();

export function getCharInfo(cp) {
  const info = CHAR_TABLE.get(cp);
  if (!info) return null;
  return {
    category: info.category,
    name: info.name,
    hint: info.hint || CATEGORY_META[info.category].hint,
    display: info.display,
  };
}

