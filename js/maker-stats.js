// ===== メーカー販売ランキング（易車：卸売・小売・輸出・終端）=====
// 「販売ランキング → メーカー販売ランキング」タブ。
//   output/yiche/makers.json … 易車の品牌销量榜に載る全メーカーの月次（2018年〜）。
//                              private リポの tools/yiche_update.py が毎月更新し、deploy_public でミラーされる。
//   output/yiche/monthly.json … 全国の総銷量（易車の总销量。万台単位で掲載）と EZ-6 / EZ-60。
// 構成：条件（指標・月・単月/累計・区分・検索）を上の1行にまとめ、その下のランキング表・メーカー詳細・
//       比較・市場全体の全部がその条件に従う。
(function () {
  'use strict';

  const RAW = (typeof RAW_BASE !== 'undefined' && RAW_BASE) || 'https://raw.githubusercontent.com/atqgamtgbgt/a8f3x9data/main/';
  const esc = s => (window.escHtml ? window.escHtml(s) : String(s == null ? '' : s));

  // 指標（色は指標ごとに固定。どのグラフでも同じ色）
  const METRICS = [
    { k: 'w', label: '卸売', cn: '批发', color: '#257de0', note: '卸売（批发）＝メーカーの工場出荷。国内向けと輸出を含む。' },
    { k: 'r', label: '小売', cn: '零售', color: '#f47230', note: '小売（零售）＝国内の販売。汽车之家のランキングと同じ「行业综合销量」。' },
    { k: 'e', label: '輸出', cn: '出口', color: '#00b894', note: '輸出（出口）＝輸出台数。' },
    { k: 't', label: '終端', cn: '终端', color: '#f2a600', note: '終端（终端）＝登録（上牌）ベースの国内販売。易車の掲載は約1か月遅れ。' },
  ];
  const MET = Object.fromEntries(METRICS.map(m => [m.k, m]));
  const PRODUCTION = { label: '生産', color: '#ee7fac' };
  const FULL = { w: 'wholesale', r: 'retail', e: 'export', t: 'terminal' };
  // ブランドの国（積み上げの順＝色の順）
  const ORIGINS = [
    ['cn', '中国系', '#257de0'], ['jp', '日系', '#f47230'], ['de', 'ドイツ系', '#00b894'],
    ['us', '米国系', '#f2a600'], ['kr', '韓国系', '#ee7fac'], ['eu', '欧州系（独以外）', '#008a17'],
  ];
  const ORIGIN_LABEL = Object.fromEntries(ORIGINS.map(o => [o[0], o[1]]));
  const KIND_LABEL = { own: '自主ブランド', jv: '合弁', foreign: '外資', import: '輸入' };
  const ORIGIN_SHORT = { cn: '中国', jp: '日系', de: 'ドイツ', us: '米国', kr: '韓国', eu: '欧州' };
  const KIND_SHORT = { own: '自主', jv: '合弁', foreign: '外資', import: '輸入' };
  const GROUPS = [
    ['all', '全メーカー', () => true],
    ['cn', '中国系', m => m.origin === 'cn'],
    ['foreign', '中国系以外（合弁・外資・輸入）', m => m.origin !== 'cn'],
    ['jp', '日系', m => m.origin === 'jp'],
    ['de', 'ドイツ系', m => m.origin === 'de'],
    ['us', '米国系', m => m.origin === 'us'],
    ['kr', '韓国系', m => m.origin === 'kr'],
    ['eu', '欧州系（独以外）', m => m.origin === 'eu'],
    ['jv', '合弁のみ', m => m.kind === 'jv'],
    ['import', '輸入車', m => m.kind === 'import'],
  ];
  // 比較の色（追加した順に割り当て、外すまで同じ色）
  const SLOTS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
  const INK = '#191919', INK2 = '#666666', GRID = '#e7e7e7', AXIS = '#c2c2c2';
  const TOP_ROWS = 30;
  const DEFAULT_DETAIL = '长安马自达';
  // 汽车之家の厂商名 → 易車のメーカー名（「販売動向」から移ってきたとき用。2026年10月の台数で照合）
  const AH_TO_YICHE = {
    '特斯拉中国': '特斯拉', '小鹏汽车': '小鹏', '腾势汽车': '腾势', '一汽红旗': '红旗', '一汽奔腾': '奔腾',
    '一汽-大众捷达': '捷达', '猛士科技': '猛士', '阿维塔科技': '阿维塔', '奕派科技': '东风奕派', '昊铂': '广汽昊铂',
    '赛力斯蓝电': '蓝电', '二一二越野车': '212', '凯翼汽车': '凯翼', '北京越野': '北京汽车@163', '日产': '东风日产',
    '起亚': '悦达起亚', '东风乘用车': '东风风神', 'iCAR': 'iCAR汽车', '奕境汽车': '奕境', '五菱汽车': '上汽通用五菱',
    '开瑞汽车': '开瑞', 'AITO 问界': '鸿蒙智行', '智界': '鸿蒙智行', '享界': '鸿蒙智行', '尚界': '鸿蒙智行',
    '尊界': '鸿蒙智行', '江铃集团': '江铃集团新能源', '长安启源（2）': '长安启源',
    '本田': ['东风本田', '广汽本田'], '奥迪': ['一汽奥迪', '上汽奥迪'],
  };

  const S = {
    promise: null, data: null, monthly: null, months: [], idx: {}, makers: [], byId: {},
    nat: {}, sum: {}, metric: 'r', month: '', period: 'm', group: 'all', query: '', showAll: false,
    detail: null, compare: [], slotOf: {}, mode: 'units', charts: {}, started: false,
  };
  const $ = id => document.getElementById(id);

  // ---------- 月・数値 ----------
  function monthAdd(m, n) {
    let y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1 + n;
    y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12;
    return `${y}-${String(mo + 1).padStart(2, '0')}`;
  }
  function monthRange(a, b) { const out = []; for (let m = a; m <= b; m = monthAdd(m, 1)) out.push(m); return out; }
  const ml = m => (m ? `${+m.slice(0, 4)}年${+m.slice(5, 7)}月` : '');
  const mlShort = m => `${m.slice(0, 4)}/${m.slice(5, 7)}`;
  const num = v => (v == null ? '—' : Math.round(v).toLocaleString('ja-JP'));
  const man = v => {
    if (v == null) return '—';
    const a = Math.abs(v);
    return a >= 10000 ? `${(v / 10000).toFixed(a >= 1e6 ? 0 : 1)}万` : `${Math.round(v)}`;
  };
  const pct = (a, b) => (a == null || b == null || !b ? null : (a / b - 1) * 100);
  function deltaHtml(p, title) {
    if (p == null || !isFinite(p)) return '<span class="ms-d0">—</span>';
    const a = Math.abs(p), t = a >= 100 ? a.toFixed(0) : a.toFixed(1);
    const cls = p > 0.05 ? 'ms-up' : p < -0.05 ? 'ms-down' : 'ms-d0';
    const mark = p > 0.05 ? '▲' : p < -0.05 ? '▼' : '±';
    return `<span class="${cls}"${title ? ` title="${esc(title)}"` : ''}>${mark}${t}%</span>`;
  }
  const label = m => m.ja || m.name;

  // ---------- データ ----------
  function load() {
    if (S.promise) return S.promise;
    const v = window.IMG_CACHE_VER || Date.now();
    S.promise = Promise.all([
      fetch(`${RAW}output/yiche/makers.json?v=${v}`).then(r => {
        if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
        return r.json();
      }),
      fetch(`${RAW}output/yiche/monthly.json?v=${v}`).then(r => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([data, monthly]) => { prepare(data, monthly); return S; });
    return S.promise;
  }
  function prepare(data, monthly) {
    S.data = data;
    S.monthly = monthly || {};
    S.months = monthRange(data.start, data.end);
    S.idx = Object.fromEntries(S.months.map((m, i) => [m, i]));
    const n = S.months.length;
    S.makers = data.makers.map(m => {
      const off = S.idx[m.start] || 0;
      const pad = arr => { const out = new Array(n).fill(null); (arr || []).forEach((v, j) => { out[off + j] = v; }); return out; };
      const mk = { id: `${m.master}:${m.ids.join(',')}`, name: m.name, ja: m.ja, origin: m.origin, kind: m.kind,
                   master: m.master, w: pad(m.w), r: pad(m.r), e: pad(m.e), t: pad(m.t) };
      return mk;
    });
    S.byId = Object.fromEntries(S.makers.map(m => [m.id, m]));
    METRICS.forEach(({ k }) => {
      const sum = new Array(n).fill(0);
      S.makers.forEach(m => m[k].forEach((v, i) => { if (v != null) sum[i] += v; }));
      S.sum[k] = sum;
    });
    const rows = (S.monthly['全国'] && S.monthly['全国'].rows) || {};
    const natKey = { w: 'wholesale', r: 'retail', e: 'export', t: 'terminal' };
    METRICS.forEach(({ k }) => { S.nat[k] = S.months.map(mo => (rows[mo] && rows[mo][natKey[k]] != null ? rows[mo][natKey[k]] : null)); });
  }
  // シェアの分母：全国（易車の总销量）と各社の合計の大きい方
  //   全国は万台単位で丸めてあり、2018〜2020年の各社合計には撤退したブランドが入っていないため
  const denom = (k, i) => Math.max(S.nat[k][i] || 0, S.sum[k][i] || 0) || null;
  const latestOf = k => (S.data.latest && S.data.latest[FULL[k]]) || S.data.end;

  // 単月 or 年初来累計
  function val(m, k, i, period) {
    if (i < 0) return null;
    if (period !== 'ytd') return m[k][i];
    const y = S.months[i].slice(0, 4);
    let s = 0, any = false;
    for (let j = i; j >= 0 && S.months[j].startsWith(y); j--) { const v = m[k][j]; if (v != null) { s += v; any = true; } }
    return any ? s : null;
  }
  function denomP(k, i, period) {
    if (period !== 'ytd') return denom(k, i);
    const y = S.months[i].slice(0, 4);
    let s = 0;
    for (let j = i; j >= 0 && S.months[j].startsWith(y); j--) s += denom(k, j) || 0;
    return s || null;
  }

  // ---------- ランキング ----------
  function groupFilter() { return (GROUPS.find(g => g[0] === S.group) || GROUPS[0])[2]; }
  function matchQuery(m) {
    const q = S.query.trim().toLowerCase();
    if (!q) return true;
    return [m.name, m.ja].some(s => String(s || '').toLowerCase().includes(q));
  }
  function ranked(k, i, period, filter) {
    return S.makers.filter(filter).map(m => ({ m, v: val(m, k, i, period) }))
      .filter(x => x.v != null && x.v > 0)
      .sort((a, b) => b.v - a.v);
  }
  function sparkSvg(m, k, i) {
    const from = Math.max(0, i - 11), vals = m[k].slice(from, i + 1);
    const ok = vals.filter(v => v != null);
    if (ok.length < 2) return '';
    const W = 64, H = 22, max = Math.max(...ok), min = Math.min(...ok), span = max - min || 1;
    const pts = [];
    vals.forEach((v, j) => { if (v != null) pts.push([(j / Math.max(1, vals.length - 1)) * (W - 4) + 2, H - 3 - ((v - min) / span) * (H - 6)]); });
    const last = pts[pts.length - 1];
    return `<svg class="ms-spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">` +
      `<polyline points="${pts.map(p => p.map(x => x.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${MET[k].color}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.4" fill="${MET[k].color}"/></svg>`;
  }
  function renderTable() {
    const k = S.metric, i = S.idx[S.month], ytd = S.period === 'ytd';
    const filter = m => groupFilter()(m) && matchQuery(m);
    const list = ranked(k, i, S.period, filter);
    const prev = ytd ? null : ranked(k, i - 1, 'm', filter);
    const prevRank = prev ? new Map(prev.map((x, j) => [x.m.id, j + 1])) : null;
    const den = denomP(k, i, S.period);
    const maxShare = list.length && den ? list[0].v / den : 1;
    const shown = S.showAll || S.query ? list : list.slice(0, TOP_ROWS);
    const g = GROUPS.find(x => x[0] === S.group);
    $('msRankCaption').textContent =
      `${ml(S.month)}${ytd ? `（1〜${+S.month.slice(5, 7)}月累計）` : ''} ${MET[k].label}${S.group !== 'all' ? `・${g[1]}` : ''}`;
    $('msRankCount').textContent = `${list.length}社${list.length > shown.length ? `（上位${shown.length}社を表示）` : ''}`;
    $('msShowAll').hidden = list.length <= TOP_ROWS || !!S.query;
    $('msShowAll').textContent = S.showAll ? `上位${TOP_ROWS}社に戻す` : `全${list.length}社を表示`;
    $('msThYoy').innerHTML = `<span class="ms-th-long">${ytd ? '前年同期比' : '前年同月比'}</span><span class="ms-th-short">前年比</span>`;
    const rows = shown.map((x, j) => {
      const m = x.m, rank = j + 1;
      let chg = '';
      if (prevRank) {
        const pr = prevRank.get(m.id);
        if (!pr) chg = '<span class="ms-rkchg ms-new" title="前月はランク外">new</span>';
        else if (pr !== rank) chg = `<span class="ms-rkchg ${pr > rank ? 'ms-up' : 'ms-down'}" title="前月 ${pr}位">${pr > rank ? '▲' : '▼'}${Math.abs(pr - rank)}</span>`;
      }
      const share = den ? x.v / den : null;
      const mom = ytd ? null : pct(x.v, val(m, k, i - 1, 'm'));
      const yoy = pct(x.v, val(m, k, i - 12, S.period));
      const sel = S.detail === m.id ? ' is-selected' : '';
      const inCmp = S.compare.includes(m.id);
      const sub = [m.ja !== m.name ? m.name : '', `${ORIGIN_SHORT[m.origin] || 'その他'}・${KIND_SHORT[m.kind] || ''}`].filter(Boolean).join('｜');
      return `<tr class="ms-row${sel}" data-id="${esc(m.id)}">` +
        `<td class="ms-rk">${rank}${chg}</td>` +
        `<td class="ms-name"><button type="button" class="ms-maker" data-act="detail" title="このメーカーの推移を見る">${esc(label(m))}</button>` +
        `<span class="ms-tag">${esc(sub)}</span></td>` +
        `<td class="ms-num">${num(x.v)}</td>` +
        `<td class="ms-share">${share == null ? '—' : `<span class="ms-sharebar"><i style="width:${Math.max(2, (share / maxShare) * 100).toFixed(1)}%"></i></span>${(share * 100).toFixed(share >= 0.1 ? 1 : 2)}%`}</td>` +
        `<td class="ms-delta ms-col-mom">${ytd ? '<span class="ms-d0">—</span>' : deltaHtml(mom, '前月比')}</td>` +
        `<td class="ms-delta">${deltaHtml(yoy, ytd ? '前年同期比' : '前年同月比')}</td>` +
        `<td class="ms-col-spark">${sparkSvg(m, k, i)}</td>` +
        `<td class="ms-cmp"><label class="ms-cmp-label" title="比較グラフに入れる">` +
        `<i class="ms-dot" style="background:${inCmp ? S.slotOf[m.id] : 'transparent'}"></i>` +
        `<input type="checkbox" data-act="cmp"${inCmp ? ' checked' : ''}${!inCmp && S.compare.length >= SLOTS.length ? ' disabled' : ''} aria-label="${esc(label(m))}を比較に入れる"></label></td></tr>`;
    });
    $('msRankBody').innerHTML = rows.join('') ||
      `<tr><td colspan="8" class="ms-empty">${S.query ? '該当するメーカーがありません。' : 'この月・指標の台数がありません。'}</td></tr>`;
  }

  // ---------- 詳細 ----------
  function kpiTile(m, mt) {
    const k = mt.k, last = latestOf(k), end = S.month < last ? S.month : last;
    let i = S.idx[end];
    while (i >= 0 && m[k][i] == null) i--;   // そのメーカーの、その月以前で台数のある最後の月
    if (i < 0 || m[k][i] == null || i < S.idx[end] - 2) {
      return `<div class="ms-kpi"><div class="ms-kpi-label"><i style="background:${mt.color}"></i>${mt.label}</div>` +
        `<div class="ms-kpi-val ms-kpi-na">—</div><div class="ms-kpi-sub">易車に直近の${mt.label}の掲載なし</div></div>`;
    }
    const v = m[k][i], ytd = val(m, k, i, 'ytd'), ytdPrev = val(m, k, i - 12, 'ytd');
    return `<div class="ms-kpi"><div class="ms-kpi-label"><i style="background:${mt.color}"></i>${mt.label}<span>${ml(S.months[i])}</span></div>` +
      `<div class="ms-kpi-val">${num(v)}<small>台</small></div>` +
      `<div class="ms-kpi-sub"><span>前月比 ${deltaHtml(pct(v, m[k][i - 1]))}</span><span>前年同月比 ${deltaHtml(pct(v, i >= 12 ? m[k][i - 12] : null))}</span></div>` +
      `<div class="ms-kpi-sub"><span>1〜${+S.months[i].slice(5, 7)}月 ${num(ytd)}台</span><span>前年同期比 ${deltaHtml(pct(ytd, ytdPrev))}</span></div></div>`;
  }
  function chart(id) {
    const el = $(id);
    if (!el || !window.echarts) return null;
    // 凡例（比較はチップ）にマウスを乗せたとき、線グラフでも縦軸をその系列に合わせる（index.html の凡例ホバーの仕組み）。
    // 輸出のように少ない系列や台数の少ないメーカーが、底に張り付かずに読めるようにするため
    el.setAttribute('data-hover-scale', '1');
    let c = echarts.getInstanceByDom(el);
    if (!c) { c = echarts.init(el); S.charts[id] = c; }
    return c;
  }
  // 比較のチップ（このグラフの凡例）にマウスを乗せると、その社の線を強調して縦軸を合わせる。
  // スマホはチップをタップで強調、もう一度タップかグラフの外をタップで元に戻る
  let chipFocus = null;
  function focusCompare(name) {
    const c = S.charts['ec-ms-compare'];
    if (!c || !c.__hoverFocus) return;
    chipFocus = name;
    c.__hoverFocus(name);
    document.querySelectorAll('#msChips .ms-chip').forEach(ch => ch.classList.toggle('is-focus', name != null && ch.dataset.name === name));
  }
  const axisCommon = {
    axisLine: { lineStyle: { color: AXIS } }, axisTick: { show: false },
    axisLabel: { color: INK2, fontSize: 11 }, splitLine: { show: false },
  };
  const valueAxis = (fmt) => ({
    type: 'value', axisLabel: { color: INK2, fontSize: 11, formatter: fmt || (v => man(v)) },
    splitLine: { lineStyle: { color: GRID, width: 1 } }, axisLine: { show: false },
  });
  function zoom(n, last, count) {
    const start = Math.max(0, last - count + 1);
    return [
      { type: 'inside', startValue: start, endValue: last, zoomOnMouseWheel: false, moveOnMouseWheel: false, moveOnMouseMove: true },
      { type: 'slider', startValue: start, endValue: last, height: 16, bottom: 6, borderColor: GRID,
        fillerColor: 'rgba(37,125,224,0.10)', handleSize: 14, textStyle: { color: INK2, fontSize: 10 },
        dataBackground: { lineStyle: { color: AXIS }, areaStyle: { color: '#f1f3f5' } } },
    ];
  }
  const tooltipBase = { backgroundColor: '#fff', borderColor: GRID, textStyle: { color: INK, fontSize: 12 }, confine: true };
  function axisTooltip(fmt, sort) {
    return Object.assign({}, tooltipBase, {
      trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: AXIS } },
      formatter: ps => {
        const list = ps.filter(p => p.value != null && p.value !== '-');
        if (sort) list.sort((a, b) => b.value - a.value);
        const head = `<b>${esc(ps[0] ? ps[0].axisValueLabel : '')}</b>`;
        return head + list.map(p => `<div class="ms-tt"><span>${p.marker}${esc(p.seriesName)}</span><b>${fmt(p.value)}</b></div>`).join('');
      },
    });
  }
  function renderDetail() {
    const m = S.byId[S.detail];
    if (!m) return;
    const sub = [m.ja !== m.name ? m.name : '', ORIGIN_LABEL[m.origin] || '', KIND_LABEL[m.kind] || ''].filter(Boolean).join('・');
    $('msDetailName').textContent = label(m);
    $('msDetailSub').textContent = sub;
    const inCmp = S.compare.includes(m.id);
    const btn = $('msDetailCmp');
    btn.textContent = inCmp ? '比較から外す' : '比較に追加';
    btn.disabled = !inCmp && S.compare.length >= SLOTS.length;
    $('msKpis').innerHTML = METRICS.map(mt => kpiTile(m, mt)).join('');
    // 月次推移（4指標を1つの軸で）
    const firsts = METRICS.map(({ k }) => m[k].findIndex(v => v != null)).filter(j => j >= 0);
    const firstIdx = firsts.length ? Math.min(...firsts) : 0;
    const months = S.months.slice(firstIdx), labels = months.map(mlShort);
    const last = months.length - 1;
    const c = chart('ec-ms-detail');
    if (c) {
      c.setOption({
        animation: false,
        grid: { left: 8, right: 24, top: 36, bottom: 44, containLabel: true },
        legend: { top: 0, left: 0, itemWidth: 14, itemHeight: 3, icon: 'rect', textStyle: { color: INK2, fontSize: 12 } },
        tooltip: axisTooltip(v => `${num(v)}台`),
        xAxis: Object.assign({ type: 'category', data: labels, boundaryGap: false }, axisCommon),
        yAxis: valueAxis(),
        dataZoom: zoom(months.length, last, 36),
        series: METRICS.filter(({ k }) => m[k].some(v => v != null)).map(mt => ({
          name: mt.label, type: 'line', data: m[mt.k].slice(firstIdx), showSymbol: false, symbolSize: 8,
          lineStyle: { width: 2, color: mt.color }, itemStyle: { color: mt.color }, emphasis: { focus: 'series' },
        })),
      }, true);
    }
    $('msDetailChartSub').textContent =
      `${label(m)}の${METRICS.filter(({ k }) => m[k].some(v => v != null)).map(x => x.label).join('・')}（台/月）。下のバーで期間を動かせます（初期表示は直近3年）。` +
      '凡例にマウスを乗せると（スマホはタップ）その指標を強調し、縦軸をその指標に合わせます。';
    // 表
    const rows = S.months.slice(firstIdx).map((mo, j) => ({ mo, i: firstIdx + j })).reverse().slice(0, 36);
    $('msDetailTable').innerHTML = `<table class="ms-table ms-mini"><thead><tr><th>月</th>${METRICS.map(x => `<th>${x.label}</th>`).join('')}<th>輸出比率</th></tr></thead><tbody>` +
      rows.map(({ mo, i }) => `<tr><td>${ml(mo)}</td>${METRICS.map(({ k }) => `<td class="ms-num">${num(m[k][i])}</td>`).join('')}` +
        `<td class="ms-num">${m.e[i] != null && m.w[i] ? `${((m.e[i] / m.w[i]) * 100).toFixed(1)}%` : '—'}</td></tr>`).join('') +
      '</tbody></table><p class="ms-note">輸出比率＝輸出÷卸売（卸売には輸出を含む）。直近36か月。</p>';
    renderAnnual(m, firstIdx);
    renderModels(m);
  }
  function renderAnnual(m, firstIdx) {
    const years = [...new Set(S.months.slice(firstIdx).map(x => x.slice(0, 4)))];
    const endY = S.data.end.slice(0, 4), endM = +S.data.end.slice(5, 7);
    const cats = years.map(y => (y === endY && endM < 12 ? `${y}\n(1〜${endM}月)` : y));
    const series = METRICS.filter(({ k }) => m[k].some(v => v != null)).map(mt => ({
      name: mt.label, type: 'bar', barMaxWidth: 14, barGap: '12%',
      itemStyle: { color: mt.color, borderRadius: [4, 4, 0, 0] },
      data: years.map(y => {
        let s = 0, any = false;
        S.months.forEach((mo, i) => { if (mo.startsWith(y) && m[mt.k][i] != null) { s += m[mt.k][i]; any = true; } });
        return any ? s : null;
      }),
    }));
    const c = chart('ec-ms-annual');
    if (!c) return;
    c.setOption({
      animation: false,
      grid: { left: 8, right: 12, top: 36, bottom: 8, containLabel: true },
      legend: { top: 0, left: 0, itemWidth: 12, itemHeight: 8, textStyle: { color: INK2, fontSize: 12 } },
      tooltip: Object.assign({}, tooltipBase, {
        trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(0,0,0,0.04)' } },
        formatter: ps => `<b>${esc(String(ps[0].axisValueLabel).replace('\n', ' '))}</b>` +
          ps.filter(p => p.value != null).map(p => `<div class="ms-tt"><span>${p.marker}${esc(p.seriesName)}</span><b>${num(p.value)}台</b></div>`).join(''),
      }),
      xAxis: Object.assign({ type: 'category', data: cats }, axisCommon),
      yAxis: valueAxis(),
      series,
    }, true);
  }
  function renderModels(m) {
    const box = $('msModels');
    const models = m.name === '长安马自达' ? ['MAZDA EZ-6', 'MAZDA EZ-60'].filter(n => S.monthly[n] && S.monthly[n].rows) : [];
    if (!models.length) { box.hidden = true; box.innerHTML = ''; return; }
    const months = [...new Set(models.flatMap(n => Object.keys(S.monthly[n].rows)))].sort().reverse().slice(0, 12);
    const f = { w: 'wholesale', r: 'retail', e: 'export', t: 'terminal' };
    box.hidden = false;
    box.innerHTML = '<h4 class="ms-h4">車種別（易車の车型销量）</h4><div class="table-responsive"><table class="ms-table ms-mini"><thead><tr><th rowspan="2">月</th>' +
      models.map(n => `<th colspan="4" class="ms-th-group">${esc(n.replace('MAZDA ', ''))}</th>`).join('') + '</tr><tr>' +
      models.map(() => METRICS.map(x => `<th>${x.label}</th>`).join('')).join('') + '</tr></thead><tbody>' +
      months.map(mo => `<tr><td>${ml(mo)}</td>${models.map(n => METRICS.map(({ k }) => {
        const r = S.monthly[n].rows[mo] || {};
        return `<td class="ms-num">${num(r[f[k]])}</td>`;
      }).join('')).join('')}</tr>`).join('') + '</tbody></table></div>';
  }

  // 表（グラフの数値を表でも読めるように）
  function miniTable(heads, rows, note) {
    return `<div class="table-responsive"><table class="ms-table ms-mini"><thead><tr>${heads.map((h, j) => `<th${j ? ' class="ms-num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>` +
      rows.map(r => `<tr>${r.map((c, j) => `<td${j ? ' class="ms-num"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('') +
      `</tbody></table></div>${note ? `<p class="ms-note">${esc(note)}</p>` : ''}`;
  }

  // ---------- 比較 ----------
  function slotFor(id) {
    if (S.slotOf[id]) return S.slotOf[id];
    const used = new Set(Object.values(S.slotOf));
    const color = SLOTS.find(c => !used.has(c)) || SLOTS[0];
    S.slotOf[id] = color;
    return color;
  }
  function toggleCompare(id, on) {
    const has = S.compare.includes(id);
    if (on === undefined) on = !has;
    if (on && !has && S.compare.length < SLOTS.length) { S.compare.push(id); slotFor(id); }
    if (!on && has) { S.compare = S.compare.filter(x => x !== id); delete S.slotOf[id]; }
  }
  function renderCompare() {
    const k = S.metric, mt = MET[k];
    chipFocus = null;   // 描き直すと強調は消える
    $('msCompareTitle').textContent = `メーカー比較（${mt.label}）`;
    $('msChips').innerHTML = S.compare.map(id => {
      const m = S.byId[id];
      return m ? `<span class="ms-chip" data-name="${esc(label(m))}"><i class="ms-dot" style="background:${S.slotOf[id]}"></i>${esc(label(m))}` +
        `<button type="button" data-act="uncmp" data-id="${esc(id)}" aria-label="${esc(label(m))}を比較から外す">×</button></span>` : '';
    }).join('') + (S.compare.length ? '' : '<span class="ms-note">表のチェックで比べたいメーカーを選んでください（最大8社）。</span>');
    document.querySelectorAll('#msCompareMode button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === S.mode)));
    const last = Math.min(S.months.length - 1, S.idx[latestOf(k)]);
    const months = S.months.slice(0, last + 1), labels = months.map(mlShort);
    const fmt = S.mode === 'units' ? (v => `${num(v)}台`) : (v => `${v >= 0 && S.mode === 'yoy' ? '+' : ''}${(+v).toFixed(1)}%`);
    const series = S.compare.map(id => {
      const m = S.byId[id];
      const data = months.map((mo, i) => {
        const v = m[k][i];
        if (v == null) return null;
        if (S.mode === 'share') { const d = denom(k, i); return d ? +(v / d * 100).toFixed(3) : null; }
        if (S.mode === 'yoy') { const p = pct(v, i >= 12 ? m[k][i - 12] : null); return p == null ? null : +p.toFixed(2); }
        return v;
      });
      const few = S.compare.length <= 4;
      return {
        name: label(m), type: 'line', data, showSymbol: false, symbolSize: 8, connectNulls: false,
        lineStyle: { width: 2, color: S.slotOf[id] }, itemStyle: { color: S.slotOf[id] }, emphasis: { focus: 'series' },
        endLabel: few ? { show: true, formatter: '{a}', color: INK2, fontSize: 11, distance: 6 } : { show: false },
      };
    });
    const c = chart('ec-ms-compare');
    if (!c) return;
    c.setOption({
      animation: false,
      grid: { left: 8, right: S.compare.length <= 4 ? 96 : 28, top: 16, bottom: 44, containLabel: true },
      legend: { show: false },   // 上のチップ（色つき）が凡例
      tooltip: axisTooltip(fmt, true),
      xAxis: Object.assign({ type: 'category', data: labels, boundaryGap: false }, axisCommon),
      yAxis: valueAxis(S.mode === 'units' ? null : (v => `${v}%`)),
      dataZoom: zoom(months.length, months.length - 1, 36),
      series,
    }, true);
    const recent = months.map((mo, i) => ({ mo, i })).slice(-12).reverse();
    $('msCompareTable').innerHTML = S.compare.length ? miniTable(['月'].concat(series.map(x => x.name)),
      recent.map(({ mo, i }) => [ml(mo)].concat(series.map(x => (x.data[i] == null ? '—' : fmt(x.data[i]))))),
      `直近12か月（${{ units: '台数', share: 'シェア', yoy: '前年同月比' }[S.mode]}）。`) : '';
    $('msCompareSub').textContent = {
      units: `${mt.label}の台数（台/月）。`,
      share: `${mt.label}のシェア。分母は全国の台数（易車の总销量）と各社合計の大きい方。`,
      yoy: `${mt.label}の前年同月比。前年の台数が無い月は空白。`,
    }[S.mode] + '初期表示は直近3年。色のチップにマウスを乗せると（スマホはタップ）その社を強調し、縦軸をその社に合わせます。';
  }

  // ---------- 市場全体 ----------
  function renderOrigin() {
    const k = S.metric, mt = MET[k];
    const last = Math.min(S.months.length - 1, S.idx[latestOf(k)]);
    const months = S.months.slice(0, last + 1);
    const totals = months.map((_, i) => S.makers.reduce((s, m) => s + (m[k][i] || 0), 0));
    const first = totals.findIndex(v => v > 0);
    const from = Math.max(0, first);
    const series = ORIGINS.map(([o, name, color]) => ({
      name, type: 'line', stack: 'share', areaStyle: { color, opacity: 0.88 }, symbol: 'none',
      lineStyle: { width: 1, color: '#ffffff' }, itemStyle: { color }, emphasis: { focus: 'series' },
      data: months.slice(from).map((_, j) => {
        const i = from + j, tot = totals[i];
        if (!tot) return null;
        const s = S.makers.reduce((a, m) => a + (m.origin === o ? (m[k][i] || 0) : 0), 0);
        return +(s / tot * 100).toFixed(2);
      }),
    }));
    const yrs = [...new Set(months.slice(from).map(x => x.slice(0, 4)))];
    $('msOriginTable').innerHTML = miniTable(['年'].concat(ORIGINS.map(o => o[1])),
      yrs.reverse().map(y => {
        const idx = months.map((mo, i) => (mo.startsWith(y) && i >= from ? i : -1)).filter(i => i >= 0);
        const tot = idx.reduce((a, i) => a + totals[i], 0);
        return [y + (idx.length < 12 ? `（${idx.length}か月）` : '')].concat(ORIGINS.map(([o]) => {
          const v = idx.reduce((a, i) => a + S.makers.reduce((b, m) => b + (m.origin === o ? (m[k][i] || 0) : 0), 0), 0);
          return tot ? `${(v / tot * 100).toFixed(1)}%` : '—';
        }));
      }), `年間の${mt.label}台数に占める割合。`);
    $('msOriginTitle').textContent = `ブランドの国籍別シェア（${mt.label}）`;
    $('msOriginSub').textContent = `各社の${mt.label}台数を、ブランドの国（合弁は外国側の国）で合計した構成比。` +
      '2018〜2020年は撤退済みブランドを含まないため、中国系がやや少なめに出ます。';
    const c = chart('ec-ms-origin');
    if (!c) return;
    c.setOption({
      animation: false,
      grid: { left: 8, right: 24, top: 40, bottom: 44, containLabel: true },
      legend: { top: 0, left: 0, itemWidth: 12, itemHeight: 8, textStyle: { color: INK2, fontSize: 12 } },
      tooltip: axisTooltip(v => `${(+v).toFixed(1)}%`),
      xAxis: Object.assign({ type: 'category', data: months.slice(from).map(mlShort), boundaryGap: false }, axisCommon),
      yAxis: Object.assign(valueAxis(v => `${v}%`), { max: 100 }),
      dataZoom: zoom(months.length - from, months.length - from - 1, months.length - from),
      series,
    }, true);
  }
  function renderMarket() {
    const rows = (S.monthly['全国'] && S.monthly['全国'].rows) || {};
    const months = Object.keys(rows).sort();
    if (!months.length) { $('msMarketCard').hidden = true; return; }
    const defs = METRICS.map(mt => ({ key: FULL[mt.k], label: mt.label, color: mt.color }))
      .concat([{ key: 'production', label: PRODUCTION.label, color: PRODUCTION.color }]);
    $('msMarketTable').innerHTML = miniTable(['月'].concat(defs.map(d => d.label)),
      months.slice(-24).reverse().map(mo => [ml(mo)].concat(defs.map(d => {
        const v = rows[mo] && rows[mo][d.key];
        return v == null ? '—' : `${(v / 10000).toFixed(1)}万`;
      }))), '直近24か月（万台）。');
    const c = chart('ec-ms-market');
    if (!c) return;
    c.setOption({
      animation: false,
      grid: { left: 8, right: 24, top: 40, bottom: 44, containLabel: true },
      legend: { top: 0, left: 0, itemWidth: 14, itemHeight: 3, icon: 'rect', textStyle: { color: INK2, fontSize: 12 } },
      tooltip: axisTooltip(v => `${(v / 10000).toFixed(1)}万台`),
      xAxis: Object.assign({ type: 'category', data: months.map(mlShort), boundaryGap: false }, axisCommon),
      yAxis: valueAxis(),
      dataZoom: zoom(months.length, months.length - 1, 36),
      series: defs.map(d => ({
        name: d.label, type: 'line', showSymbol: false, symbolSize: 8, connectNulls: false,
        lineStyle: { width: 2, color: d.color }, itemStyle: { color: d.color }, emphasis: { focus: 'series' },
        data: months.map(mo => (rows[mo] && rows[mo][d.key] != null ? rows[mo][d.key] : null)),
      })),
    }, true);
  }

  // ---------- 条件 ----------
  function fillMonths() {
    const sel = $('msMonth'), last = latestOf(S.metric);
    if (!S.month || S.month > last) S.month = last;
    const opts = S.months.filter(m => m <= last).reverse();
    sel.innerHTML = opts.map(m => `<option value="${m}">${ml(m)}${m === last ? '（最新）' : ''}</option>`).join('');
    sel.value = S.month;
  }
  function syncControls() {
    document.querySelectorAll('#msMetric button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.metric === S.metric)));
    document.querySelectorAll('#msPeriod button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.period === S.period)));
    $('msMetricNote').textContent = MET[S.metric].note;
  }
  function renderAll() {
    syncControls();
    fillMonths();
    renderTable();
    renderDetail();
    renderCompare();
    renderOrigin();
    renderMarket();
  }
  function setStatus(html, isError) {
    const el = $('msStatus');
    el.hidden = !html;
    el.className = 'ms-status' + (isError ? ' is-error' : '');
    el.innerHTML = html || '';
  }

  function defaults() {
    const k = S.metric, i = S.idx[latestOf(k)];
    const top = ranked(k, i, 'm', () => true).slice(0, 5).map(x => x.m.id);
    const mazda = S.makers.find(m => m.name === DEFAULT_DETAIL);
    S.detail = mazda ? mazda.id : top[0];
    [...top, mazda && mazda.id].filter(Boolean).forEach(id => toggleCompare(id, true));
  }
  function bind() {
    const root = $('makerStats');
    $('msMetric').addEventListener('click', e => {
      const b = e.target.closest('button[data-metric]');
      if (!b || b.dataset.metric === S.metric) return;
      S.metric = b.dataset.metric;
      renderAll();
    });
    $('msPeriod').addEventListener('click', e => {
      const b = e.target.closest('button[data-period]');
      if (!b || b.dataset.period === S.period) return;
      S.period = b.dataset.period;
      syncControls();
      renderTable();
    });
    $('msMonth').addEventListener('change', e => { S.month = e.target.value; renderTable(); renderDetail(); });
    $('msGroup').addEventListener('change', e => { S.group = e.target.value; S.showAll = false; renderTable(); });
    $('msSearch').addEventListener('input', e => { S.query = e.target.value; renderTable(); });
    $('msShowAll').addEventListener('click', () => { S.showAll = !S.showAll; renderTable(); });
    $('msDetailCmp').addEventListener('click', () => { toggleCompare(S.detail); renderTable(); renderDetail(); renderCompare(); });
    $('msCompareMode').addEventListener('click', e => {
      const b = e.target.closest('button[data-mode]');
      if (!b) return;
      S.mode = b.dataset.mode;
      renderCompare();
    });
    root.addEventListener('click', e => {
      const t = e.target;
      const un = t.closest && t.closest('[data-act="uncmp"]');
      if (un) { toggleCompare(un.dataset.id, false); renderTable(); renderDetail(); renderCompare(); return; }
      const tr = t.closest && t.closest('tr.ms-row');
      if (!tr) return;
      if (t.closest('[data-act="cmp"]') || t.closest('.ms-cmp-label')) return;   // チェックは change で
      S.detail = tr.dataset.id;
      renderTable();
      renderDetail();
      if (window.matchMedia && window.matchMedia('(max-width: 991px)').matches) {
        $('msDetail').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    root.addEventListener('change', e => {
      const cb = e.target.closest && e.target.closest('input[data-act="cmp"]');
      if (!cb) return;
      toggleCompare(cb.closest('tr').dataset.id, cb.checked);
      renderTable();
      renderDetail();
      renderCompare();
    });
    // 比較のチップ：PCはマウスを乗せている間だけ、スマホはタップで強調（focusCompare）
    const chips = $('msChips');
    const noHover = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
    if (!noHover) {
      chips.addEventListener('mouseover', e => {
        const ch = e.target.closest && e.target.closest('.ms-chip[data-name]');
        if (ch && ch.dataset.name !== chipFocus) focusCompare(ch.dataset.name);
      });
      chips.addEventListener('mouseout', e => {
        const to = e.relatedTarget;
        if (chipFocus != null && !(to && to.closest && to.closest('.ms-chip[data-name]'))) focusCompare(null);
      });
    } else {
      chips.addEventListener('click', e => {
        if (!e.target.closest || e.target.closest('[data-act="uncmp"]')) return;   // × は比較から外す
        const ch = e.target.closest('.ms-chip[data-name]');
        if (ch) focusCompare(ch.dataset.name === chipFocus ? null : ch.dataset.name);
      });
      document.addEventListener('click', e => {
        if (chipFocus == null || !e.target.closest) return;
        if (e.target.closest('#msChips') || e.target.closest('#ec-ms-compare')) return;
        focusCompare(null);
      });
    }
    window.addEventListener('resize', (window.__rafThrottle || (f => f))(() => {
      Object.values(S.charts).forEach(c => (window.__ecResize ? window.__ecResize(c) : c.resize()));
    }));
  }

  function start() {
    if (S.started) return S.promise || Promise.resolve();
    S.started = true;
    setStatus('<span class="spinner-border spinner-border-sm text-primary me-2" role="status"></span>易車のメーカー別統計を読み込み中…');
    return load().then(() => {
      const d = S.data;
      $('msUpdated').textContent = `更新 ${d.updated}・最新：卸売・小売・輸出 ${ml(d.latest.retail)}、終端 ${ml(d.latest.terminal)}（${d.makers.length}社）`;
      setStatus('');
      $('msBody').hidden = false;
      defaults();
      bind();
      renderAll();
      requestAnimationFrame(() => Object.values(S.charts).forEach(c => c.resize()));
    }).catch(err => {
      console.error('メーカー別統計を読み込めませんでした', err);
      setStatus(err && err.status === 404
        ? '<i class="fa-regular fa-clock me-2"></i>メーカー別の統計（易車）はまだ公開リポジトリに反映されていません。データの反映後に表示されます。'
        : '<i class="fa-solid fa-triangle-exclamation me-2"></i>メーカー別の統計（易車）を読み込めませんでした。時間をおいて再読み込みしてください。', true);
      S.started = false;
      S.promise = null;
    });
  }

  // 「販売動向」モーダルなどから：汽车之家の厂商名（複数可）を受け取り、比較に入れて先頭を詳細に出す
  window.makerStatsFocus = function (factories) {
    const tab = $('cnsuv-charts-tab');
    if (tab && !tab.classList.contains('active')) tab.click();
    return start().then(() => {
      if (!S.data) return;
      const want = [];
      (factories || []).forEach(f => {
        const t = AH_TO_YICHE[f] || f;
        (Array.isArray(t) ? t : [t]).forEach(x => want.push(x));
      });
      const ids = [];
      want.forEach(w => {
        const [name, master] = String(w).split('@');
        const hit = S.makers.filter(m => m.name === name && (!master || String(m.master) === master));
        if (hit[0] && !ids.includes(hit[0].id)) ids.push(hit[0].id);
      });
      if (!ids.length) return;
      ids.forEach(id => {
        if (!S.compare.includes(id) && S.compare.length >= SLOTS.length) toggleCompare(S.compare[0], false);
        toggleCompare(id, true);
      });
      S.detail = ids[0];
      renderTable();
      renderDetail();
      renderCompare();
      const pane = $('cnsuv-charts-content');
      if (pane) pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  function init() {
    const tab = $('cnsuv-charts-tab');
    if (!tab || !$('makerStats')) return;
    tab.addEventListener('shown.bs.tab', () => {
      start().then(() => requestAnimationFrame(() => Object.values(S.charts).forEach(c => window.__ecResize ? window.__ecResize(c) : c.resize())));
    });
    if (tab.classList.contains('active')) start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
