/*
 * 装備の図解（equip_analyzer.html 用）
 *
 * - 各装備の「日本語の一言説明」と「簡単な図（SVG）」を返す。
 * - キーは装備の原語（汽车之家の項目名 = equip データの f.zh）。日本語名を直しても図解は外れない。
 * - 図はこのファイルのコードで描く（画像ファイルは使わない）。色は画面の配色に合わせている。
 * - 追加するときは E に { t:'説明', n:'補足（任意）', cats:{区分名:'説明'}（分布の項目だけ）, d:描く関数 } を足す。
 *   図は 360×180 の座標で描く。車は右向き（上から見た図では、上側が車の左＝運転席側）。
 * - 読み込み後に document へ 'equip-explain-ready' を送る（画面側はそれを受けて「図解」ボタンを出す）。
 */
(function () {
  'use strict';
  const W = 360, H = 180;
  const C = {
    ownF: '#dbeafe', ownS: '#2563eb', ownG: '#93c5fd',
    othF: '#f1f5f9', othS: '#64748b', othG: '#cbd5e1',
    road: '#e6eaf0', edge: '#94a3b8',
    sense: '#f59e0b', alert: '#ef4444', act: '#2563eb', ok: '#10b981',
    ink: '#334155', ink2: '#64748b', ppl: '#475569', body: '#94a3b8',
    bagF: '#fde68a', bagS: '#d97706', laser: '#8b5cf6', radar: '#0ea5e9', tire: '#334155',
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n1 = v => Math.round(v * 10) / 10;
  const rad = d => d * Math.PI / 180;
  // 文字幅の目安（全角=1em、半角=0.58em）
  const tw = (s, fs) => [...String(s)].reduce((w, ch) => w + (/[　-鿿＀-￯]/.test(ch) ? fs : fs * 0.58), 0);

  // ---------- 部品 ----------
  function tx(x, y, s, o = {}) {
    const fs = o.fs || 11;
    return `<text x="${n1(x)}" y="${n1(y)}" font-size="${fs}" fill="${o.c || C.ink}" text-anchor="${o.a || 'middle'}" font-weight="${o.b ? 700 : 500}" dominant-baseline="central">${esc(s)}</text>`;
  }
  function pill(x, y, s, o = {}) { // 白地の札（中心 x,y）
    const fs = o.fs || 11, w = tw(s, fs) + 14, h = fs + 9;
    return `<rect x="${n1(x - w / 2)}" y="${n1(y - h / 2)}" width="${n1(w)}" height="${h}" rx="${h / 2}" fill="#fff" stroke="${o.c || C.edge}" stroke-width="1.2"/>` +
      tx(x, y, s, { fs, c: o.c || C.ink, b: o.b !== false });
  }
  const MK = { B: C.act, R: C.alert, K: C.ppl, G: '#94a3b8', P: C.laser, A: C.bagS, S: C.ownS };
  function defs() {
    let s = '<defs>';
    for (const [k, c] of Object.entries(MK)) {
      s += `<marker id="exA${k}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1.5L8.5 5L1 8.5z" fill="${c}"/></marker>`;
    }
    return s + '</defs>';
  }
  function arr(d, k = 'B', o = {}) {
    const dash = o.dash === false ? '' : ` stroke-dasharray="${o.dash || '6 4'}"`;
    return `<path d="${d}" fill="none" stroke="${MK[k]}" stroke-width="${o.w || 2.2}"${dash} stroke-linecap="round" stroke-linejoin="round"${o.start ? ` marker-start="url(#exA${k})"` : ''} marker-end="url(#exA${k})"/>`;
  }
  function road(y0, lanes, lh = 44, o = {}) {
    const h = lanes * lh, x0 = o.x0 || 0, x1 = o.x1 || W;
    let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${h}" fill="${C.road}"/>`;
    s += `<path d="M${x0} ${y0}H${x1}M${x0} ${y0 + h}H${x1}" stroke="${C.edge}" stroke-width="1.5"/>`;
    for (let i = 1; i < lanes; i++) {
      const y = y0 + i * lh;
      s += `<path d="M${x0} ${y}H${x1}" stroke="#fff" stroke-width="2.2" stroke-dasharray="14 10"/>`;
    }
    return s;
  }
  function zone(x, y, w, h, o = {}) {
    const c = o.c || C.sense;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" fill-opacity="${o.op ?? 0.22}" stroke="${c}" stroke-opacity=".6" stroke-dasharray="4 3"/>`;
  }
  function cone(x, y, len, spread, dir = 0, o = {}) { // 扇形（dir は右=0°、時計回り）
    const c = o.c || C.sense, a1 = rad(dir - spread / 2), a2 = rad(dir + spread / 2);
    return `<path d="M${n1(x)} ${n1(y)}L${n1(x + len * Math.cos(a1))} ${n1(y + len * Math.sin(a1))}A${len} ${len} 0 ${spread > 180 ? 1 : 0} 1 ${n1(x + len * Math.cos(a2))} ${n1(y + len * Math.sin(a2))}Z" fill="${c}" fill-opacity="${o.op ?? 0.2}" stroke="${c}" stroke-opacity="${o.sop ?? 0.5}" stroke-width="1"/>`;
  }
  function waves(x, y, dir = 0, o = {}) { // 電波・音の弧
    const n = o.n || 3, c = o.c || C.laser, r0 = o.r0 || 6, dr = o.dr || 6, sp = (o.sp || 70) / 2;
    let s = '';
    for (let i = 0; i < n; i++) {
      const r = r0 + i * dr, a1 = rad(dir - sp), a2 = rad(dir + sp);
      s += `<path d="M${n1(x + r * Math.cos(a1))} ${n1(y + r * Math.sin(a1))}A${r} ${r} 0 0 1 ${n1(x + r * Math.cos(a2))} ${n1(y + r * Math.sin(a2))}" fill="none" stroke="${c}" stroke-width="${o.w || 2}" stroke-linecap="round" opacity="${(1 - i * 0.22).toFixed(2)}"/>`;
    }
    return s;
  }
  // 上から見た車（右向き）。own=自車
  function car(x, y, o = {}) {
    const L = o.L || 58, Wd = o.W || 28, hl = L / 2, hw = Wd / 2, own = !!o.own;
    const f = own ? C.ownF : C.othF, s = own ? C.ownS : C.othS, g = own ? C.ownG : C.othG;
    let p = `<g transform="translate(${n1(x)} ${n1(y)})${o.a ? ` rotate(${o.a})` : ''}"${o.op ? ` opacity="${o.op}"` : ''}>`;
    p += `<rect x="${n1(hl * 0.18)}" y="${n1(-hw - 3.5)}" width="5" height="4" rx="1.2" fill="${s}"/><rect x="${n1(hl * 0.18)}" y="${n1(hw - 0.5)}" width="5" height="4" rx="1.2" fill="${s}"/>`;
    // Draw the shell in a fixed coordinate system so every vehicle keeps its original footprint.
    p += `<g transform="scale(${L / 64} ${Wd / 30})">
      <path d="M-31 -9Q-30 -14 -23 -14L12 -15Q24 -15 30 -10Q33 -6 32 0Q33 9 28 11Q22 15 12 15L-23 14Q-31 13 -31 8Z" fill="${f}" stroke="${s}" stroke-width="1.4"/>
      <path d="M-22 -9L-14 -12H8Q14 -11 18 -8Q20 0 18 8L8 12H-14L-22 9Q-24 0 -22 -9Z" fill="${g}"/>
      <path d="M-14 -9Q-5 -12 7 -10Q10 0 7 10Q-6 12 -14 9Q-16 0 -14 -9Z" fill="${f}" stroke="${s}" stroke-width=".8"/>
      <path d="M22 -10L28 -8M22 10L28 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-29 -9L-29 -5M-29 9L-29 5" stroke="${s}" stroke-width="2" stroke-linecap="round"/>
    </g>`;
    if (o.brake) p += `<rect x="${n1(-hl - 1.5)}" y="${n1(-hw + 2)}" width="3.5" height="6" rx="1.2" fill="${C.alert}"/><rect x="${n1(-hl - 1.5)}" y="${n1(hw - 8)}" width="3.5" height="6" rx="1.2" fill="${C.alert}"/>`;
    const blink = side => { const yy = side < 0 ? -hw + 1 : hw - 1; return `<circle cx="${n1(hl - 3)}" cy="${n1(yy)}" r="3.2" fill="${C.sense}" stroke="#fff" stroke-width=".8"/><circle cx="${n1(-hl + 3)}" cy="${n1(yy)}" r="3.2" fill="${C.sense}" stroke="#fff" stroke-width=".8"/>`; };
    if (o.blinkL || o.hazard) p += blink(-1);
    if (o.blinkR || o.hazard) p += blink(1);
    if (o.lidar) p += `<rect x="${n1(hl * 0.05)}" y="-5" width="8" height="10" rx="2.5" fill="${C.laser}"/>`;
    return p + '</g>';
  }
  // 上から見た大きめの車（タイヤ付き）。wheel の順番: 0=左前 1=右前 2=左後 3=右後
  function carBig(cx, cy, o = {}) {
    const L = o.L || 190, Wd = o.W || 82, hl = L / 2, hw = Wd / 2, wl = 30, ww = 12, wx = [hl * 0.58, -hl * 0.58];
    const ghost = !!o.ghost;
    let p = `<g transform="translate(${cx} ${cy})">`;
    p += `<rect x="${-hl}" y="${-hw}" width="${L}" height="${Wd}" rx="24" fill="${C.ownF}" fill-opacity="${ghost ? 0.35 : 1}" stroke="${C.ownS}" stroke-width="1.6"${ghost ? ' stroke-dasharray="6 4"' : ''}/>`;
    p += `<path d="M${n1(hl * 0.3)} ${n1(-hw + 9)}L${n1(hl * 0.5)} ${n1(-hw + 13)}V${n1(hw - 13)}L${n1(hl * 0.3)} ${n1(hw - 9)}Z" fill="${C.ownG}" fill-opacity="${ghost ? 0.4 : 1}"/>`;
    p += `<path d="M${n1(-hl * 0.55)} ${n1(-hw + 11)}L${n1(-hl * 0.7)} ${n1(-hw + 14)}V${n1(hw - 14)}L${n1(-hl * 0.55)} ${n1(hw - 11)}Z" fill="${C.ownG}" fill-opacity="${ghost ? 0.4 : 1}"/>`;
    let i = 0;
    for (const x of wx) for (const sy of [-1, 1]) {
      const y = sy * hw, fill = (o.wheel && o.wheel[i]) || C.tire;
      p += `<rect x="${n1(x - wl / 2)}" y="${n1(y - ww / 2)}" width="${wl}" height="${ww}" rx="4" fill="${fill}"/>`;
      i++;
    }
    return p + '</g>';
  }
  function person(x, y, o = {}) { // 立っている人（足元が x,y）
    const s = o.s || 1, c = o.c || C.ppl;
    return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})" fill="${c}"><circle cx="0" cy="-27" r="4.6"/><rect x="-5" y="-21" width="10" height="12" rx="4"/><rect x="-4.6" y="-11" width="4" height="11" rx="1.8"/><rect x="0.6" y="-11" width="4" height="11" rx="1.8"/></g>`;
  }
  function bike(x, y, o = {}) { // 自転車（右向き、地面が y）
    const s = o.s || 1, c = o.c || C.ppl;
    return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})" stroke="${c}" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="-10" cy="-7" r="7"/><circle cx="10" cy="-7" r="7"/><path d="M-10 -7L-3 -17L7 -17L10 -7M-3 -17L0 -7M5 -21L7 -17"/><path d="M-3 -18L1 -29L7 -22"/><circle cx="2" cy="-33" r="3.6" fill="${c}" stroke="none"/></g>`;
  }
  function warn(x, y, s = 1) {
    return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})"><path d="M0 -11L11 8L-11 8Z" fill="${C.alert}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><rect x="-1.3" y="-5" width="2.6" height="7.5" rx="1.2" fill="#fff"/><circle cx="0" cy="5" r="1.5" fill="#fff"/></g>`;
  }
  function phone(x, y, o = {}) {
    const s = o.s || 1;
    return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})"><rect x="-8" y="-14" width="16" height="28" rx="3.5" fill="#fff" stroke="${C.ppl}" stroke-width="1.6"/><rect x="-5.2" y="-10" width="10.4" height="17" rx="1.2" fill="#c7d2fe"/><circle cx="0" cy="10.2" r="1.3" fill="${C.ppl}"/></g>` +
      (o.badge ? `<circle cx="${n1(x + 8 * s)}" cy="${n1(y - 14 * s)}" r="6" fill="${C.alert}"/>` + tx(x + 8 * s, y - 14 * s + 0.5, '!', { fs: 10, b: 1, c: '#fff' }) : '');
  }
  function tlight(x, y, lit = 'r') {
    const col = { r: C.alert, y: C.sense, g: C.ok };
    return `<rect x="${x}" y="${y}" width="14" height="36" rx="4" fill="#334155"/>` +
      ['r', 'y', 'g'].map((k, i) => `<circle cx="${x + 7}" cy="${y + 7 + i * 11}" r="4" fill="${k === lit ? col[k] : '#64748b'}"/>`).join('');
  }
  function sign(x, y, v, r = 12) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${C.alert}" stroke-width="${n1(r / 4)}"/>` + tx(x, y + 0.5, v, { fs: n1(r * 0.85), b: 1, c: '#0f172a' });
  }
  function pin(x, y, c = C.alert) {
    return `<path d="M${x} ${y}C${x - 3} ${y - 6} ${x - 8} ${y - 10} ${x - 8} ${y - 16}A8 8 0 1 1 ${x + 8} ${y - 16}C${x + 8} ${y - 10} ${x + 3} ${y - 6} ${x} ${y}Z" fill="${c}"/><circle cx="${x}" cy="${y - 16}" r="3" fill="#fff"/>`;
  }
  function sat(x, y) {
    return `<g transform="translate(${x} ${y}) rotate(-30)"><rect x="-5" y="-5" width="10" height="10" rx="2" fill="${C.ppl}"/><rect x="-21" y="-3.5" width="13" height="7" fill="${C.ownS}"/><rect x="8" y="-3.5" width="13" height="7" fill="${C.ownS}"/></g>`;
  }
  function bldg(x, y, w, h) { // 左下が x,y
    let s = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="3" fill="#e2e8f0" stroke="${C.othS}" stroke-width="1.2"/>`;
    const ox = x + (w - 38) / 2;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += `<rect x="${n1(ox + c * 12 + 3)}" y="${y - h + 8 + r * 13}" width="7" height="8" rx="1" fill="#94a3b8"/>`;
    return s;
  }
  function ring(cx, cy, rx, ry) { // 車の周りの見張り範囲
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.laser}" fill-opacity=".08" stroke="${C.laser}" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="5 4"/>`;
  }
  function camDots(cx, cy) { // 前後左右のカメラ
    return [[cx + 29, cy], [cx - 29, cy], [cx + 7, cy - 17], [cx + 7, cy + 17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${C.laser}" stroke="#fff" stroke-width="1.2"/>`).join('');
  }
  function mapBg() {
    return `<rect x="0" y="0" width="${W}" height="${H}" fill="#eef2f7"/><path d="M0 48H360M0 128H360M70 0V180M180 0V180M290 0V180" stroke="#fff" stroke-width="12"/>`;
  }
  // 車内を上から（右向き・左ハンドル）。dx で横にずらす
  function cabin(dx = 0) {
    const X = v => v + dx;
    let s = `<rect x="${X(30)}" y="28" width="262" height="124" rx="44" fill="#f8fafc" stroke="${C.othS}" stroke-width="1.6"/>`;
    s += `<path d="M${X(238)} 40L${X(254)} 47V133L${X(238)} 140Z" fill="${C.othG}" opacity=".7"/>`;
    s += `<rect x="${X(222)}" y="38" width="10" height="104" rx="3" fill="#e2e8f0"/>`;
    s += `<rect x="${X(212)}" y="50" width="6" height="32" rx="3" fill="${C.ppl}"/>`;
    for (const y of [46, 94]) s += `<rect x="${X(170)}" y="${y}" width="38" height="40" rx="8" fill="#e2e8f0" stroke="#cbd5e1"/><rect x="${X(170)}" y="${y}" width="10" height="40" rx="4" fill="#cbd5e1"/>`;
    s += `<rect x="${X(86)}" y="44" width="44" height="92" rx="10" fill="#e2e8f0" stroke="#cbd5e1"/><rect x="${X(86)}" y="44" width="11" height="92" rx="4" fill="#cbd5e1"/>`;
    s += `<path d="M${X(97)} 75H${X(130)}M${X(97)} 105H${X(130)}" stroke="#cbd5e1" stroke-width="1.2"/>`;
    return s;
  }
  // 横から見た車（右向き）。ground=地面の y
  function carSide(dx, ground, o = {}) {
    const g = `translate(${dx} ${ground})`;
    let s = `<g transform="${g}">`;
    s += `<path d="M0 -20L0 -52Q2 -64 16 -66L72 -70L106 -104L200 -106L236 -72L278 -64Q292 -61 292 -46L292 -20Z" fill="${C.ownF}" stroke="${C.ownS}" stroke-width="1.6" stroke-linejoin="round"/>`;
    s += `<path d="M80 -70L110 -99L150 -100V-70Z" fill="${C.ownG}"/><path d="M156 -70V-100L196 -101L226 -70Z" fill="${C.ownG}"/>`;
    for (const wx of [58, 240]) s += `<circle cx="${wx}" cy="-20" r="20" fill="${C.tire}"/><circle cx="${wx}" cy="-20" r="8" fill="#cbd5e1"/>`;
    return s + (o.extra || '') + '</g>';
  }
  // 横から見た座っている人（右向き）。x,y = 腰の位置
  function seated(x, y, o = {}) {
    const P = C.body;
    let s = `<path d="M${x - 30} ${y + 4}H${x + 20}Q${x + 28} ${y + 4} ${x + 28} ${y + 12}V${y + 18}H${x - 30}Z" fill="#cbd5e1"/>`;
    s += `<path d="M${x - 30} ${y + 10}L${x - 44} ${y - 46}Q${x - 45} ${y - 54} ${x - 37} ${y - 55}H${x - 29}Q${x - 22} ${y - 55} ${x - 21} ${y - 48}L${x - 16} ${y + 6}Z" fill="#cbd5e1"/>`;
    s += `<rect x="${x - 50}" y="${y - 72}" width="16" height="13" rx="5" fill="#cbd5e1"/>`;
    s += `<path d="M${x - 8} ${y}L${x - 20} ${y - 38}" stroke="${P}" stroke-width="16" stroke-linecap="round"/>`;
    s += `<circle cx="${x - 21}" cy="${y - 57}" r="9.5" fill="${P}"/>`;
    s += `<path d="M${x - 8} ${y}L${x + 34} ${y - 4}" stroke="${P}" stroke-width="14" stroke-linecap="round"/>`;
    s += `<path d="M${x + 34} ${y - 4}L${x + 40} ${y + 38}" stroke="${P}" stroke-width="11" stroke-linecap="round"/>`;
    s += `<path d="M${x + 40} ${y + 41}H${x + 53}" stroke="${P}" stroke-width="7" stroke-linecap="round"/>`;
    const arm = o.arm === 'wheel' ? `M${x - 18} ${y - 32}L${x + 6} ${y - 16}L${x + 44} ${y - 28}` : `M${x - 18} ${y - 32}L${x - 2} ${y - 12}L${x + 18} ${y - 8}`;
    s += `<path d="${arm}" fill="none" stroke="${P}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    return s;
  }
  function bag(cx, cy, rx, ry, o = {}) {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.bagF}" fill-opacity="${o.op ?? 0.95}" stroke="${C.bagS}" stroke-width="1.6"${o.dash ? ' stroke-dasharray="4 3"' : ''}/>`;
  }
  // 3次ベジェ（カーブした道に車を置く用）
  function bez(P, t) { const u = 1 - t; return [0, 1].map(i => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]); }
  function bezAng(P, t) {
    const u = 1 - t, d = [0, 1].map(i => 3 * u * u * (P[1][i] - P[0][i]) + 6 * u * t * (P[2][i] - P[1][i]) + 3 * t * t * (P[3][i] - P[2][i]));
    return Math.atan2(d[1], d[0]) * 180 / Math.PI;
  }
  function split(P, t) {
    const L = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const p01 = L(P[0], P[1]), p12 = L(P[1], P[2]), p23 = L(P[2], P[3]), p012 = L(p01, p12), p123 = L(p12, p23), p = L(p012, p123);
    return [[P[0], p01, p012, p], [p, p123, p23, P[3]]];
  }
  function sub(P, t0, t1) { const R = split(P, t0)[1]; return split(R, (t1 - t0) / (1 - t0))[0]; }
  const bd = Q => `M${n1(Q[0][0])} ${n1(Q[0][1])}C${n1(Q[1][0])} ${n1(Q[1][1])} ${n1(Q[2][0])} ${n1(Q[2][1])} ${n1(Q[3][0])} ${n1(Q[3][1])}`;
  const shiftY = (P, dy) => P.map(p => [p[0], p[1] + dy]);

  // ---------- 図 ----------
  const D = {};
  // 前方の車に近づく場面（AEB / FCW 共通）
  // Roadside view. Keep both vehicles in the same positions across the two explanations.
  function sedan(x, ground, own) {
    const paint = own ? '#3783cc' : '#84929e', outline = own ? '#153f69' : '#435260';
    return `<g transform="translate(${x} ${ground})">
      <ellipse cx="56" cy="0" rx="54" ry="3" fill="#36495c" opacity=".18"/>
      <path d="M2 -10L4 -23Q5 -26 17 -27L33 -40Q38 -43 53 -43H65Q73 -42 87 -29L104 -25Q111 -23 112 -16L111 -9H3Z" fill="${paint}" stroke="${outline}" stroke-width="1.6"/>
      <path d="M22 -28L36 -39H50V-28ZM54 -39H65Q72 -38 81 -28H54Z" fill="#d9edf6" stroke="${outline}" stroke-width="1"/>
      <path d="M51 -25V-12M72 -24H77M33 -24H38" stroke="${outline}" fill="none" stroke-linecap="round"/>
      <path d="M5 -22H12M102 -21H109" stroke="#fff5ca" stroke-width="2.5"/>
      ${[23, 89].map(cx => `<circle cx="${cx}" cy="-10" r="9" fill="#243746"/><circle cx="${cx}" cy="-10" r="4" fill="#b7c6d2"/>`).join('')}
    </g>`;
  }
  D.front = mode => {
    const brake = mode === 'aeb';
    return tx(80, 24, '自車', { b: 1, c: C.ownS }) + tx(278, 24, '先行車', { b: 1 }) +
      `<path d="M0 109H360V129H0Z" fill="#e5ebf0"/><path d="M0 109H360" stroke="#93a3b3"/>` +
      sedan(24, 109, true) + sedan(222, 109, false) +
      (brake ? `<path d="M38 86L27 58" fill="none" stroke="#ac4128"/><circle cx="24" cy="47" r="13" fill="#fff3ed" stroke="#ac4128"/><path d="M25 37V44" stroke="#863b27" stroke-width="3"/><rect x="17" y="44" width="14" height="8" rx="2" fill="#963b24"/><path d="M20 46v4m4 -4v4m4 -4v4" stroke="#fff" stroke-width="1"/><path d="M28 87h8" stroke="#d43330" stroke-width="4"/>` :
        warn(79, 49, 1) + waves(92, 48, 0, { n: 2, c: '#9a431e', r0: 4, dr: 4 })) +
      `<path d="M141 90H218M141 85V95M218 85V95" fill="none" stroke="#9b531c" stroke-width="1.5"/>` +
      tx(180, 77, '車間が縮まる', { fs: 10, c: '#844111' }) +
      tx(180, 152, brake ? '衝突の危険が高まると、自車がブレーキをかける' : '音や表示で警告。ブレーキを踏むのは運転者', { fs: 13, b: 1 });
  };
  function laneDeparture(assist) {
    return tx(86, 17, '車線を外れそうな自車', { b: 1 }) + road(38, 2, 43) +
      `<path d="M118 81H255" stroke="#b85024" stroke-width="3" stroke-dasharray="14 10"/>` +
      car(106, 94, { own: 1, a: -9, L: 72, W: 33 }) +
      (assist ? arr('M148 88C183 78 202 102 248 102H285', 'B', { dash: false, w: 3 }) :
        arr('M148 87L230 69', 'K') + warn(252, 64)) +
      tx(180, 152, assist ? '車がハンドル操作を補助し、車線の内側へ' : '逸脱を警告。ハンドルを戻すのは運転者', { fs: 13, b: 1 });
  }
  D.ldw = () => laneDeparture(false);
  D.lka = () => laneDeparture(true);
  D.center = () => {
    const P = [[0, 128], [110, 128], [200, 64], [360, 64]], p = bez(P, 0.3), a = bezAng(P, 0.3);
    return `<path d="${bd(P)}" fill="none" stroke="${C.road}" stroke-width="60"/>` +
      `<path d="${bd(shiftY(P, -30))}" fill="none" stroke="${C.edge}" stroke-width="1.5"/><path d="${bd(shiftY(P, 30))}" fill="none" stroke="${C.edge}" stroke-width="1.5"/>` +
      `<path d="${bd(sub(P, 0.02, 0.2))}" fill="none" stroke="${C.act}" stroke-width="2.2" stroke-dasharray="6 4" opacity=".35"/>` +
      car(p[0], p[1], { own: 1, a: n1(a) }) + arr(bd(sub(P, 0.42, 0.97)), 'B') +
      pill(262, 140, '車線の真ん中をずっとキープ', { c: C.act });
  };
  D.bsd = () => road(22, 3, 44) + zone(118, 26, 88, 36, { op: 0.3 }) + zone(118, 114, 88, 36, { op: 0.1 }) +
    tx(162, 132, '死角', { c: '#b45309' }) + car(160, 44) + car(210, 88, { own: 1 }) +
    `<circle cx="217.7" cy="72.5" r="8" fill="none" stroke="${C.sense}" stroke-width="1.5" opacity=".7"/><circle cx="217.7" cy="72.5" r="4.2" fill="${C.sense}" stroke="#fff" stroke-width="1"/>` +
    warn(232, 50, 0.75) + pill(180, 168, '斜め後ろの車をミラーのランプで知らせる');
  D.rear = () => road(28, 2, 46) + cone(205, 97, 76, 26, 180) + car(96, 97) +
    `<path d="M44 89h14M38 97h20M44 105h14" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>` +
    car(236, 97, { own: 1, hazard: 1 }) + pill(180, 152, 'ハザードを点滅して後ろの車に知らせる');
  D.dow = () => road(28, 2, 46) + `<rect x="0" y="120" width="360" height="9" fill="#cbd5e1"/>` +
    zone(70, 50, 112, 32, { op: 0.25 }) + bike(112, 80, { s: 0.85 }) + arr('M136 64L168 64', 'K', { dash: false, w: 1.8 }) +
    car(196, 99, { own: 1 }) + `<path d="M202 85L189 69.7" stroke="${C.ownS}" stroke-width="4" stroke-linecap="round"/>` +
    warn(214, 46, 0.8) + pill(180, 152, 'ドアを開ける前に後ろからの接近を警告');
  D.fatigue = () => `<circle cx="112" cy="90" r="34" fill="#f1f5f9" stroke="${C.ppl}" stroke-width="2"/>` +
    `<path d="M94 86q6 5 12 0M118 86q6 5 12 0" fill="none" stroke="${C.ppl}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="112" cy="106" rx="6" ry="7" fill="${C.ppl}"/>` +
    tx(162, 52, 'Zz', { fs: 16, b: 1, c: C.ink2 }) +
    cone(250, 48, 112, 22, 163, { c: C.laser, op: 0.12 }) +
    `<rect x="244" y="38" width="18" height="12" rx="3" fill="${C.ppl}"/><circle cx="253" cy="44" r="3" fill="#93c5fd"/>` +
    `<rect x="206" y="96" width="136" height="46" rx="10" fill="#fff" stroke="${C.edge}"/>` +
    `<path d="M220 113h16v9a8 8 0 0 1-16 0z" fill="${C.sense}"/><path d="M236 115a4 4 0 0 1 0 8" fill="none" stroke="${C.sense}" stroke-width="2"/>` +
    `<path d="M224 109q2-3 0-6M231 109q2-3 0-6" stroke="#94a3b8" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
    tx(288, 119, '休憩しましょう') + pill(180, 164, 'まぶたの動きや運転のふらつきから眠気を検知');
  D.ecall = () => car(84, 112, { own: 1 }) +
    `<rect x="62" y="56" width="44" height="22" rx="11" fill="${C.alert}"/>` + tx(84, 67, 'SOS', { c: '#fff', b: 1 }) +
    `<path d="M84 78v11" stroke="${C.alert}" stroke-width="2"/>` +
    arr('M122 100Q196 36 256 78', 'P', { w: 1.8 }) + bldg(262, 138, 52, 58) +
    pill(180, 160, 'ボタン一つで救援センターにつながる');
  D.dashcam = () => cone(141, 96, 140, 40, 0, { c: C.laser, op: 0.1 }) + car(110, 96, { own: 1 }) +
    `<circle cx="124" cy="96" r="3.5" fill="${C.laser}"/>` + pill(110, 60, '● 録画', { c: C.alert }) +
    pill(180, 156, '走行中の映像を録画（後付け不要）');
  D.sentry = () => ring(150, 92, 96, 58) +
    car(150, 92, { own: 1 }) + camDots(150, 92) + person(236, 104, { s: 0.95 }) +
    arr('M186 116Q254 150 306 112', 'P', { w: 1.6 }) + phone(322, 96, { badge: 1 }) +
    pill(180, 166, '駐車中も見張り、近づく人を録画して通知');
  const bays = (xs, y0, y1) => `<path d="M${xs[0]} ${y0}H${xs[xs.length - 1]}${xs.map(x => `M${x} ${y0}V${y1}`).join('')}" stroke="${C.edge}" stroke-width="1.5" fill="none"/>`;
  D.apa = () => bays([50, 102, 154, 206, 258, 310], 14, 86) +
    [76, 128, 232, 284].map(x => car(x, 50, { a: -90, L: 52, W: 26 })).join('') +
    `<rect x="160" y="22" width="40" height="58" rx="6" fill="${C.act}" fill-opacity=".06" stroke="${C.act}" stroke-width="1.5" stroke-dasharray="5 4"/>` +
    car(92, 136, { own: 1 }) + arr('M126 136C166 136 180 124 180 92', 'B') +
    pill(262, 140, 'ボタン一つで自動で駐車', { c: C.act });
  D.rpa = () => bays([100, 152, 204, 256], 14, 86) + car(126, 50, { a: -90, L: 52, W: 26 }) + car(230, 50, { a: -90, L: 52, W: 26 }) +
    car(178, 66, { own: 1, a: -90, L: 52, W: 26 }) + arr('M178 126L178 102', 'B', { dash: false }) +
    person(300, 150, { s: 1.25 }) + phone(326, 118) + waves(320, 102, 235, { c: C.laser }) +
    pill(120, 160, '降りてからスマホで出し入れ', { c: C.act });
  D.memory = () => {
    let s = `<rect x="20" y="14" width="324" height="134" rx="10" fill="#eef2f7"/>`;
    for (const x of [66, 92, 118, 144, 170, 196, 222, 278, 304]) s += car(x, 36, { a: -90, L: 34, W: 18 });
    for (let x = 66; x <= 300; x += 26) s += car(x, 126, { a: -90, L: 34, W: 18 });
    s += `<rect x="240" y="18" width="20" height="36" rx="4" fill="none" stroke="${C.act}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    s += car(46, 80, { own: 1, L: 34, W: 18 }) + arr('M66 80L238 80C250 80 250 74 250 60', 'B');
    for (const x of [92, 122, 152, 182, 212]) s += `<circle cx="${x}" cy="80" r="2.4" fill="${C.act}"/>`;
    return s + tx(40, 102, '入口', { fs: 10.5, c: C.ink2 }) + pill(300, 80, 'いつもの枠', { c: C.act }) +
      pill(180, 166, '覚えたルートを自動で走って駐車', { c: C.act });
  };
  D.lanechange = () => road(28, 2, 46) + zone(20, 31, 110, 40, { op: 0.12 }) + car(300, 97) + car(80, 97, { own: 1, blinkL: 1 }) +
    arr('M112 95C168 95 188 51 250 51', 'B') + pill(180, 152, '安全を確かめて隣の車線へ自動で移る', { c: C.act });
  D.tsr = () => road(50, 2, 42) + `<path d="M300 36V50" stroke="#94a3b8" stroke-width="2.5"/>` + sign(300, 24, '60', 13) +
    cone(128, 113, 160, 14, -27.4, { c: C.act, op: 0.14 }) + car(110, 113, { own: 1 }) +
    `<rect x="20" y="144" width="132" height="30" rx="8" fill="#fff" stroke="${C.edge}"/>` + sign(40, 159, '60', 10) + tx(98, 159, 'メーターに表示') +
    pill(270, 159, '標識を読み取る', { c: C.act });
  D.tlr = () => road(56, 2, 39) + `<rect x="232" y="0" width="68" height="180" fill="${C.road}"/>` +
    `<path d="M232 0V56M300 0V56M232 134V180M300 134V180" stroke="${C.edge}" stroke-width="1.5"/>` +
    `<path d="M226 97V132" stroke="#fff" stroke-width="4"/>` + tlight(306, 16, 'r') +
    cone(204, 114, 120, 12, -37.6, { c: C.act, op: 0.14 }) + car(186, 114.5, { own: 1, brake: 1 }) +
    pill(116, 158, '赤信号を認識して止まる', { c: C.alert });
  D.nav = () => mapBg() + `<path d="M70 168V128H180V48H290V46" fill="none" stroke="${C.act}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` +
    car(70, 156, { own: 1, a: -90, L: 28, W: 15 }) + pin(290, 46) + sat(36, 26) +
    `<path d="M44 34L66 140" stroke="${C.laser}" stroke-width="1.4" stroke-dasharray="3 3"/>` +
    pill(240, 152, '衛星で現在地を測って道案内', { c: C.act });
  D.jam = () => mapBg() +
    `<path d="M70 168V128H140" fill="none" stroke="${C.ok}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M140 128H180V92" fill="none" stroke="${C.sense}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M180 92V48H250" fill="none" stroke="${C.alert}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M250 48H290V46" fill="none" stroke="${C.ok}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    car(70, 156, { own: 1, a: -90, L: 28, W: 15 }) + pin(290, 46) +
    `<rect x="208" y="140" width="144" height="30" rx="8" fill="#fff" stroke="${C.edge}"/>` +
    [[C.ok, '順調'], [C.sense, '混雑'], [C.alert, '渋滞']].map(([c, s], i) => `<path d="M${216 + i * 46} 155h12" stroke="${c}" stroke-width="5" stroke-linecap="round"/>` + tx(232 + i * 46, 155, s, { a: 'start', fs: 10.5 })).join('');
  D.transparent = () => `<rect x="0" y="0" width="${W}" height="${H}" fill="#ece5d8"/>` +
    [[160, 96, 13, 9], [205, 72, 10, 7], [272, 44, 9, 7], [118, 116, 8, 6]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#a8a29e" stroke="#78716c"/>`).join('') +
    carBig(180, 90, { L: 210, W: 92, ghost: 1 }) +
    [[285, 90], [75, 90], [200, 42], [200, 138]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${C.laser}" stroke="#fff"/>`).join('') +
    pill(180, 162, '車の真下が透けて見える', { c: C.act });
  D.lidar = cap => {
    let s = '';
    for (let a = -32; a <= 32; a += 8) s += `<path d="M78 96L${n1(78 + 300 * Math.cos(rad(a)))} ${n1(96 + 300 * Math.sin(rad(a)))}" stroke="${C.laser}" stroke-width="1" opacity=".35"/>`;
    s += car(70, 96, { own: 1, lidar: 1 });
    const dots = [];
    for (let y = 82; y <= 110; y += 4) dots.push([252, y]);
    for (let x = 258; x <= 300; x += 7) { dots.push([x, 80]); dots.push([x, 112]); }
    for (let y = 40; y <= 66; y += 4.5) { dots.push([206, y]); dots.push([212, y + 2]); }
    s += dots.map(([x, y]) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="1.9" fill="${C.laser}"/>`).join('');
    return s + pill(180, 160, cap || 'レーザーで周りを立体的に測る', { c: C.laser });
  };
  D.handsoff = () => `<circle cx="180" cy="84" r="50" fill="none" stroke="${C.ppl}" stroke-width="9"/><circle cx="180" cy="84" r="14" fill="${C.ppl}"/>` +
    `<path d="M130 84H230M180 84V134" stroke="${C.ppl}" stroke-width="7"/>` +
    `<circle cx="180" cy="84" r="50" fill="none" stroke="${C.sense}" stroke-width="2.5" stroke-dasharray="5 5"/>` +
    `<ellipse cx="104" cy="46" rx="10" ry="15" transform="rotate(-35 104 46)" fill="none" stroke="${C.ppl}" stroke-width="1.6" stroke-dasharray="3 3"/>` +
    `<ellipse cx="256" cy="46" rx="10" ry="15" transform="rotate(35 256 46)" fill="none" stroke="${C.ppl}" stroke-width="1.6" stroke-dasharray="3 3"/>` +
    arr('M138 56L120 48', 'K', { dash: false, w: 1.6 }) + arr('M222 56L240 48', 'K', { dash: false, w: 1.6 }) +
    pill(180, 160, '手を離し続けると警告', { c: C.alert });
  D.esc = () => {
    const P = [[20, 158], [160, 158], [250, 120], [300, 20]], p = bez(P, 0.4), a = bezAng(P, 0.4);
    return `<path d="${bd(P)}" fill="none" stroke="${C.road}" stroke-width="44"/>` +
      arr(bd(sub(P, 0.5, 0.95)), 'B') + arr('M192 128Q252 110 300 118', 'G') +
      car(322, 124, { a: 32, op: 0.45 }) + car(p[0], p[1], { own: 1, a: n1(a) }) +
      tx(180, 58, 'ESCあり：向きを立て直す', { fs: 10.5, c: C.act, b: 1 }) + tx(300, 164, 'ESCなし：横滑り', { fs: 10.5, c: C.ink2, b: 1 });
  };
  D.abs = () => road(46, 2, 46) + `<rect x="236" y="103" width="22" height="24" rx="3" fill="#fcd34d" stroke="#b45309" stroke-width="1.4"/>` +
    car(80, 115, { own: 1, brake: 1 }) + arr('M114 115L226 115', 'G') + arr('M114 111C170 108 190 72 300 69', 'B') +
    pill(300, 32, 'ABS：よけられる', { c: C.act }) + pill(170, 156, 'ロック：まっすぐ滑る', { c: C.ink2 });
  D.ebd = () => carBig(170, 96, { L: 200, W: 86 }) +
    arr('M228 32L178 32', 'R', { dash: false, w: 4 }) + arr('M112 32L86 32', 'R', { dash: false, w: 2.5 }) +
    tx(203, 15, '前輪：強め', { c: C.alert, b: 1 }) + tx(99, 15, '後輪：弱め', { c: C.alert, b: 1 }) +
    pill(170, 166, '重さのかかり方に合わせて配分', { c: C.alert });
  D.ba = () => `<path d="M60 20L82 104" stroke="${C.ppl}" stroke-width="6" stroke-linecap="round"/><rect x="68" y="102" width="34" height="12" rx="4" fill="${C.ppl}"/>` +
    `<path d="M14 140C14 128 40 118 66 112L78 109C86 108 90 116 84 122L74 128C56 136 34 144 22 146C16 147 14 145 14 140Z" fill="#94a3b8"/>` +
    `<path d="M2 104h10M0 114h10M2 124h8" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>` +
    tx(150, 44, 'ペダルを踏む力', { a: 'start' }) +
    `<rect x="150" y="56" width="180" height="16" rx="8" fill="#e2e8f0"/><rect x="150" y="56" width="72" height="16" rx="8" fill="#94a3b8"/>` +
    tx(150, 98, '実際のブレーキ力', { a: 'start' }) +
    `<rect x="150" y="110" width="180" height="16" rx="8" fill="${C.alert}"/><rect x="150" y="110" width="72" height="16" rx="8" fill="#94a3b8"/>` +
    tx(276, 118.5, '＋アシスト', { fs: 10.5, c: '#fff', b: 1 }) +
    pill(180, 160, '素早く踏むと、足りない力を足す', { c: C.alert });
  D.tcs = () => `<ellipse cx="118" cy="46" rx="46" ry="24" fill="#bae6fd" opacity=".9"/>` + tx(118, 12, '凍結・ぬれた路面', { fs: 10.5, c: '#0369a1', b: 1 }) +
    carBig(180, 92, { L: 200, W: 86 }) +
    `<path d="M100 34A24 24 0 0 1 144 34" fill="none" stroke="${C.ink2}" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#exAK)"/>` +
    arr('M290 92L340 92', 'B', { dash: false, w: 3 }) + pill(180, 162, '空回りを抑えてしっかり発進', { c: C.act });
  D.isofix = () => `<path d="M60 150H300" stroke="${C.edge}" stroke-width="1.5"/>` +
    `<rect x="104" y="112" width="140" height="24" rx="10" fill="#cbd5e1"/>` +
    `<path d="M104 120L80 30Q79 22 88 21L106 20Q113 20 115 27L132 112Z" fill="#cbd5e1"/>` +
    `<path d="M150 108L138 44Q137 34 147 34L176 34Q184 34 184 43L184 72L216 78Q226 80 226 90L226 108Z" fill="${C.ownF}" stroke="${C.ownS}" stroke-width="1.6"/>` +
    `<path d="M150 102L130 111" stroke="${C.ownS}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M120 107h10v9h-10" fill="none" stroke="#334155" stroke-width="3"/>` +
    `<circle cx="126" cy="112" r="13" fill="none" stroke="${C.sense}" stroke-width="2.5"/>` +
    pill(180, 166, '座席のすき間の金具（○）にカチッと固定', { c: C.ownS });
  D.rollover = () => `<path d="M30 150H330" stroke="${C.edge}" stroke-width="2"/>` +
    `<g transform="translate(180 150) rotate(8 52 0)">` +
    `<rect x="-64" y="-30" width="22" height="30" rx="5" fill="${C.tire}"/><rect x="42" y="-30" width="22" height="30" rx="5" fill="${C.tire}"/>` +
    `<rect x="-66" y="-92" width="132" height="66" rx="12" fill="${C.ownF}" stroke="${C.ownS}" stroke-width="1.6"/>` +
    `<path d="M-54 -92L-42 -130Q-40 -134 -36 -134H36Q40 -134 42 -130L54 -92Z" fill="${C.ownF}" stroke="${C.ownS}" stroke-width="1.6"/>` +
    `<path d="M-44 -98L-35 -126H35L44 -98Z" fill="${C.ownG}"/>` +
    `<rect x="-62" y="-80" width="10" height="8" rx="2" fill="${C.alert}"/><rect x="52" y="-80" width="10" height="8" rx="2" fill="${C.alert}"/></g>` +
    arr('M252 26Q284 34 292 66', 'G') + arr('M96 52L96 92', 'B', { dash: false, w: 2.5 }) +
    pill(180, 168, '傾きを察知してブレーキ・出力で防ぐ', { c: C.act });
  D.centerbag = () => `<rect x="62" y="40" width="96" height="112" rx="18" fill="#e2e8f0"/><rect x="202" y="40" width="96" height="112" rx="18" fill="#e2e8f0"/>` +
    `<circle cx="110" cy="58" r="17" fill="${C.body}"/><circle cx="250" cy="58" r="17" fill="${C.body}"/>` +
    `<rect x="86" y="80" width="48" height="66" rx="16" fill="${C.body}"/><rect x="226" y="80" width="48" height="66" rx="16" fill="${C.body}"/>` +
    `<rect x="164" y="34" width="32" height="104" rx="16" fill="${C.bagF}" stroke="${C.bagS}" stroke-width="1.6"/>` +
    arr('M14 96L48 96', 'R', { dash: false, w: 3.5 }) + arr('M130 50L152 50', 'G', { w: 1.6 }) +
    pill(180, 166, '横からの衝突で2人の頭がぶつかるのを防ぐ', { c: C.bagS });
  D.pedestrian = () => `<path d="M0 154H360" stroke="${C.edge}" stroke-width="1.5"/>` + carSide(-60, 154) +
    `<path d="M218 89L174 71" stroke="${C.ownS}" stroke-width="5" stroke-linecap="round"/>` +
    arr('M168 94L168 76', 'B', { dash: false, w: 2 }) +
    `<rect x="226" y="110" width="10" height="26" rx="4" fill="${C.sense}" fill-opacity=".5"/>` +
    person(268, 154, { s: 1.55 }) +
    pill(112, 26, 'ボンネットが持ち上がる', { c: C.act }) + pill(290, 84, 'バンパーで衝撃を吸収', { c: '#b45309' }) +
    pill(180, 170, 'ぶつかった歩行者のけがを減らす');
  D.rcta = () => bays([100, 152, 204, 256], 10, 84) + car(126, 46, { a: -90, L: 52, W: 26 }) + car(230, 46, { a: -90, L: 52, W: 26 }) +
    cone(166, 99, 64, 50, 135) + cone(190, 99, 64, 50, 45) + car(178, 72, { own: 1, a: -90, L: 52, W: 26 }) +
    car(44, 146) + arr('M80 146L112 146', 'K', { dash: false, w: 2 }) + warn(88, 112, 0.8) +
    pill(298, 150, '左右からの車を警告', { c: C.alert });
  D.avas = () => `<rect x="0" y="0" width="${W}" height="54" fill="#f1f5f9"/>` + road(54, 2, 40) +
    car(110, 114, { own: 1 }) + waves(144, 114, 0, { c: C.sense, n: 4, r0: 8, dr: 9, sp: 80, w: 2.2 }) +
    bike(236, 92, { s: 0.85 }) + person(272, 50, { s: 0.95 }) +
    pill(180, 158, '時速20km未満のとき、走行音を外に出す', { c: '#b45309' });
  D.ramp = () => road(20, 2, 40) + `<path d="M150 96C220 100 262 124 330 186" fill="none" stroke="${C.road}" stroke-width="34"/>` +
    car(70, 40, { own: 1, blinkR: 1 }) + arr('M102 40C140 40 150 80 190 84S270 118 318 162', 'B') +
    pill(110, 150, '出口へ自動で降りる（合流も）', { c: C.act });
  D.trace = () => `<path d="M10 140C110 140 120 52 220 52L320 52" fill="none" stroke="#cbd5e1" stroke-width="46" stroke-linejoin="round"/>` +
    `<path d="M10 140C110 140 120 52 220 52L320 52" fill="none" stroke="${C.road}" stroke-width="40" stroke-linejoin="round"/>` +
    `<rect x="322" y="24" width="12" height="56" rx="2" fill="#94a3b8"/>` + car(290, 52, { own: 1 }) +
    arr('M256 52L220 52C120 52 110 140 26 140', 'B') + pill(250, 150, '記録した道筋を自動でバック', { c: C.act });
  D.summon = () => [200, 232, 296, 328].map(x => car(x, 40, { a: -90, L: 48, W: 24 })).join('') +
    `<rect x="252" y="16" width="24" height="48" rx="5" fill="none" stroke="${C.edge}" stroke-dasharray="4 3"/>` +
    car(250, 128, { own: 1, a: 180 }) + arr('M216 128L116 128', 'B') +
    person(52, 150, { s: 1.2 }) + phone(74, 112, { s: 0.8 }) + waves(84, 110, 0, { c: C.laser }) +
    pill(220, 166, '呼ぶと無人で迎えに来る', { c: C.act });
  D.child = () => cabin(0) + `<ellipse cx="104" cy="117" rx="7" ry="12" fill="${C.body}"/><circle cx="116" cy="117" r="8" fill="${C.ppl}"/>` +
    `<rect x="144" y="84" width="12" height="12" rx="3" fill="${C.laser}"/>` + waves(146, 94, 140, { c: C.laser, n: 3, r0: 10, dr: 8, sp: 50 }) +
    `<rect x="300" y="24" width="18" height="14" rx="3" fill="${C.ppl}"/><path d="M304 24v-5a5 5 0 0 1 10 0v5" fill="none" stroke="${C.ppl}" stroke-width="2.2"/>` +
    arr('M262 112Q290 128 316 112', 'P', { w: 1.6 }) + phone(332, 98, { badge: 1 }) +
    pill(180, 168, '車内に残った子どもを見つけて通知', { c: C.alert });
  D.startremind = () => road(52, 1, 52) + car(100, 78, { own: 1 }) + car(240, 78) + arr('M276 78L330 78', 'G', { dash: false, w: 2.5 }) +
    `<rect x="40" y="8" width="150" height="30" rx="10" fill="#fff" stroke="${C.act}" stroke-width="1.4"/><path d="M92 37.3L100 47L108 37.3" fill="#fff" stroke="${C.act}" stroke-width="1.4"/>` +
    tx(115, 23, '♪ 前の車が動きました', { c: C.act, b: 1 }) + pill(180, 140, '止まったままだと音で知らせる');
  D.speaker = () => car(120, 96, { own: 1 }) + `<path d="M154 91H159L166 85V107L159 101H154Z" fill="${C.bagS}"/>` +
    waves(170, 96, 0, { c: C.bagS, n: 3, r0: 8, dr: 9, sp: 70 }) +
    pill(272, 62, '接近通報音', { c: C.ink }) + pill(272, 130, '呼びかけ・音楽', { c: C.ink }) +
    pill(180, 166, '車の外に向けて音を出せる', { c: '#b45309' });
  D.night = () => `<rect x="0" y="0" width="${W}" height="${H}" fill="#0f172a"/><rect x="0" y="52" width="${W}" height="76" fill="#1e293b"/>` +
    `<path d="M0 52H360M0 128H360" stroke="#475569" stroke-width="1.5"/><path d="M0 90H360" stroke="#475569" stroke-width="2" stroke-dasharray="14 10"/>` +
    cone(90, 90, 262, 20, 0, { c: '#f472b6', op: 0.16, sop: 0.4 }) + cone(90, 90, 104, 34, 0, { c: '#fde68a', op: 0.28, sop: 0.3 }) +
    car(60, 90, { own: 1 }) + person(304, 112, { c: '#e2e8f0' }) +
    `<rect x="290" y="74" width="28" height="44" rx="4" fill="none" stroke="${C.sense}" stroke-width="2"/>` +
    tx(150, 144, 'ライトの届く範囲', { c: '#fde68a' }) + tx(290, 144, '赤外線カメラ', { c: '#f9a8d4' }) +
    tx(180, 166, '暗い先の歩行者を見つけて画面に映す', { c: '#e2e8f0', b: 1 });
  D.mod = () => ring(200, 90, 104, 62) +
    car(200, 90, { own: 1 }) + camDots(200, 90) + person(120, 132, { s: 0.8 }) + arr('M104 150L104 112', 'K', { dash: false, w: 2 }) +
    warn(150, 52, 0.85) + pill(180, 166, '止まっているときに周りの動く人を警告', { c: C.alert });
  D.antisub = () => `<path d="M40 150H320" stroke="${C.edge}" stroke-width="1.5"/>` + seated(140, 104) +
    `<path d="M112 60L140 98M120 94L156 100" stroke="${C.ownS}" stroke-width="4" stroke-linecap="round"/>` +
    bag(160, 113, 18, 6) + pill(180, 166, '座面の前がふくらみ、すべり込みを防ぐ', { c: C.bagS });
  D.knee = side => {
    let s = `<path d="M40 150H320" stroke="${C.edge}" stroke-width="1.5"/>`;
    s += `<path d="M196 40H300V112H232Q206 112 198 92Z" fill="#e2e8f0" stroke="#cbd5e1"/>`;
    if (side === 'p') s += `<rect x="236" y="72" width="44" height="24" rx="4" fill="#cbd5e1"/>`;
    s += seated(130, 104, { arm: side === 'd' ? 'wheel' : 'lap' });
    if (side === 'd') s += `<path d="M187 70L230 50" stroke="${C.ppl}" stroke-width="5" stroke-linecap="round"/><path d="M182 50L190 86" stroke="${C.ppl}" stroke-width="6" stroke-linecap="round"/>`;
    s += bag(186, 108, 13, 16);
    const cap = side === 'd' ? '運転席のひざの前でふくらむ' : side === 'p' ? '助手席のひざの前でふくらむ' : 'ひざの前でふくらんで脚を守る';
    return s + pill(180, 168, cap, { c: C.bagS });
  };
  D.sideBag = () => cabin(0) + bag(192, 40, 20, 6) + bag(192, 140, 20, 6) + bag(110, 38, 18, 5, { dash: 1, op: 0.55 }) + bag(110, 142, 18, 5, { dash: 1, op: 0.55 }) +
    arr('M192 2L192 22', 'R', { dash: false, w: 3.5 }) + pill(180, 168, '座席の外側でふくらみ、胸や腰を守る', { c: C.bagS });
  D.curtain = () => `<path d="M0 154H360" stroke="${C.edge}" stroke-width="1.5"/>` + carSide(34, 154) +
    `<path d="M116 57H184V96H110Z" fill="${C.bagF}" fill-opacity=".8" stroke="${C.bagS}" stroke-width="1.6" stroke-dasharray="4 3"/>` +
    `<path d="M190 57H230L258 90V96H190Z" fill="${C.bagF}" fill-opacity=".9" stroke="${C.bagS}" stroke-width="1.6"/>` +
    tx(150, 36, '後席', { c: C.bagS, b: 1 }) + tx(222, 36, '前席', { c: C.bagS, b: 1 }) +
    pill(180, 168, '窓に沿ってカーテン状に下り、頭を守る', { c: C.bagS });
  D.frontBag = () => cabin(0) + bag(206, 66, 12, 16) + bag(214, 114, 14, 18) +
    arr('M352 90L306 90', 'R', { dash: false, w: 3.5 }) + pill(170, 168, '正面衝突でハンドルとダッシュボードからふくらむ', { c: C.bagS });
  D.level = () => {
    const lv = [['L1', 20], ['L2', 36], ['L2+', 52], ['L3', 72], ['L4', 92]];
    let s = '';
    lv.forEach(([n, h], i) => {
      const x = 30 + i * 62, sys = i >= 3;
      s += `<rect x="${x}" y="${128 - h}" width="50" height="${h}" rx="6" fill="${sys ? '#d1fae5' : C.ownF}" stroke="${sys ? '#059669' : C.ownS}" stroke-width="1.4"/>`;
      s += tx(x + 25, 140, n, { b: 1, fs: 12 });
    });
    return s + `<path d="M210 24V130" stroke="#94a3b8" stroke-dasharray="4 4"/>` +
      `<path d="M30 154H204" stroke="${C.ownS}" stroke-width="2"/><path d="M216 154H328" stroke="#059669" stroke-width="2"/>` +
      tx(117, 168, 'ドライバーが監視・責任', { c: C.ownS, b: 1 }) + tx(272, 168, '条件内は車が運転', { c: '#047857', b: 1 });
  };
  D.belt = () => cabin(-24) +
    `<rect x="140" y="40" width="50" height="52" rx="10" fill="none" stroke="${C.ownS}" stroke-width="2.4"/>` +
    `<rect x="134" y="34" width="62" height="112" rx="14" fill="none" stroke="${C.ownS}" stroke-width="1.6" stroke-dasharray="6 4"/>` +
    `<rect x="52" y="30" width="152" height="120" rx="18" fill="none" stroke="${C.ownS}" stroke-width="1.6" stroke-dasharray="2 3"/>` +
    `<path d="M280 56h18" stroke="${C.ownS}" stroke-width="2.4"/><path d="M280 90h18" stroke="${C.ownS}" stroke-width="1.6" stroke-dasharray="6 4"/><path d="M280 124h18" stroke="${C.ownS}" stroke-width="1.6" stroke-dasharray="2 3"/>` +
    tx(302, 56, '運転席のみ', { a: 'start' }) + tx(302, 90, '前席', { a: 'start' }) + tx(302, 124, '全席', { a: 'start' }) +
    pill(150, 168, '締めていない席を警告（範囲は車種で違う）', { c: C.ownS });
  const dot = (x, y, c) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}" stroke="#fff" stroke-width="1.2"/>`;
  D.cams = () => cone(216, 90, 120, 40, 0, { c: C.laser, op: 0.08 }) + cone(103, 90, 70, 70, 180, { c: C.laser, op: 0.08 }) +
    car(180, 90, { own: 1, L: 150, W: 64 }) +
    [[214, 82], [214, 90], [214, 98], [255, 90], [105, 90], [196, 52], [196, 128], [236, 58], [236, 122], [166, 58], [166, 122]].map(([x, y]) => dot(x, y, C.laser)).join('') +
    pill(180, 160, '例：11個のカメラで周りを見る', { c: C.laser });
  D.uss = () => car(180, 90, { own: 1, L: 150, W: 64 }) +
    waves(258, 90, 0, { c: C.sense, n: 3, r0: 10, dr: 8, sp: 100, w: 1.6 }) + waves(102, 90, 180, { c: C.sense, n: 3, r0: 10, dr: 8, sp: 100, w: 1.6 }) +
    [[255, 72], [255, 84], [255, 96], [255, 108], [248, 60], [248, 120], [105, 72], [105, 84], [105, 96], [105, 108], [112, 60], [112, 120]].map(([x, y]) => dot(x, y, C.sense)).join('') +
    pill(180, 160, '例：前後に6個ずつ＝12個', { c: '#b45309' });
  D.radar = () => cone(218, 90, 138, 16, 0, { c: C.radar, op: 0.15 }) +
    cone(210, 63, 50, 70, -45, { c: C.radar, op: 0.12 }) + cone(210, 117, 50, 70, 45, { c: C.radar, op: 0.12 }) +
    cone(90, 63, 50, 70, -135, { c: C.radar, op: 0.12 }) + cone(90, 117, 50, 70, 135, { c: C.radar, op: 0.12 }) +
    car(150, 90, { own: 1, L: 130, W: 58 }) +
    [[215, 90], [208, 64], [208, 116], [92, 64], [92, 116]].map(([x, y]) => dot(x, y, C.radar)).join('') +
    pill(150, 24, '例：前1＋四隅4＝5個', { c: '#0369a1' });
  D.incam = () => cabin(0) + cone(232, 90, 130, 50, 180, { c: C.laser, op: 0.08 }) + cone(228, 64, 44, 46, 180, { c: C.laser, op: 0.22 }) +
    `<rect x="226" y="58" width="8" height="12" rx="2" fill="${C.laser}"/><rect x="230" y="84" width="8" height="12" rx="2" fill="${C.laser}"/>` +
    pill(180, 168, 'ドライバーの眠気や乗っている人の様子を見る', { c: C.laser });
  D.brand = () => {
    const box = (x, t, s, hi) => `<rect x="${x}" y="56" width="74" height="56" rx="10" fill="${hi ? C.ownF : '#f1f5f9'}" stroke="${hi ? C.ownS : C.othS}" stroke-width="${hi ? 2 : 1.2}"/>` +
      tx(x + 37, 76, t, { fs: 11.5, b: 1, c: hi ? C.ownS : C.ink }) + tx(x + 37, 95, s, { fs: 10, c: C.ink2 });
    return tx(180, 30, '運転支援のしくみ', { c: C.ink2 }) +
      box(12, 'センサー', 'カメラ等') + box(100, 'チップ', '計算') + box(188, 'ソフト', 'ブランド', 1) + box(276, '運転支援', 'NOA・駐車') +
      [86, 174, 262].map(x => arr(`M${x + 2} 84L${x + 10} 84`, 'K', { dash: false, w: 1.6 })).join('') +
      `<path d="M225 114V130" stroke="${C.ownS}" stroke-width="1.6"/>` + pill(225, 144, 'ここを誰が作ったかで分類', { c: C.ownS });
  };
  D.hwnoa = () => road(26, 3, 36) + `<rect x="262" y="4" width="88" height="18" rx="3" fill="#15803d"/>` + tx(306, 13, '出口 2km', { fs: 10.5, c: '#fff', b: 1 }) +
    car(176, 80) + car(60, 80, { own: 1 }) + arr('M92 80C122 80 126 44 160 44S220 80 254 80L330 80', 'B') +
    pill(180, 156, '高速道路でナビ通りに自動で走る（NOA）', { c: C.act });
  D.citynoa = () => road(70, 2, 32) + `<rect x="212" y="0" width="64" height="180" fill="${C.road}"/>` +
    `<path d="M212 0V70M276 0V70M212 134V180M276 134V180" stroke="${C.edge}" stroke-width="1.5"/>` +
    `<path d="M244 0V70M244 134V180" stroke="#fff" stroke-width="2.2" stroke-dasharray="14 10"/>` +
    `<path d="M206 104V132" stroke="#fff" stroke-width="4"/>` + tlight(286, 30, 'g') +
    car(110, 118, { own: 1, blinkL: 1 }) + arr('M142 118L196 118C236 118 260 100 260 70L260 22', 'B') +
    pill(110, 40, '都市NOA', { c: C.act }) + pill(110, 158, '信号や交差点のある一般道でも', { c: C.act });
  D.otherRoad = () => road(46, 2, 44) + `<path d="M300 38V46" stroke="#94a3b8" stroke-width="2.5"/><circle cx="300" cy="24" r="13" fill="#fff" stroke="${C.ink2}" stroke-width="2.5"/>` +
    tx(300, 24.5, '?', { fs: 14, b: 1, c: C.ink2 }) + car(100, 112, { own: 1 }) + arr('M132 112L300 112', 'B') +
    pill(180, 156, '高速・市街地以外、または区分が不明');
  D.acc = () => tx(30, 40, '定速', { b: 1, fs: 12 }) + tx(30, 118, 'ACC', { b: 1, fs: 12, c: C.ownS }) +
    road(18, 1, 44, { x0: 60 }) + car(110, 40, { own: 1 }) + pill(250, 40, '設定速度で走るだけ') +
    road(96, 1, 44, { x0: 60 }) + car(110, 118, { own: 1 }) + car(292, 118) +
    arr('M146 126H256', 'B', { dash: false, w: 1.8, start: 1 }) + tx(201, 107, '車間を自動で保つ', { c: C.act, b: 1 });
  D.frontcam = () => {
    const mod = (cx, lens) => `<rect x="${cx - 36}" y="52" width="72" height="36" rx="10" fill="#334155"/>` +
      lens.map(([dx, r]) => `<circle cx="${cx + dx}" cy="70" r="${r}" fill="${C.radar}" stroke="#e2e8f0" stroke-width="2"/>`).join('');
    return `<path d="M10 40H350" stroke="#94a3b8" stroke-dasharray="4 4"/>` + tx(180, 24, 'フロントガラス上部に付くカメラ', { c: C.ink2 }) +
      mod(62, [[0, 9]]) + mod(180, [[-14, 8], [14, 8]]) + mod(298, [[-22, 6], [0, 8], [22, 7]]) +
      tx(62, 108, '単眼', { b: 1 }) + tx(180, 108, '2眼（ステレオ）', { b: 1 }) + tx(298, 108, '3眼', { b: 1 }) +
      tx(62, 128, 'レンズ1つ', { fs: 10.5, c: C.ink2 }) + tx(180, 128, '左右の差で距離を測る', { fs: 10.5, c: C.ink2 }) + tx(298, 128, '遠く・標準・広く', { fs: 10.5, c: C.ink2 });
  };
  D.park = () => car(180, 90, { own: 1, L: 130, W: 60 }) +
    [70, 84, 96, 110].map(y => dot(245, y, C.sense) + dot(115, y, C.sense)).join('') +
    waves(250, 90, 0, { c: C.sense, n: 3, r0: 10, dr: 9, sp: 100, w: 1.8 }) + waves(110, 90, 180, { c: C.sense, n: 3, r0: 10, dr: 9, sp: 100, w: 1.8 }) +
    `<circle cx="56" cy="90" r="9" fill="${C.ppl}"/>` + tx(70, 56, 'ピピピ', { fs: 12, b: 1, c: C.alert }) +
    tx(276, 52, '前', { b: 1, c: '#b45309' }) + tx(92, 130, '後', { b: 1, c: '#b45309' }) +
    pill(180, 160, '近づくほど速い音で知らせる', { c: '#b45309' });
  D.cam360 = () => cone(123, 90, 74, 120, 180, { c: C.act, op: 0.26 }) + cone(237, 90, 74, 120, 0, { c: C.act, op: 0.1 }) +
    cone(180, 62, 30, 140, -90, { c: C.act, op: 0.1 }) + cone(180, 118, 30, 140, 90, { c: C.act, op: 0.1 }) +
    tx(88, 90, 'バック', { c: C.ownS, b: 1 }) +
    car(180, 90, { own: 1, L: 110, W: 52 }) + pill(180, 166, 'バック＝後ろだけ／360度＝前後左右を合成', { c: C.ownS });
  D.tpms = () => carBig(150, 92, { L: 190, W: 80, wheel: [0, 0, 0, C.alert] }) +
    pill(205, 30, '2.5') + pill(95, 30, '2.5') + pill(205, 154, '2.5') + pill(95, 154, '1.8 低下', { c: C.alert }) +
    tx(302, 80, '空気圧', { b: 1, c: C.ink2 }) + tx(302, 98, '（bar）', { fs: 10.5, c: C.ink2 });

  // ---------- 説明（キー＝原語） ----------
  const L3 = { '前のみ': '前席だけ。', '後のみ': '後席だけ。', '前後': '前席と後席の両方。' };
  const NOA_NOTE = '運転の責任はドライバー。前を見て、いつでも操作できる状態が必要。';
  const E = {
    '主动刹车/主动安全系统': { d: () => D.front('aeb'), t: '前の車や歩行者にぶつかりそうになると、まず警告し、それでも間に合わないときは車が自動でブレーキをかけて、衝突を防いだり被害を小さくしたりする。', n: '「前方衝突警告」は知らせるだけ。この機能はブレーキまでかける。' },
    '前方碰撞预警': { d: () => D.front('fcw'), t: '前の車や歩行者に急に近づき、ぶつかる危険があると、音や表示で知らせる。', n: '知らせるだけ。自動でブレーキをかけるのは「自動緊急ブレーキ」。' },
    '车道偏离预警系统': { d: D.ldw, t: 'ウインカーを出さずに車線からはみ出しそうになると、音や表示、ハンドルの振動などで知らせる。', n: '知らせるだけで、ハンドルは動かさない（戻すのは「レーンキープアシスト」）。' },
    '车道保持辅助系统': { d: D.lka, t: '車線からはみ出しそうになると、車が自動でハンドルを少し切って車線の内側へ戻す。', n: 'はみ出しかけた時だけ働く。常に車線の真ん中を走らせるのは「車線中央維持」。' },
    '车道居中保持': { d: D.center, t: 'カメラで車線を見ながら、車線の真ん中を走り続けるようにハンドルを常に細かく自動で調整する。前の車に合わせて速度を調整するACCと組み合わせて使うことが多い。' },
    '并线辅助': { d: D.bsd, t: 'ドアミラーで見えにくい斜め後ろ（死角）に車がいると、ミラーのランプなどで知らせる。そのままウインカーを出すと、点滅や音でさらに強く警告する車種が多い。' },
    '后方碰撞预警': { d: D.rear, t: '後ろの車がぶつかりそうな勢いで近づくと、ハザードランプを点滅させて後ろの車に知らせる。衝突に備えてシートベルトを巻き取るなどする車種もある。' },
    'DOW开门预警': { d: D.dow, t: '止まってドアを開けようとしたとき、後ろから自転車やバイク、車が近づいていると、ランプや音で知らせる。ドアを開けた瞬間の接触事故を防ぐ。' },
    '疲劳驾驶提示': { d: D.fatigue, t: '運転時間やハンドル操作のふらつき、車内カメラで見たまぶたの動き（目を閉じる・あくび）などから眠気や疲れを判断し、休憩をすすめる。' },
    '道路救援呼叫': { d: D.ecall, t: '事故や故障のとき、ボタン一つで救援・サポートセンターにつながる。ボタンはルームミラーの近くや天井にあることが多い。' },
    '内置行车记录仪': { d: D.dashcam, t: 'ドライブレコーダー（走行中の映像を録画するカメラ）が最初から車に組み込まれている。後付けの機器がいらず、映像を車の画面やスマホで見られる車種が多い。' },
    '哨兵模式/千里眼': { d: D.sentry, t: '駐車中も車のカメラで周りを見張り、人が近づいたり車に触れたりすると録画して、スマホに知らせる。いたずらや当て逃げの対策になる。' },
    '辅助泊车入位': { d: D.apa, t: 'カメラや超音波センサーで空いている駐車スペースを見つけ、ボタンを押すだけで、ハンドル・アクセル・ブレーキを車が自動で動かして駐車する。' },
    '遥控泊车': { d: D.rpa, t: '車から降りた後、スマホやキーの操作で車を駐車スペースに入れたり出したりする。両側が狭くてドアを開けにくい場所で便利。' },
    '记忆泊车': { d: D.memory, t: '自宅や職場など、いつも使う駐車場の入口から自分の駐車スペースまでのルートを一度覚えさせると、次からは車がそのルートを自動で走って駐車する。' },
    '辅助变道': { d: D.lanechange, t: 'ウインカーを出す（または車が追い越しを判断する）と、周りの安全を確かめたうえで、車が自動でハンドルを切って隣の車線へ移る。' },
    '道路交通标识识别': { d: D.tsr, t: 'カメラで速度制限などの道路標識を読み取り、メーターやヘッドアップディスプレイに表示する。制限速度を超えると知らせたり、クルーズの設定速度に反映したりする車種もある。' },
    '信号灯识别': { d: D.tlr, t: 'カメラで信号の色を読み取り、画面に表示したり、赤信号なのに進もうとすると知らせたりする。運転支援中は、信号に合わせて自動で止まる・発進する車種もある。' },
    '卫星导航系统': { d: D.nav, t: 'GPSや北斗などの衛星で現在地を測り、目的地までの道順を地図と音声で案内する。' },
    '透明底盘/540度影像': { d: D.transparent, t: '周りのカメラが少し前に撮った路面の映像をつなぎ合わせ、車の真下が透けて見えるように画面に映す。悪路や狭い道で、タイヤの位置や段差・石を確かめられる。', n: '「540度」は、360度ビューに床下の映像を加えたという意味。' },
    '激光雷达数量': { d: () => D.lidar(), t: 'レーザー光を周りに当てて、跳ね返ってくるまでの時間から、物の形と距離を立体的に測るセンサー。暗い所でも正確に測れるため、高度な運転支援に使われる。屋根の前端やライトの近くに付くことが多い。' },
    '方向盘离手检测': { d: D.handsoff, t: 'ハンドルに内蔵したセンサーなどで手を添えているかを確かめ、運転支援中に手を離し続けると警告する。' },
    '车身稳定控制(ESC/ESP/DSC等)': { d: D.esc, t: 'カーブや急なハンドル操作で車が横滑りしそうになると、タイヤごとにブレーキをかけたりエンジンの力を弱めたりして、車の向きを立て直す。' },
    '导航路况信息显示': { d: D.jam, t: 'ナビの地図に道路の混み具合を色分け（緑＝順調、黄＝混雑、赤＝渋滞など）で表示し、空いている道を案内する。' },
    'ABS防抱死': { d: D.abs, t: '急ブレーキでタイヤがロック（回転が止まって滑る状態）しないように、ブレーキを1秒に何回も緩めたりかけたりする。止まりながらハンドルで障害物をよけられる。' },
    '制动力分配(EBD/CBC等)': { d: D.ebd, t: 'ブレーキをかけたときの重さのかかり方（止まるときは前寄りになる、荷物の量など）に合わせて、前後左右のタイヤに配るブレーキの強さを自動で調整し、安定して止まれるようにする。' },
    '刹车辅助(EBA/BAS/BA等)': { d: D.ba, t: 'ブレーキペダルを素早く踏んだのに踏む力が足りないとき、緊急ブレーキだと判断してブレーキの力を一気に強め、止まるまでの距離を短くする。' },
    '牵引力控制(ASR/TCS/TRC等)': { d: D.tcs, t: '発進や加速のとき、雪道やぬれた路面でタイヤが空回りしそうになると、エンジンの力やブレーキを調整して、タイヤが路面をしっかりつかむようにする。' },
    'ISOFIX儿童座椅接口': { d: D.isofix, t: '後席の座面と背もたれのすき間にある金具に、チャイルドシートを直接カチッと固定する国際規格の取り付け口。シートベルトで固定するより取り付けミスが起きにくい。' },
    '防侧翻系统': { d: D.rollover, t: '急なカーブや急なハンドル操作で車が横転しそうになると、センサーで傾きや揺れを察知し、ブレーキやエンジンの力を制御して横転を防ぐ。背の高いSUVなどで特に役立つ。' },
    '前排中间气囊': { d: D.centerbag, t: '運転席と助手席の間でふくらむエアバッグ。横からの衝突のとき、前席の2人の頭どうしや体がぶつかるのを防ぐ。' },
    '被动行人保护': { d: D.pedestrian, t: '歩行者とぶつかったときのけがを小さくする車のつくり。衝撃を吸収するバンパーやボンネットのほか、ぶつかった瞬間にボンネットの後ろ側を持ち上げて、頭が硬いエンジンに当たらないようにする仕組みなどがある。' },
    '倒车车侧预警系统': { d: D.rcta, t: '駐車場からバックで出るとき、左右から近づいてくる車や自転車をセンサーで見つけて知らせる。後ろの横方向は運転席から特に見えにくい。' },
    '低速行车警告': { d: D.avas, t: '電気自動車やPHEVはモーターで走ると音がとても静かなため、ゆっくり走るとき（中国の基準では時速20km未満）に車の外へ走行音を出して、歩行者や自転車に車が近づいていることを知らせる。', n: '「警告」とあるが、歩行者に向けた接近通報音のこと（原語：低速行车警告）。' },
    '辅助匝道自动驶出(入)': { d: D.ramp, t: 'ナビ連動の運転支援（NOA）中に、高速道路の出口へ自動で降りたり、入口から本線へ自動で合流したりする。' },
    '循迹倒车': { d: D.trace, t: '直前に前に進んできた道筋（数十メートル）を記録しておき、同じ道筋をたどって自動でバックする。行き止まりの細い道で引き返すときに便利。' },
    '远程召唤': { d: D.summon, t: 'スマホアプリで呼び出すと、駐車してある場所から乗る人のいる所まで、車が無人で自動走行してくる。' },
    '车内生物监测系统': { d: D.child, t: '車をロックした後も、車内に子どもやペットが残っていないかをレーダーなどで見張り、見つけるとスマホへの通知やクラクションで知らせる。夏の車内の置き去り事故を防ぐ。' },
    '起步提醒': { d: D.startremind, t: '渋滞や信号待ちで止まっているとき、前の車が動き出したのに自分の車が止まったままだと、音で知らせる。' },
    '车外扬声器数量': { d: D.speaker, t: '車の外に向けて音を出すスピーカー。ゆっくり走るときの接近通報音のほか、車外の人への呼びかけや、キャンプで音楽を流すのに使える車種もある。' },
    '夜视系统': { d: D.night, t: '赤外線カメラで、ヘッドライトが届かない暗い先にいる歩行者や動物を見つけ、画面に映して知らせる。' },
    '移动物体预警系统': { d: D.mod, t: '止まっているときやゆっくり動くとき（バックで出るときなど）、カメラやレーダーで車の周りを動く人や物を見つけ、画面や音で知らせる。', n: '知らせるだけで、自動でブレーキはかけない。' },
    '后排座椅防下滑气囊': { d: D.antisub, t: '衝突のとき後席の座面の中でふくらんで腰の前側を支え、体がシートベルトの下にすべり込む（サブマリン現象）のを防ぐエアバッグ。' },
    '膝部气囊/主驾': { d: () => D.knee('d'), t: '衝突のとき、運転席のハンドルの下（ひざの前）でふくらみ、ひざや脚がハンドル下の硬い部分に当たるのを防ぐ。体が前へ投げ出されるのも抑える。' },
    '膝部气囊/副驾': { d: () => D.knee('p'), t: '衝突のとき、助手席のダッシュボード下（グローブボックス付近）でふくらみ、ひざや脚を守る。体が前へ投げ出されるのも抑える。' },
    '膝部气囊/(その他)': { d: () => D.knee('o'), t: 'ひざを守るエアバッグのうち、運転席・助手席のどちらかが仕様表から読み取れないもの。衝突のとき、ひざの前でふくらんで脚を守る。' },
    '辅助驾驶路段/高速': { d: D.hwnoa, t: 'ナビで目的地を決めると、高速道路（都市高速を含む）で、車線変更・追い越し・分岐・出口までを車が自動でこなす運転支援（いわゆるNOA）が使える。', n: NOA_NOTE },
    '辅助驾驶路段/城市': { d: D.citynoa, t: '高速道路だけでなく、信号や交差点のある市街地の一般道でも、右左折や信号での停止・発進を含めてナビ通りに走る運転支援（都市NOA）が使える。', n: NOA_NOTE },
    '辅助驾驶路段/(その他)': { d: D.otherRoad, t: '運転支援が使える道路の区分が「高速道路」「市街地」以外か、仕様表から読み取れないもの。' },
    // ---- 分布（区分ごとの説明つき） ----
    '巡航系统': { d: D.acc, t: 'アクセルを踏まなくても、設定した速度で走り続ける機能。前の車との距離まで自動で保つかどうかで種類が分かれる。',
      cats: { '定速クルーズ': '設定した速度を保つだけ。前の車に近づいたら自分でブレーキを踏む。', 'アダプティブ(ACC)': 'レーダーやカメラで前の車との距離を測り、自動で減速・加速して車間を保つ。渋滞で止まって再発進までできる「全車速」タイプも多い。' } },
    '前方感知摄像头': { d: D.frontcam, t: 'フロントガラス上部などに付いた、前を見る運転支援用のカメラ。レンズの数で種類が分かれる。',
      cats: { '単眼': 'レンズ1つ。', 'ステレオ(双目)': '左右2つのレンズで、人の目のように物までの距離を測る。', '3眼(三目)': '望遠・標準・広角の3つで、遠くと広い範囲を同時に見る。' } },
    '前/后驻车雷达': { d: D.park, t: 'バンパーに付いた超音波センサーで近くの障害物までの距離を測り、近づくほど速い警告音で知らせる（いわゆるコーナーセンサー・バックソナー）。',
      cats: { '前のみ': '前のバンパーだけ。', '後のみ': '後ろのバンパーだけ。', '前後': '前と後ろの両方。' } },
    '驾驶辅助影像': { d: D.cam360, t: '駐車や狭い道で、周りの様子をカメラ映像で画面に映す機能。',
      cats: { 'バックカメラ': 'バックするとき後ろだけを映す。', '360度ビュー': '前後左右4つのカメラ映像を合成し、真上から見下ろしたような映像を映す。' } },
    '胎压监测功能': { d: D.tpms, t: '走行中にタイヤの空気圧を見張り、空気が減ると知らせる。パンクや空気不足に早く気づける。',
      cats: { '警報のみ': '空気圧が下がったことを警告灯で知らせるだけ（どのタイヤかは分からないことが多い）。', '数値表示': '4本それぞれの空気圧を数値で画面に表示する。' } },
    '前/后排侧气囊': { d: D.sideBag, t: '座席の外側（多くは背もたれの中）に入っていて、横からの衝突のとき胸や腰のあたりを守るエアバッグ。', cats: L3 },
    '前/后排头部气囊(气帘)': { d: D.curtain, t: '窓の上の天井側に入っていて、横からの衝突や横転のとき、窓に沿ってカーテンのように下りて頭を守るエアバッグ。', cats: L3 },
    '主/副驾驶座安全气囊': { d: D.frontBag, t: '正面衝突のとき、運転席はハンドルから、助手席はダッシュボードからふくらみ、頭や胸を守る基本のエアバッグ。',
      cats: { '運転席のみ': '運転席だけ。', '両席': '運転席と助手席の両方。' } },
    '辅助驾驶等级': { d: D.level, t: '運転支援・自動運転がどこまでできるかの段階。L2までは、システムが動いていても運転の責任はドライバーにある。',
      n: 'L2+ はL2の高機能版を指す業界の呼び方で、正式な等級ではない。',
      cats: { 'L1': '速度（前の車に合わせた加減速）か、ハンドル（車線維持）のどちらか一方を支援。', 'L2': '速度とハンドルの両方を同時に支援。ドライバーは常に前を見て監視する。', 'L2+': 'L2に加えて、ナビ連動で車線変更や分岐・出口まで支援（NOAなど）。責任はドライバー。', 'L3': '決められた条件の中では車が運転し、ドライバーは前を見ていなくてよい（求められたら交代）。', 'L4': '決められた区域・条件の中では、人が介入しなくても車が運転する。' } },
    '安全带未系提醒': { d: D.belt, t: 'シートベルトを締めていない席があると、警告灯と音で知らせる。どの席まで見張るかが車種で違う。',
      cats: { '運転席のみ': '運転席だけ。', '前席': '運転席と助手席。', '全席': '後席を含むすべての席。' } },
    '摄像头数量': { d: D.cams, t: '運転支援に使う車外カメラの数。前方カメラのほか、周りを見るカメラや横・後ろ向きのカメラがある。数が多いほど周りを広く見られ、高度な運転支援に向く（性能は数だけでは決まらない）。' },
    '超声波雷达数量': { d: D.uss, t: 'バンパーなどに付いた超音波センサーの数。近くの障害物までの距離を測り、駐車支援や低速での接近警告に使う。前後に6個ずつの12個が多い。' },
    '毫米波雷达数量': { d: D.radar, t: '電波で周りの車との距離や速さを測るレーダーの数。雨や霧に強く、ACCや死角警告などに使う。前に1つと四隅に1つずつの「5個」が多い。' },
    '车内摄像头数量': { d: D.incam, t: '車内を見るカメラの数。ドライバーの視線や眠気を見張るカメラ（DMS）、乗っている人の様子を見るカメラ、ビデオ通話用などがある。' },
    '辅助驾驶系统': { d: D.brand, t: '運転支援の「頭脳」にあたるソフトを、どこが開発しているかによる分類。自動車メーカーが自社で作る場合と、Huawei や Momenta などの専門会社から採用する場合がある。' },
    '激光雷达品牌': { d: () => D.lidar('LiDAR本体のメーカー別'), t: '搭載しているLiDAR（レーザーで周りを立体的に測るセンサー）のメーカー。中国車では禾賽（HESAI）、華為（Huawei）、速騰（RoboSense）などが多い。' },
  };

  function get(f) { return (f && (E[f.zh] || E[f.item])) || null; }
  function svg(f) {
    const e = get(f); if (!e) return '';
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc((f.item || '') + 'の図')}">${defs()}${e.d()}</svg>`;
  }
  window.EQUIP_EXPLAIN = { get, svg, keys: () => Object.keys(E) };
  try { document.dispatchEvent(new Event('equip-explain-ready')); } catch (e) { /* 古いブラウザなど */ }
})();
