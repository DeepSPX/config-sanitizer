/**
 * 国际化（i18n）：简体中文 / 繁體中文 / English 三语言切换。
 * 所有 UI 文案、字符名称、危害说明、示例文本均集中于此。
 */
export const LANGUAGES = [
  { code: 'zh-CN', label: '简体中文' },
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'en', label: 'English' },
];

const LANG_KEY = 'cs-lang';
const SHORT = { 'zh-CN': 'zh', 'zh-TW': 'tw', 'en': 'en' };

// 根据浏览器首选语言自动检测
function detectBrowserLanguage() {
  const language = (navigator.language || 'en')
    .toLowerCase()
    .replace(/_/g, '-');

  // 非中文浏览器统一使用英文
  if (!language.startsWith('zh')) {
    return 'en';
  }

  // 繁体中文：台湾、香港、澳门，或明确标记为 Hant
  if (
    language.includes('hant') ||
    /^zh-(tw|hk|mo)(-|$)/.test(language)
  ) {
    return 'zh-TW';
  }

  // 其他中文环境默认使用简体中文
  return 'zh-CN';
}

// 初始化语言：优先使用用户之前保存的选择
function getInitialLanguage() {
  const savedLanguage = localStorage.getItem(LANG_KEY);

  // 有有效的历史选择，就保留用户选择
  if (
    savedLanguage &&
    Object.prototype.hasOwnProperty.call(SHORT, savedLanguage)
  ) {
    return savedLanguage;
  }

  // 第一次访问，根据浏览器语言自动选择
  return detectBrowserLanguage();
}

let currentLang = getInitialLanguage();

export function getLang() { return currentLang; }
export function getShortLang() { return SHORT[currentLang] || 'zh'; }

export function setLang(code) {
  if (!SHORT[code]) return;
  currentLang = code;
  localStorage.setItem(LANG_KEY, code);
}

// 词条辅助：L(简体, 繁體, English)
const L = (zh, tw, en) => ({ zh, tw, en });

export function t(key, ...args) {
  const entry = DICT[key];
  if (!entry) return key;
  const short = SHORT[currentLang] || 'zh';
  let str = entry[short] !== undefined ? entry[short] : (entry.zh !== undefined ? entry.zh : key);
  if (args.length) {
    str = str.replace(/\{(\d+)\}/g, (m, i) => (args[+i] !== undefined ? String(args[+i]) : m));
  }
  return str;
}

// 将静态 DOM 文本按当前语言更新
export function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
  });
}

const DICT = {
  // 核心 UI
  'app.title': L('配置文本异常字符检查器', '設定文字異常字元檢查器', 'Config Text Anomaly Checker'),
  'about.button': L('关于本项目', '關於本專案', 'About this project'),
  'lang.title': L('切换语言', '切換語言', 'Switch language'),

  'theme.label': L('主题', '主題', 'Theme'),
  'theme.follow': L('跟随系统', '跟隨系統', 'Follow system'),
  'theme.light': L('浅色', '淺色', 'Light'),
  'theme.dark': L('深色', '深色', 'Dark'),
  'theme.current.dark': L('当前深色', '目前深色', 'currently dark'),
  'theme.current.light': L('当前浅色', '目前淺色', 'currently light'),

  'btn.sample': L('载入测试样本', '載入測試範本', 'Load test sample'),
  'btn.clean': L('一键清除并修复', '一鍵清除並修復', 'Clean & fix'),
  'btn.copy': L('一键复制干净文本', '一鍵複製乾淨文字', 'Copy clean text'),

  'pane.input.title': L('原始文本（粘贴 / 编辑）', '原始文字（貼上 / 編輯）', 'Raw text (paste / edit)'),
  'pane.view.title': L('实时高亮检查视图（悬停查看详情）', '即時高亮檢查檢視（懸停查看詳情）', 'Live highlight view (hover for details)'),
  'input.placeholder': L('在此粘贴配置文本，右侧将实时高亮异常字符…', '在此貼上設定文字，右側將即時高亮異常字元…', 'Paste config text here; anomalies highlight live on the right…'),

  'stats.summary': L('异常统计摘要', '異常統計摘要', 'Anomaly summary'),
  'stats.rules': L('清洗规则', '清理規則', 'Cleaning rules'),
  'stats.total': L('共 {0} 处异常', '共 {0} 處異常', '{0} anomalies'),
  'stats.mixed': L('混合换行 CRLF×{0} LF×{1} CR×{2}', '混合換行 CRLF×{0} LF×{1} CR×{2}', 'Mixed line endings CRLF×{0} LF×{1} CR×{2}'),
  'stats.unified': L('换行统一 ({0}×{1})', '換行統一 ({0}×{1})', 'Uniform line endings ({0}×{1})'),
  'stats.warnMixed': L('⚠ 混用', '⚠ 混用', '⚠ mixed'),
  'stats.ok': L('✓', '✓', '✓'),

  'toast.nothing': L('未发现需要清理的异常字符', '未發現需要清理的異常字元', 'No anomalies to clean'),
  'toast.cleaned': L('已按勾选规则完成清洗', '已按勾選規則完成清理', 'Cleaned per selected rules'),
  'toast.copied': L('已复制干净文本', '已複製乾淨文字', 'Clean text copied'),
  'toast.copyFail': L('复制失败，请手动复制', '複製失敗，請手動複製', 'Copy failed, please copy manually'),

  'about.title': L('关于本项目', '關於本專案', 'About this project'),
  'about.close': L('关闭', '關閉', 'Close'),
  'about.intro.title': L('项目简介', '專案簡介', 'Introduction'),
  'about.intro.text': L('一款纯本地运行的配置文本检查工具，可实时高亮并清除零宽字符、异常空白、全角标点等隐患。', '一款純本機執行的設定文字檢查工具，可即時高亮並清除零寬字元、異常空白、全形標點等隱患。', 'A fully local config-text checker that highlights and removes zero-width characters, unusual whitespace, fullwidth punctuation, and more.'),
  'about.version.title': L('版本更新', '版本更新', 'Version history'),
  'about.v2.1': L('首次打开语言自适应', '首次開啟時自動偵測語言', 'Auto-detect language on first launch'),
  'about.v2.0': L('提供3语言切换', '提供3語言切換', '3-language switching'),
  'about.v1.2': L('新增关于按钮', '新增關於按鈕', 'Added About button'),
  'about.v1.1': L('安全性加固', '安全性強化', 'Security hardening'),
  'about.v1.0': L('初始版本', '初始版本', 'Initial release'),
  'about.author.title': L('作者与日期', '作者與日期', 'Author & date'),
  'about.author': L('作者', '作者', 'Author'),
  'about.date': L('日期', '日期', 'Date'),

  // 分类
  'cat.zero-width': L('零宽字符与 BOM', '零寬字元與 BOM', 'Zero-width chars & BOM'),
  'cat.whitespace': L('非常规空白符', '非常規空白符', 'Unusual whitespace'),
  'cat.tab': L('制表符 Tab', '製表符 Tab', 'Tab'),
  'cat.fullwidth': L('全角标点与弯引号', '全形標點與彎引號', 'Fullwidth punctuation & curly quotes'),
  'cat.control': L('不可见控制字符', '不可見控制字元', 'Invisible control chars'),

  'cat.zero-width.hint': L('不可见的零宽字符，可能改变字符串内容、绕过过滤或导致键名/密码不一致。', '不可見的零寬字元，可能改變字串內容、繞過過濾或導致鍵名/密碼不一致。', 'Invisible zero-width characters that may alter string content, bypass filters, or cause key/password mismatch.'),
  'cat.whitespace.hint': L('视觉上像普通空格，但不是普通空格，可能破坏缩进或导致匹配失败。', '視覺上像普通空格，但不是普通空格，可能破壞縮排或導致比對失敗。', 'Looks like a normal space but is not; may break indentation or cause matching failures.'),
  'cat.tab.hint': L('YAML 等对缩进敏感的语言中，Tab 极易导致语法报错。', 'YAML 等對縮排敏感的語言中，Tab 極易導致語法錯誤。', 'In indentation-sensitive languages like YAML, tabs easily cause syntax errors.'),
  'cat.fullwidth.hint': L('全角标点与半角标点在代码/配置中含义不同，会引发解析错误或键名不匹配。', '全形標點與半形標點在程式碼/設定中意義不同，會引發解析錯誤或鍵名不符。', 'Fullwidth punctuation differs from halfwidth in code/config, causing parse errors or key mismatch.'),
  'cat.control.hint': L('可能干扰解析器、破坏语法结构或隐藏恶意内容。', '可能干擾解析器、破壞語法結構或隱藏惡意內容。', 'May interfere with parsers, break syntax, or hide malicious content.'),

  // 换行符
  'le.crlf': L('CRLF 换行 (\\r\\n)', 'CRLF 換行 (\\r\\n)', 'CRLF line ending (\\r\\n)'),
  'le.lf': L('LF 换行 (\\n)', 'LF 換行 (\\n)', 'LF line ending (\\n)'),
  'le.cr': L('孤立 CR 换行 (\\r)', '孤立 CR 換行 (\\r)', 'Lone CR line ending (\\r)'),
  'le.crlf.hint': L('Windows 风格换行，与 LF 混用会导致 diff 噪声与兼容性问题。', 'Windows 風格換行，與 LF 混用會導致 diff 雜訊與相容性問題。', 'Windows-style line ending; mixing with LF causes diff noise and compatibility issues.'),
  'le.lf.hint': L('Unix 风格换行，与 CRLF 混用会导致 diff 噪声与兼容性问题。', 'Unix 風格換行，與 CRLF 混用會導致 diff 雜訊與相容性問題。', 'Unix-style line ending; mixing with CRLF causes diff noise and compatibility issues.'),
  'le.cr.hint': L('非常规换行，多数解析器不识别，可能导致整行丢失。', '非常規換行，多數解析器無法辨識，可能導致整行遺失。', 'Unconventional line ending; most parsers do not recognize it and may drop the line.'),

  // 清洗规则
  'rule.zero-width': L('移除零宽字符与 BOM', '移除零寬字元與 BOM', 'Remove zero-width chars & BOM'),
  'rule.zero-width.hint': L('删除所有零宽字符与 BOM。', '刪除所有零寬字元與 BOM。', 'Remove all zero-width characters and BOM.'),
  'rule.whitespace': L('非常规空白转普通空格', '非常規空白轉普通空格', 'Unusual whitespace → space'),
  'rule.whitespace.hint': L('NBSP、全角空格等转为半角空格 U+0020。', 'NBSP、全形空格等轉為半形空格 U+0020。', 'Convert NBSP, fullwidth spaces, etc. to U+0020.'),
  'rule.tab': L('Tab 转 2 个空格', 'Tab 轉 2 個空格', 'Tab → 2 spaces'),
  'rule.tab.hint': L('制表符替换为两个半角空格。', '製表符取代為兩個半形空格。', 'Replace tabs with two halfwidth spaces.'),
  'rule.fullwidth': L('全角标点/弯引号转半角', '全形標點/彎引號轉半形', 'Fullwidth punctuation → halfwidth'),
  'rule.fullwidth.hint': L('全角标点与弯引号转为对应半角字符。', '全形標點與彎引號轉為對應半形字元。', 'Convert fullwidth punctuation and curly quotes to halfwidth.'),
  'rule.control': L('移除不可见控制字符', '移除不可見控制字元', 'Remove invisible control chars'),
  'rule.control.hint': L('删除除换行外的控制字符。', '刪除除換行外的控制字元。', 'Remove control characters except newlines.'),
  'rule.line-ending': L('统一为 LF 换行', '統一為 LF 換行', 'Unify to LF line endings'),
  'rule.line-ending.hint': L('CRLF 与孤立 CR 统一转为 LF。', 'CRLF 與孤立 CR 統一轉為 LF。', 'Normalize CRLF and lone CR to LF.'),

  // 示例文本
  'sample.title': L('# 服务器配置示例（含毒字符）', '# 伺服器設定範例（含毒字元）', '# Server config sample (with poison characters)'),
  'sample.value.prod': L('生产环境', '生產環境', 'production'),
  'sample.c.quotes': L('# 弯引号 + 全角空格', '# 彎引號 + 全形空格', '# curly quotes + fullwidth space'),
  'sample.c.colon': L('# 全角冒号 + 零宽空格', '# 全形冒號 + 零寬空格', '# fullwidth colon + zero-width space'),
  'sample.c.nbsp': L('# NBSP 不间断空格', '# NBSP 不間斷空格', '# NBSP non-breaking space'),
  'sample.c.tab': L('# Tab 缩进', '# Tab 縮排', '# Tab indentation'),
  'sample.c.bel': L('# 控制字符 BEL', '# 控制字元 BEL', '# control character BEL'),

  // BOM（位于文件开头时）
  'char.bom': L('字节顺序标记 BOM (BYTE ORDER MARK)', '位元組順序標記 BOM (BYTE ORDER MARK)', 'BYTE ORDER MARK (BOM)'),

  // 零宽字符
  'char.200B': L('零宽空格 ZERO WIDTH SPACE', '零寬空格 ZERO WIDTH SPACE', 'ZERO WIDTH SPACE'),
  'char.200C': L('零宽不连字符 ZERO WIDTH NON-JOINER', '零寬不連字元 ZERO WIDTH NON-JOINER', 'ZERO WIDTH NON-JOINER'),
  'char.200D': L('零宽连字符 ZERO WIDTH JOINER', '零寬連字元 ZERO WIDTH JOINER', 'ZERO WIDTH JOINER'),
  'char.2060': L('词连接符 WORD JOINER', '詞連接符 WORD JOINER', 'WORD JOINER'),
  'char.180E': L('蒙古文元音分隔符 MONGOLIAN VOWEL SEPARATOR', '蒙古文母音分隔符 MONGOLIAN VOWEL SEPARATOR', 'MONGOLIAN VOWEL SEPARATOR'),
  'char.FEFF': L('零宽不换行空格 / BOM', '零寬不換行空格 / BOM', 'ZERO WIDTH NO-BREAK SPACE / BOM'),
  'char.200B.hint': L('可插入标识符或字符串中制造肉眼无法区分的差异，常用于绕过过滤或钓鱼。', '可插入識別碼或字串中製造肉眼無法區分的差異，常用於繞過過濾或釣魚。', 'Can be inserted into identifiers or strings to create invisible differences, often used to bypass filters or phishing.'),
  'char.FEFF.hint': L('文件开头为 BOM，中间为零宽不换行空格，可能被工具误处理或造成键名不一致。', '檔案開頭為 BOM，中間為零寬不換行空格，可能被工具誤處理或造成鍵名不一致。', 'At file start it is a BOM; elsewhere a zero-width no-break space; may be mishandled or cause key mismatch.'),

  // 制表符
  'char.0009': L('制表符 Tab CHARACTER TABULATION', '製表符 Tab CHARACTER TABULATION', 'Tab (CHARACTER TABULATION)'),

  // 非常规空白
  'char.ws.00A0': L('不间断空格 NO-BREAK SPACE (NBSP)', '不間斷空格 NO-BREAK SPACE (NBSP)', 'NO-BREAK SPACE (NBSP)'),
  'char.ws.3000': L('全角空格 IDEOGRAPHIC SPACE', '全形空格 IDEOGRAPHIC SPACE', 'IDEOGRAPHIC SPACE'),
  'char.ws.1680': L('欧甘文空格 OGHAM SPACE MARK', '歐甘文空格 OGHAM SPACE MARK', 'OGHAM SPACE MARK'),
  'char.ws.2000': L('EN 空铅 EN QUAD', 'EN 空鉛 EN QUAD', 'EN QUAD'),
  'char.ws.2001': L('EM 空铅 EM QUAD', 'EM 空鉛 EM QUAD', 'EM QUAD'),
  'char.ws.2002': L('EN 空格 EN SPACE', 'EN 空格 EN SPACE', 'EN SPACE'),
  'char.ws.2003': L('EM 空格 EM SPACE', 'EM 空格 EM SPACE', 'EM SPACE'),
  'char.ws.2004': L('三分之一 EM 空格 THREE-PER-EM SPACE', '三分之一 EM 空格 THREE-PER-EM SPACE', 'THREE-PER-EM SPACE'),
  'char.ws.2005': L('四分之一 EM 空格 FOUR-PER-EM SPACE', '四分之一 EM 空格 FOUR-PER-EM SPACE', 'FOUR-PER-EM SPACE'),
  'char.ws.2006': L('六分之一 EM 空格 SIX-PER-EM SPACE', '六分之一 EM 空格 SIX-PER-EM SPACE', 'SIX-PER-EM SPACE'),
  'char.ws.2007': L('数字空格 FIGURE SPACE', '數字空格 FIGURE SPACE', 'FIGURE SPACE'),
  'char.ws.2008': L('标点空格 PUNCTUATION SPACE', '標點空格 PUNCTUATION SPACE', 'PUNCTUATION SPACE'),
  'char.ws.2009': L('细空格 THIN SPACE', '細空格 THIN SPACE', 'THIN SPACE'),
  'char.ws.200A': L('发丝空格 HAIR SPACE', '髮絲空格 HAIR SPACE', 'HAIR SPACE'),
  'char.ws.202F': L('窄不间断空格 NARROW NO-BREAK SPACE', '窄不間斷空格 NARROW NO-BREAK SPACE', 'NARROW NO-BREAK SPACE'),
  'char.ws.205F': L('中等数学空格 MEDIUM MATHEMATICAL SPACE', '中等數學空格 MEDIUM MATHEMATICAL SPACE', 'MEDIUM MATHEMATICAL SPACE'),
  'char.ws.2028': L('行分隔符 LINE SEPARATOR', '行分隔符 LINE SEPARATOR', 'LINE SEPARATOR'),
  'char.ws.2029': L('段分隔符 PARAGRAPH SEPARATOR', '段分隔符 PARAGRAPH SEPARATOR', 'PARAGRAPH SEPARATOR'),

  // 中文/全角标点与弯引号
  'char.p.2018': L('左单弯引号 ‘', '左單彎引號 ‘', 'Left single quote ‘'),
  'char.p.2019': L('右单弯引号 ’', '右單彎引號 ’', 'Right single quote ’'),
  'char.p.201A': L('低位单弯引号 ‚', '低位單彎引號 ‚', 'Low single quote ‚'),
  'char.p.201C': L('左双弯引号 “', '左雙彎引號 “', 'Left double quote “'),
  'char.p.201D': L('右双弯引号 ”', '右雙彎引號 ”', 'Right double quote ”'),
  'char.p.201E': L('低位双弯引号 „', '低位雙彎引號 „', 'Low double quote „'),
  'char.p.2010': L('连字号 ‐', '連字號 ‐', 'Hyphen ‐'),
  'char.p.2011': L('不换行连字号 ‑', '不換行連字號 ‑', 'Non-breaking hyphen ‑'),
  'char.p.2012': L('数字连字号 ‒', '數字連字號 ‒', 'Figure dash ‒'),
  'char.p.2013': L('短破折号 – EN DASH', '短破折號 – EN DASH', 'EN DASH –'),
  'char.p.2014': L('长破折号 — EM DASH', '長破折號 — EM DASH', 'EM DASH —'),
  'char.p.2015': L('水平线 ― HORIZONTAL BAR', '水平線 ― HORIZONTAL BAR', 'HORIZONTAL BAR ―'),
  'char.p.2026': L('省略号 …', '省略號 …', 'Ellipsis …'),
  'char.p.3001': L('中文顿号 、', '中文頓號 、', 'Ideographic comma 、'),
  'char.p.3002': L('中文句号 。', '中文句號 。', 'Ideographic full stop 。'),
  'char.p.3008': L('左书名号 〈', '左書名號 〈', 'Left angle bracket 〈'),
  'char.p.3009': L('右书名号 〉', '右書名號 〉', 'Right angle bracket 〉'),
  'char.p.300A': L('左双书名号 《', '左雙書名號 《', 'Left double angle bracket 《'),
  'char.p.300B': L('右双书名号 》', '右雙書名號 》', 'Right double angle bracket 》'),
  'char.p.300C': L('左直角引号 「', '左直角引號 「', 'Left corner bracket 「'),
  'char.p.300D': L('右直角引号 」', '右直角引號 」', 'Right corner bracket 」'),
  'char.p.300E': L('左双直角引号 『', '左雙直角引號 『', 'Left white corner bracket 『'),
  'char.p.300F': L('右双直角引号 』', '右雙直角引號 』', 'Right white corner bracket 』'),
  'char.p.3010': L('左黑方括号 【', '左黑方括號 【', 'Left black lenticular bracket 【'),
  'char.p.3011': L('右黑方括号 】', '右黑方括號 】', 'Right black lenticular bracket 】'),
  'char.p.3014': L('左龟甲括号 〔', '左龜甲括號 〔', 'Left tortoise shell bracket 〔'),
  'char.p.3015': L('右龟甲括号 〕', '右龜甲括號 〕', 'Right tortoise shell bracket 〕'),

  // 名称模板
  'name.fullwidthAscii': L('全角字符 {0}（半角 {1}）', '全形字元 {0}（半形 {1}）', 'Fullwidth {0} (halfwidth {1})'),
  'name.c1': L('C1 控制字符 U+{0}', 'C1 控制字元 U+{0}', 'C1 control character U+{0}'),
  'name.bidi': L('双向控制字符 {0}', '雙向控制字元 {0}', 'Bidirectional control character {0}'),

  // C0 控制字符名
  'c0.0': L('空字符 NULL', '空字元 NULL', 'NULL'),
  'c0.1': L('标题开始 SOH', '標題開始 SOH', 'START OF HEADING (SOH)'),
  'c0.2': L('正文开始 STX', '正文開始 STX', 'START OF TEXT (STX)'),
  'c0.3': L('正文结束 ETX', '正文結束 ETX', 'END OF TEXT (ETX)'),
  'c0.4': L('传输结束 EOT', '傳輸結束 EOT', 'END OF TRANSMISSION (EOT)'),
  'c0.5': L('查询 ENQ', '查詢 ENQ', 'ENQUIRY (ENQ)'),
  'c0.6': L('确认 ACK', '確認 ACK', 'ACKNOWLEDGE (ACK)'),
  'c0.7': L('响铃 BEL', '響鈴 BEL', 'BELL (BEL)'),
  'c0.8': L('退格 BS', '退格 BS', 'BACKSPACE (BS)'),
  'c0.11': L('垂直制表符 VT', '垂直製表符 VT', 'VERTICAL TAB (VT)'),
  'c0.12': L('换页 FF', '換頁 FF', 'FORM FEED (FF)'),
  'c0.14': L('移出 SO', '移出 SO', 'SHIFT OUT (SO)'),
  'c0.15': L('移入 SI', '移入 SI', 'SHIFT IN (SI)'),
  'c0.16': L('数据链路转义 DLE', '資料鏈路轉義 DLE', 'DATA LINK ESCAPE (DLE)'),
  'c0.17': L('设备控制1 DC1', '裝置控制1 DC1', 'DEVICE CONTROL ONE (DC1)'),
  'c0.18': L('设备控制2 DC2', '裝置控制2 DC2', 'DEVICE CONTROL TWO (DC2)'),
  'c0.19': L('设备控制3 DC3', '裝置控制3 DC3', 'DEVICE CONTROL THREE (DC3)'),
  'c0.20': L('设备控制4 DC4', '裝置控制4 DC4', 'DEVICE CONTROL FOUR (DC4)'),
  'c0.21': L('否认 NAK', '否認 NAK', 'NEGATIVE ACKNOWLEDGE (NAK)'),
  'c0.22': L('同步空闲 SYN', '同步閒置 SYN', 'SYNCHRONOUS IDLE (SYN)'),
  'c0.23': L('块结束 ETB', '區塊結束 ETB', 'END OF TRANSMISSION BLOCK (ETB)'),
  'c0.24': L('取消 CAN', '取消 CAN', 'CANCEL (CAN)'),
  'c0.25': L('媒介结束 EM', '媒介結束 EM', 'END OF MEDIUM (EM)'),
  'c0.26': L('替换 SUB', '替換 SUB', 'SUBSTITUTE (SUB)'),
  'c0.27': L('转义 ESC', '轉義 ESC', 'ESCAPE (ESC)'),
  'c0.28': L('文件分隔符 FS', '檔案分隔符 FS', 'FILE SEPARATOR (FS)'),
  'c0.29': L('组分隔符 GS', '群組分隔符 GS', 'GROUP SEPARATOR (GS)'),
  'c0.30': L('记录分隔符 RS', '記錄分隔符 RS', 'RECORD SEPARATOR (RS)'),
  'c0.31': L('单元分隔符 US', '單元分隔符 US', 'UNIT SEPARATOR (US)'),
  'char.7F': L('删除符 DELETE', '刪除符 DELETE', 'DELETE (DEL)'),

  // 双向控制字符名
  'bidi.061C': L('阿拉伯字母标记 ALM', '阿拉伯字母標記 ALM', 'ARABIC LETTER MARK (ALM)'),
  'bidi.200E': L('左至右标记 LRM', '左至右標記 LRM', 'LEFT-TO-RIGHT MARK (LRM)'),
  'bidi.200F': L('右至左标记 RLM', '右至左標記 RLM', 'RIGHT-TO-LEFT MARK (RLM)'),
  'bidi.202A': L('左至右嵌入 LRE', '左至右嵌入 LRE', 'LEFT-TO-RIGHT EMBEDDING (LRE)'),
  'bidi.202B': L('右至左嵌入 RLE', '右至左嵌入 RLE', 'RIGHT-TO-LEFT EMBEDDING (RLE)'),
  'bidi.202C': L('弹出方向格式 PDF', '彈出方向格式 PDF', 'POP DIRECTIONAL FORMATTING (PDF)'),
  'bidi.202D': L('左至右覆盖 LRO', '左至右覆寫 LRO', 'LEFT-TO-RIGHT OVERRIDE (LRO)'),
  'bidi.202E': L('右至左覆盖 RLO', '右至左覆寫 RLO', 'RIGHT-TO-LEFT OVERRIDE (RLO)'),
  'bidi.2066': L('左至右隔离 LRI', '左至右隔離 LRI', 'LEFT-TO-RIGHT ISOLATE (LRI)'),
  'bidi.2067': L('右至左隔离 RLI', '右至左隔離 RLI', 'RIGHT-TO-LEFT ISOLATE (RLI)'),
  'bidi.2068': L('首方向隔离 FSI', '首方向隔離 FSI', 'FIRST STRONG ISOLATE (FSI)'),
  'bidi.2069': L('弹出方向隔离 PDI', '彈出方向隔離 PDI', 'POP DIRECTIONAL ISOLATE (PDI)'),
};
