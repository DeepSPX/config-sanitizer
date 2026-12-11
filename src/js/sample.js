/**
 * 内置测试样本：故意混入多种毒字符的 YAML 片段。
 * 覆盖：BOM、零宽空格、NBSP、全角空格、Tab 缩进、全角标点、弯引号、控制字符、CRLF/LF 混用。
 */
export const SAMPLE_TEXT =
  [
    // 第一部分使用 LF 换行，并混入各种毒字符
    '\uFEFF# 服务器配置示例（含毒字符）',
    'server:',
    '  host: "0.0.0.0"',
    '  port: 8080',
    '  name: \u201C生产环境\u201D\u3000# 弯引号 + 全角空格',
    '  timeout\uFF1A 30s\u200B   # 全角冒号 + 零宽空格',
    '  desc: "redis\u00A0cache"  # NBSP 不间断空格',
    '  deploy:',
    '\t\t- web    # Tab 缩进',
    '\t\t- cache',
  ].join('\n') +
  '\n' +
  [
    // 第二部分使用 CRLF 换行，制造换行符混用
    'database:',
    '  host: localhost',
    '  port: 3306',
    '  user: admin',
    '  password: "p@ssw0rd"',
    '  note: "bell\u0007"  # 控制字符 BEL',
  ].join('\r\n') +
  '\r\n';
