#!/usr/bin/env node
// Check both dashboard ranking renderers use the Japanese yuan formatter.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const js = fs.readFileSync(path.resolve(__dirname, '..', 'js/dashboard-core.js'), 'utf8');
new vm.Script(js, {filename: 'js/dashboard-core.js'});
const source = js.match(/function formatCnyPrice\(priceStr\) \{[\s\S]*?\n\}/)?.[0];
if (!source) throw new Error('Expected CNY formatting helper not found');
const formatter = vm.runInNewContext(source + '\nformatCnyPrice', { Intl });
const cases = [
  ['26.35-36.90万', '263,500〜369,000元'],
  ['6.48-9.48万', '64,800〜94,800元'],
  ['24.98万', '249,800元'],
  ['17.98万元', '179,800元'],
  ['100元', '100元'],
  ['暂无报价', '価格情報なし'],
  ['', '']
];
for (const [input, expected] of cases) {
  if (formatter(input) !== expected) {
    throw new Error(JSON.stringify({input,expected,actual:formatter(input)}));
  }
}
const matches = js.match(/esc\(formatCnyPrice\(r\.price \|\| ['"]{2}\)\)/g) || [];
if (matches.length !== 2) {
  throw new Error('Expected two ranking price renderers to use formatter; found ' + matches.length);
}
console.log('Japanese CNY formatting validated for main rankings:', cases.length, 'cases');

// Spec tables: yen must follow the same live rate as the ranking, also for files
// written before 2026-12 that carry yen computed at a fixed 21 JPY/CNY.
const parts = [/function convertToJPY\(priceStr\) \{[\s\S]*?\n\}/, /function specPriceText\(cell\) \{[\s\S]*?\n\}/]
  .map(re => js.match(re)?.[0]);
if (parts.some(part => !part)) throw new Error('Expected spec price helpers not found');
const specPrice = vm.runInNewContext(['let cnyToJpy = 24;', source, ...parts, 'specPriceText'].join('\n'), { Intl });
const specCases = [
  ['12.58万元', '125,800元\n（約301.9万円）'],
  ['11.58万元～', '115,800元〜\n（約277.9万円〜）'],
  ['12.38万元～14.58万元', '123,800〜145,800元\n（約297.1〜349.9万円）'],
  ['6.48万元（日本円 約1,360,800円）', '64,800元\n（約155.5万円）'],
  ['暂无', '価格情報なし'],
  ['予約販売中（価格未定）', '予約販売中（価格未定）'],
  ['-', '-'],
  ['', '']
];
for (const [input, expected] of specCases) {
  if (specPrice(input) !== expected) {
    throw new Error(JSON.stringify({input, expected, actual: specPrice(input)}));
  }
}
console.log('Spec table prices follow the live rate:', specCases.length, 'cases');
