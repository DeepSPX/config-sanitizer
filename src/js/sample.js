/**
 * 内置测试样本：故意混入多种毒字符的 YAML 片段（按当前语言本地化注释）。
 * 覆盖：BOM、零宽空格、NBSP、全角空格、Tab 缩进、全角标点、弯引号、控制字符、CRLF/LF 混用。
 */
import { t } from './i18n.js';

export function getSampleText() {
  return (
    [
      // 第一部分使用 LF 换行，并混入各种毒字符
      '\uFEFF' + t('sample.title'),
      'server:',
      '  host: "0.0.0.0"',
      '  port: 8080',
      '  name: \u201C' + t('sample.value.prod') + '\u201D\u3000' + t('sample.c.quotes'),
      '  timeout\uFF1A 30s\u200B   ' + t('sample.c.colon'),
      '  desc: "redis\u00A0cache"  ' + t('sample.c.nbsp'),
      '  deploy:',
      '\t\t- web    ' + t('sample.c.tab'),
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
      '  note: "bell\u0007"  ' + t('sample.c.bel'),
    ].join('\r\n') +
    '\r\n'
  );
}
