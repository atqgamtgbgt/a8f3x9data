#!/usr/bin/env node
// Regression checks for the standalone equipment-analyzer page.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'equip_analyzer.html'), 'utf8');
const js = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
if (!js) throw new Error('Missing inline equipment-analyzer script');
new vm.Script(js, { filename: 'equip_analyzer.html' });

const functionSource = js.match(/function formatChinaPrice\(raw\)\{[\s\S]*?\n\}/)?.[0];
if (!functionSource) throw new Error('Missing yuan price formatter');
const format = vm.runInNewContext(functionSource + '\nformatChinaPrice', { Intl });

const cases = [
  ['26.35-36.90万', '263,500〜369,000元'],
  ['7.99万', '79,900元'],
  ['0.98万', '9,800元'],
  ['', ''],
];
for (const [raw, expected] of cases) {
  if (format(raw) !== expected) {
    throw new Error('Price ' + JSON.stringify(raw) + ': expected ' + expected + ', got ' + format(raw));
  }
}

const data = JSON.parse(fs.readFileSync(path.join(root, 'output/pipeline/equip/equip_data.json'), 'utf8'));
let checked = 0;
for (const dataset of Object.values(data.datasets || {})) {
  for (const car of dataset.cars || []) {
    const p = car.price;
    if (!p) continue;
    if (!/^\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?万$/.test(p)) {
      throw new Error('Unexpected price format: ' + JSON.stringify(p));
    }
    if (format(p) === p + '元') throw new Error('Unconverted Chinese price: ' + p);
    checked++;
  }
}
// Verify every current dataset label is localized without altering source data.
const helperStart = js.indexOf('const DS_GROUP_NAMES=');
const helperEnd = js.indexOf('function computeRows(){');
if (helperStart < 0 || helperEnd <= helperStart) throw new Error('Missing display-label helpers');
const helpers = vm.runInNewContext(
  js.slice(helperStart, helperEnd) +
  '\n({ datasetLabel, originalName, originalModalLabel, distributionLabel, setDS: x => {DS=x}, setOriginal: x => {state.showOriginal=x} })',
  { Intl }
);
helpers.setDS(data.datasets);
for (const key of Object.keys(data.datasets)) {
  const label = helpers.datasetLabel(key);
  if (!label || /燃油|新能源|纯电|插混|混増/.test(label)) {
    throw new Error('Non-localized dataset label: ' + key + ' => ' + label);
  }
}
const sample = { item: 'テスト', zh: '主动刹车' };
if (helpers.originalName(sample) || helpers.originalModalLabel(sample)) {
  throw new Error('Chinese source labels should be hidden by default');
}
helpers.setOriginal(true);
if (!helpers.originalName(sample).includes(sample.zh) ||
    !helpers.originalModalLabel(sample).includes(sample.zh)) {
  throw new Error('Source labels must remain accessible with the toggle');
}
if (helpers.distributionLabel('ステレオ(双目)') !== 'ステレオ（2眼）') {
  throw new Error('Camera categories should be localized');
}
if (html.includes('燃油車</button>') || html.includes('新能源</button>') ||
    !html.includes('id="originalToggle"')) {
  throw new Error('Untranslated control labels or missing original-name toggle');
}

// メーカー別（全車種）のデータ（private 側の build_equip_data.py が作る。まだ無ければ省略）
const lineupPath = path.join(root, 'output/pipeline/equip/equip_lineup.json');
let lineupMsg = '';
if (fs.existsSync(lineupPath)) {
  const lu = JSON.parse(fs.readFileSync(lineupPath, 'utf8'));
  if (!Array.isArray(lu.cars) || !Array.isArray(lu.brands) || !Array.isArray(lu.features) ||
      !Array.isArray(lu.distFeatures) || !Array.isArray(lu.cats)) {
    throw new Error('equip_lineup.json: unexpected shape');
  }
  const F = lu.features.length, D = lu.distFeatures.length;
  const brandIds = new Set(lu.brands.map(b => b.bid));
  for (const car of lu.cars) {
    for (const k of ['s', 'ns', 'no', 'fs']) {
      if (typeof car[k] !== 'string' || car[k].length !== F) throw new Error('Lineup ' + k + ' length mismatch: ' + car.name);
    }
    if (typeof car.dc !== 'string' || car.dc.length !== D) throw new Error('Lineup dc length mismatch: ' + car.name);
    if (car.price && !/^\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?万$/.test(car.price)) {
      throw new Error('Unexpected lineup price format: ' + JSON.stringify(car.price));
    }
    if (!brandIds.has(car.bid)) throw new Error('Lineup car without brand entry: ' + car.name);
    if (!Array.isArray(car.en)) throw new Error('Lineup energy list missing: ' + car.name);
  }
  lineupMsg = ' Lineup: ' + lu.cars.length + ' cars / ' + lu.brands.length + ' brands checked.';
}

// 推移データ（private 側の build_equip_history.py が作る。まだ無ければ省略）
const historyPath = path.join(root, 'output/pipeline/equip/equip_history.json');
let historyMsg = '';
if (fs.existsSync(historyPath)) {
  const h = JSON.parse(fs.readFileSync(historyPath, 'utf8'));
  if (!Array.isArray(h.months) || !h.months.length || !Array.isArray(h.cars)) throw new Error('equip_history.json: unexpected shape');
  if (h.nfeat !== data.features.length || h.ndist !== data.distFeatures.length) {
    throw new Error('equip_history.json: feature count differs from equip_data.json (' + h.nfeat + '/' + h.ndist + ')');
  }
  // 分布項目の区分の並び（画面は dcats が一致しない推移を使わない）
  if (h.dcats !== undefined && JSON.stringify(h.dcats) !== JSON.stringify(data.distFeatures.map(f => f.cats))) {
    throw new Error('equip_history.json: dcats differ from equip_data.json distFeatures[].cats (built with another catalog)');
  }
  if (h.top100Months !== undefined) {
    if (!Array.isArray(h.top100Months) || h.top100Months.some(i => !Number.isInteger(i) || i < 0 || i >= h.months.length)) {
      throw new Error('equip_history.json: top100Months must be month indexes');
    }
  }
  const sorted = [...h.months].sort();
  if (h.months.some((m, i) => m !== sorted[i] || !/^\d{4}-\d{2}$/.test(m))) throw new Error('equip_history.json: months must be sorted YYYY-MM');
  for (const car of h.cars) {
    if (!Array.isArray(car.m) || car.m.length !== h.months.length) throw new Error('History month length mismatch: ' + car.name);
    for (const sn of car.snaps || []) {
      if (sn[0].length !== h.nfeat || sn[1].length !== h.ndist) throw new Error('History snapshot length mismatch: ' + car.name);
    }
    for (const e of car.m) {
      if (!Array.isArray(e) || (e.length !== 3 && e.length !== 4)) throw new Error('History month entry must be [snap, units, rank(, rankUnits)]: ' + car.name);
      if (e[0] >= (car.snaps || []).length) throw new Error('History snapshot index out of range: ' + car.name);
    }
  }
  historyMsg = ' History: ' + h.months[0] + '..' + h.months[h.months.length - 1] + ', ' + h.cars.length + ' cars checked.';
}

// 装備の図解（js/equip_explain.js）。安全・運転支援の装備はすべて図解があること、図が壊れていないこと
const explainPath = path.join(root, 'js/equip_explain.js');
let explainMsg = '';
if (fs.existsSync(explainPath)) {
  if (!html.includes('<script src="js/equip_explain.js" defer></script>')) throw new Error('equip_analyzer.html must load js/equip_explain.js (defer)');
  let ready = 0;
  const ctx = { window: {}, document: { dispatchEvent() { ready++; } }, Event: function Event(type) { this.type = type; } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(explainPath, 'utf8'), ctx, { filename: 'equip_explain.js' });
  const X = ctx.window.EQUIP_EXPLAIN;
  if (!X || typeof X.get !== 'function' || typeof X.svg !== 'function' || typeof X.keys !== 'function') throw new Error('equip_explain.js: missing EQUIP_EXPLAIN API');
  if (!ready) throw new Error('equip_explain.js must dispatch equip-explain-ready');
  const balanced = (svg, name) => {
    const re = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"<>]*")*)\s*(\/?)>/g;
    const stack = []; let m, tags = 0;
    while ((m = re.exec(svg))) {
      tags++;
      if (m[1]) { if (stack.pop() !== m[2]) throw new Error('Broken SVG (</' + m[2] + '>): ' + name); }
      else if (!m[4]) stack.push(m[2]);
    }
    if (stack.length) throw new Error('Unclosed SVG tag <' + stack.join(',') + '>: ' + name);
    if ((svg.match(/</g) || []).length !== tags) throw new Error('Malformed SVG tag: ' + name);
  };
  const lineupFeats = fs.existsSync(lineupPath) ? (() => { const lu = JSON.parse(fs.readFileSync(lineupPath, 'utf8')); return [...lu.features, ...lu.distFeatures]; })() : [];
  const allFeats = [...data.features, ...data.distFeatures, ...lineupFeats];
  const missing = new Set(), warnings = []; let drawn = 0;
  for (const f of allFeats) {
    const ex = X.get(f);
    if (!ex) { if (f.cat === '安全・運転支援') missing.add(f.item); continue; }
    if (typeof ex.t !== 'string' || ex.t.length < 15) throw new Error('Explanation text too short: ' + f.item);
    const svg = X.svg(f);
    if (!/^<svg[\s>]/.test(svg) || !svg.endsWith('</svg>')) throw new Error('Explanation diagram is not an SVG: ' + f.item);
    if (/NaN|undefined|Infinity/.test(svg)) throw new Error('Explanation diagram has bad numbers: ' + f.item);
    balanced(svg, f.item);
    if (ex.cats) for (const c of Object.keys(ex.cats)) {
      if (!Array.isArray(f.cats) || !f.cats.includes(c)) warnings.push('category not in data: ' + f.item + ' / ' + c);
    }
    drawn++;
  }
  // データ側の項目の増減（汽车之家の仕様表の変更）で起きるずれは警告にとどめる（公開データの更新を止めないため）
  if (missing.size) warnings.push('safety features without explanation: ' + [...missing].join(', '));
  const zhs = new Set(allFeats.map(f => f.zh));
  const orphan = X.keys().filter(k => !zhs.has(k));
  if (orphan.length) warnings.push('explanation keys not found in equipment data: ' + orphan.join(', '));
  for (const w of [...new Set(warnings)]) console.warn('::warning::equip_explain: ' + w);
  explainMsg = ' Explain: ' + X.keys().length + ' features, ' + drawn + ' diagrams checked' + (warnings.length ? ' (' + warnings.length + ' warnings)' : '') + '.';
}

console.log('Equipment analyzer: JavaScript syntax OK; price tests passed; ' + checked + ' prices checked.' + lineupMsg + historyMsg + explainMsg);
