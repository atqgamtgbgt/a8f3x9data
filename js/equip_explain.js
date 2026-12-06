// Illustrations for the equipment analyzer. All scenes share one 400 × 188 artboard and one set of parts:
//  ・視点は1枚につき1つ（真上から／真横から／車内の断面）。真横の図に車線は描かない
//  ・自車＝緑、ほかの車＝灰、危険・警告＝赤、システムの働き＝濃い緑の矢印、危ない進路＝赤の点線
//  ・運転者への警告は、車から出る吹き出し（メーターなどの表示）として描く
(function () {
  'use strict';
  const C = {
    ink:'#1d3a40', ink2:'#5b7072', mute:'#8fa3a2', teal:'#08796d', tealSoft:'#d4ebe2', clay:'#c2462a', claySoft:'#f7dccf',
    amber:'#ef9d2e', amberSoft:'#fde8c6', paper:'#fbfaf4', white:'#ffffff',
    road:'#e2e6de', roadEdge:'#a9b8b2', block:'#e7ecdf', ground:'#dfe4dc',
    own:'#2f8f80', ownRoof:'#6cb8a8', ownDark:'#1d6a5f', other:'#b3bcbd', otherRoof:'#dde3e3', otherDark:'#7d8a8c',
    glass:'#2e4a53', glassHi:'#6d929a', tire:'#1e2a2e',
    skin:'#e2a37c', shirt:'#3e7f8b', shirtB:'#df8a4c', pants:'#2c4249', seat:'#a4b8ae', seatDark:'#768f84',
    floor:'#eef1e7', dash:'#55696b', bag:'#ffbe7d', bagEdge:'#c4632f', screen:'#eaf3e6', bezel:'#22383e'
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const P = (d, fill='none', stroke='none', w=1, extra='') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const R = (x, y, w, h, fill, r=0, stroke='none', sw=1, extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${extra}/>`;
  const Ci = (x, y, r, fill, stroke='none', sw=1, extra='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${extra}/>`;
  const El = (x, y, rx, ry, fill, stroke='none', sw=1, extra='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${extra}/>`;
  const G = (x, y, o, art) => `<g transform="translate(${x} ${y})${o.r?` rotate(${o.r})`:''}${o.s&&o.s!==1?` scale(${o.s})`:''}${o.sx?` scale(${o.sx} ${o.sy||1})`:''}"${o.op!=null?` opacity="${o.op}"`:''}>${art}</g>`;
  const NS = ' vector-effect="non-scaling-stroke"';
  // 文字：背景色のふちどりで、道路や図形に重なっても読める
  function T(x, y, s, o={}) {
    const {c=C.ink, size=12, a='middle', w=700, halo=true} = o;
    return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${c}" text-anchor="${a}"${halo?` stroke="${o.haloC||C.paper}" stroke-width="3.6" paint-order="stroke" stroke-linejoin="round"`:''}>${esc(s)}</text>`;
  }
  const cap = (s, c=C.ink) => T(200, 180, s, {c, size:12.5});
  // 文字幅の目安（全角＝1字、英数字は約0.6字）
  function tw(s, size) {
    let w = 0;
    for (const ch of String(s)) { const c = ch.codePointAt(0); w += c >= 0x2E80 ? 1 : /[A-Z0-9%]/.test(ch) ? .64 : /[a-z]/.test(ch) ? .56 : .38; }
    return w * size;
  }
  const MK = {[C.teal]:'exT', [C.clay]:'exC', [C.ink]:'exI', [C.ink2]:'exG', [C.amber]:'exA'};
  const defs = '<defs>' + Object.entries(MK).map(([c,id]) =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="6.5" refY="5" orient="auto-start-reverse" markerWidth="4" markerHeight="4" markerUnits="strokeWidth"><path d="M1 1.2L9 5L1 8.8Z" fill="${c}"/></marker>`).join('') +
    `<pattern id="exGravel" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#cfd4c8"/><circle cx="3" cy="4" r="1.3" fill="#b4bbad"/><circle cx="10" cy="9" r="1.1" fill="#bcc2b4"/><circle cx="6" cy="12" r=".9" fill="#aab2a3"/></pattern></defs>`;
  function arrow(d, c=C.teal, o={}) {
    const {w=2.6, dash=false, start=false} = o;
    return P(d, 'none', c, w, `${dash?' stroke-dasharray="6 5"':''} marker-end="url(#${MK[c]})"${start?` marker-start="url(#${MK[c]})"`:''}`);
  }
  const line = (d, c=C.ink2, w=1.2, dash='') => P(d, 'none', c, w, dash?` stroke-dasharray="${dash}"`:'');

  // ---------- 部品：クルマ ----------
  // 真上から見た車。原点＝車の中心、前＝＋x（長さ86・幅35）。o.r で向き、o.s で大きさ
  function carTop(x, y, o={}) {
    const own = (o.kind||'own') === 'own';
    const body = o.body || (own ? C.own : C.other), roof = own ? C.ownRoof : C.otherRoof, edge = own ? C.ownDark : C.otherDark;
    let a = '';
    for (const tx of [-25, 24]) a += R(tx-6.5, -19.4, 13, 4.6, C.tire, 1.8) + R(tx-6.5, 14.8, 13, 4.6, C.tire, 1.8);
    if (o.doorL) a += G(8.5, -17, {r:34}, R(-23, -1.6, 23, 3.4, body, 1.6, C.ink, .9) + P('M-20 -1.6h16', 'none', C.glass, 1.4));
    a += P('M-34 -17.3C-40.6 -16.8 -43 -12 -43 0C-43 12 -40.6 16.8 -34 17.3L28 17.3C37.5 16.9 43 12.5 43 0C43 -12.5 37.5 -16.9 28 -17.3Z', body, C.ink, 1.1);
    a += P('M19 -8.5Q32 -7.6 40 -4.8M19 8.5Q32 7.6 40 4.8', 'none', edge, .8, ' opacity=".6"');
    a += P('M8 -15.6L-23 -15.6L-27.5 -13.8L-23.5 -12.6L5 -12.4Z', C.glass, 'none', 0, ' opacity=".55"') + P('M8 15.6L-23 15.6L-27.5 13.8L-23.5 12.6L5 12.4Z', C.glass, 'none', 0, ' opacity=".55"');
    a += P('M17 -14.4Q20 0 17 14.4L5.2 12.4Q6.8 0 5.2 -12.4Z', C.glass, C.ink, .8) + P('M15.4 -10.5Q17.4 -3 16.2 4', 'none', C.glassHi, 1.1);
    a += R(-18.5, -12.6, 23.7, 25.2, roof, 3.4, C.ink, .8);
    a += P('M-18.5 -12.6L-27.6 -13.4Q-30.2 0 -27.6 13.4L-18.5 12.6Q-17 0 -18.5 -12.6Z', C.glass, C.ink, .8);
    a += P('M12.5 -17.2L9.6 -21.8Q8 -22.4 7.6 -20.9L8.6 -17.2Z', body, C.ink, .8) + P('M12.5 17.2L9.6 21.8Q8 22.4 7.6 20.9L8.6 17.2Z', body, C.ink, .8);
    a += P('M37.6 -14.3Q41.6 -11.6 42.5 -7', 'none', '#fff1c1', 2.4) + P('M37.6 14.3Q41.6 11.6 42.5 7', 'none', '#fff1c1', 2.4);
    const tail = o.brake ? '#ff3a2b' : '#a9433a';
    a += P('M-36.6 -15.8Q-41 -13.2 -42.2 -8.6', 'none', tail, o.brake?3:2.2) + P('M-36.6 15.8Q-41 13.2 -42.2 8.6', 'none', tail, o.brake?3:2.2);
    const blink = (px, py, dx, dy) => Ci(px, py, 3.2, C.amber, C.white, 1) + P(`M${px+dx*5} ${py+dy*5}l${dx*5} ${dy*5}M${px+dx*6} ${py}l${dx*5.5} 0M${px} ${py+dy*6}l0 ${dy*5.5}`, 'none', C.amber, 1.6);
    if (o.hazard) a += blink(40,-14,1,-1) + blink(40,14,1,1) + blink(-40,-14,-1,-1) + blink(-40,14,-1,1);
    if (o.turnL) a += blink(40,-14,1,-1) + blink(-40,-14,-1,-1);
    if (o.mirrorWarn) a += Ci(9.8, -20.6, 3.3, C.amber, C.white, 1.1);
    if (o.extra) a += o.extra;
    return G(x, y, {r:o.r||0, s:o.s||1, op:o.op}, a);
  }
  // 真横から見た車。原点＝後端の地面、前＝＋x（長さ148）
  function carSide(x, y, o={}) {
    const own = (o.kind||'own') === 'own';
    const body = own ? C.own : C.other, edge = own ? C.ownDark : C.otherDark;
    let a = El(75, .5, 74, 3, '#d3d9d0');
    a += P('M4 -12.5L2 -22.5Q2.4 -28 6.5 -29.5L24 -32.5C31 -38 38 -44.5 47 -46.6C60 -49.2 78 -49 89 -46.8C95 -45.4 101 -39 109.5 -33.6L137 -29.6Q145 -28 147 -22.5L148.4 -15Q148.4 -11 145 -10.4L134.5 -10.4A14.5 14.5 0 0 0 105.5 -10.4L44.5 -10.4A14.5 14.5 0 0 0 15.5 -10.4L7 -10.6Q4.4 -11 4 -12.5Z', body, C.ink, 1.2);
    if (o.hood) a += P('M107.6 -41L137.6 -30.6L137 -29.6L109.5 -33.6Z', body, C.ink, 1.1) + P('M109 -34.5L108.2 -40', 'none', C.amber, 2.4);
    a += P('M32.5 -32.4C38 -37 42.5 -41.6 48.8 -43.4C55 -45 62 -45.3 68.8 -45.3L68.8 -32.6Z', C.glass, C.ink, .8);
    a += P('M72.2 -45.3C78 -45.3 84 -45 88.4 -43.9C93 -42.6 98 -37.8 103 -32.8L72.2 -32.6Z', C.glass, C.ink, .8);
    a += P('M7 -27.5L23 -30.6', 'none', edge, .9, ' opacity=".7"') + P('M30 -31.4H107', 'none', edge, 1);
    a += P('M70.5 -32.6V-11M104.5 -31.5Q103 -22 103.5 -12M38.5 -30.5Q37 -22 37.5 -13', 'none', edge, .8, ' opacity=".75"');
    a += P('M60 -27.5h6M94 -27.5h6', 'none', edge, 1.6);
    a += P('M139 -27.8Q145.2 -26.4 146.6 -22.6L139.6 -23.4Z', '#fff1c1', C.ink, .6);
    a += P('M2.4 -24.6Q2.6 -27.6 6.6 -28.8L8.6 -25.4Z', o.brake ? '#ff3a2b' : '#b5463c', C.ink, .6);
    if (o.brake) a += P('M-3 -30l-5 -3M-4 -25h-6M-3 -20l-5 3', 'none', '#e8402c', 1.6);
    a += P('M100.5 -33.6l-3.2 -4.2q-.4 -1.6 1.4 -1.6l4.6 2.6Z', body, C.ink, .7);
    for (const cx of [30, 120]) a += Ci(cx, -11.5, 11.5, C.tire) + Ci(cx, -11.5, 7, '#9aa7a8') + Ci(cx, -11.5, 4.6, '#6c7b7d') + Ci(cx, -11.5, 1.8, '#d0d8d6');
    if (o.lidar) a += R(83, -51.5, 13, 5, C.bezel, 2) + P('M85 -49.2h9', 'none', '#7fe0d0', 1.6);
    if (o.extra) a += o.extra;
    return G(x, y, {s:o.s||1}, a);
  }
  // 正面から見たSUV（横転の図）。原点＝車幅の中心の地面
  function carFront(x, y, o={}) {
    let a = R(-44, -13, 13, 15, C.tire, 3) + R(31, -13, 13, 15, C.tire, 3);
    a += P('M-46 -14Q-47 -26 -42 -33L-36 -50Q-33 -58 -24 -59H24Q33 -58 36 -50L42 -33Q47 -26 46 -14L45 -9Q44 -5 38 -5H-38Q-44 -5 -45 -9Z', C.own, C.ink, 1.3);
    a += P('M-32 -36L-27 -52Q-25 -55 -20 -55H20Q25 -55 27 -52L32 -36Z', C.glass, C.ink, 1) + P('M-22 -51L-14 -39', 'none', C.glassHi, 1.4);
    a += P('M-41 -29Q-35 -28 -27 -24L-39 -23ZM41 -29Q35 -28 27 -24L39 -23Z', '#fff1c1', C.ink, .7);
    a += R(-20, -27, 40, 9, C.ownDark, 3) + P('M-30 -12H30', 'none', C.ownDark, 2);
    a += P('M-45 -36h-6v5h5M45 -36h6v5h-5', C.own, C.ink, .9);
    return G(x, y, {r:o.r||0}, a);
  }

  // ---------- 部品：人・道具 ----------
  // 真上から見た人（見やすさのため車に対して少し大きめ）。r＝向き（0で右向き）
  function personTop(x, y, o={}) {
    return G(x, y, {r:o.r||0, s:o.s||1.4}, El(0, 0, 4.4, 7.4, o.c||C.shirtB, C.ink, .9) + P('M2 -6.2L6 -4.5M2 6.2L6 4.5', 'none', C.skin, 2.2) + Ci(.6, 0, 3.6, '#6b4b3a', C.ink, .8) +
      (o.phone ? R(5.4, 1.6, 3.4, 5.6, C.bezel, 1) : ''));
  }
  function childTop(x, y) { return El(x, y, 3.4, 5.6, C.amber, C.ink, .8) + Ci(x+.5, y, 2.8, '#7a5541', C.ink, .7); }
  // 真横から見た歩く人（高さ約54＝車の長さ148に対し約1.7m）。f＝向き（1で右向き）
  function personSide(x, y, o={}) {
    const f = o.f || 1, c = o.c || C.shirtB;
    const art = Ci(0, -48.5, 4.6, C.skin, C.ink, .9) + P('M-2.4 -51.5Q0 -54.5 3.6 -51.6', 'none', '#6b4b3a', 2.4) +
      P('M-3.6 -42.5Q0 -44.5 3.6 -42.5L4.6 -25H-4.2Z', c, C.ink, .9) +
      P('M-1 -25L-6 -12L-8.5 0M1.6 -25L5 -12L9 -.5', 'none', C.pants, 3.4) +
      P('M-2.4 -40L-6.4 -31L-4.6 -24M2.6 -40L7.4 -32L10 -27', 'none', C.skin, 2.3) +
      P('M-10.5 0h4M7.5 0h4.5', 'none', C.ink, 2.2);
    return G(x, y, {sx:f*(o.s||1), sy:o.s||1}, art);
  }
  function cyclistTop(x, y, o={}) {
    const art = P('M-15 0H15', 'none', C.ink, 2.6) + R(-17, -1.6, 9, 3.2, C.tire, 1.5) + R(8, -1.6, 9, 3.2, C.tire, 1.5) +
      P('M9 -7V7', 'none', C.ink, 2) + El(-2, 0, 4.4, 6.8, C.shirtB, C.ink, .9) + P('M0 -5.5L8 -6.6M0 5.5L8 6.6', 'none', C.skin, 2) + Ci(0, 0, 3.4, '#6b4b3a', C.ink, .8);
    return G(x, y, {r:o.r||0, s:o.s||1.25}, art);
  }
  function warnIcon(x, y, s=1, c=C.clay) {
    return G(x, y, {s}, P('M0 -10.5L11.5 9.5H-11.5Z', c, C.white, 1.6) + P('M0 -3.6v6', 'none', C.white, 2.3) + Ci(0, 6.2, 1.3, C.white));
  }
  // 文字の吹き出し（幅・高さは文字に合わせる）。icon は (cx, cy) を受け取って描く関数
  function noteBubble(x, y, lines, ax, ay, o={}) {
    const size = o.size || 11.5, lh = size * 1.42, pad = 9, iw = o.icon ? 24 : 0;
    const w = Math.round(pad*2 + iw + textW(lines, size)), h = Math.round(pad*1.5 + lines.length*lh);
    if (o.right) x -= w;
    let inner = o.icon ? o.icon(x + pad + 9, y + h/2) : '';
    lines.forEach((s, i) => { inner += T(x + pad + iw, y + pad*.75 + lh*i + lh*.76, s, {a:'start', size, c:(o.colors&&o.colors[i]) || o.c || C.ink, w:(o.weights&&o.weights[i]) || 700, halo:false}); });
    return bubble(x, y, w, h, ax, ay, inner, o);
  }
  const iconWheel = (c=C.teal) => (x, y) => wheelFront(x, y, 9, {rim:c});
  const iconWarn = (x, y) => warnIcon(x, y, .72);
  // 吹き出し（運転者への表示・通知）。ax,ay＝しっぽの先
  function bubble(x, y, w, h, ax, ay, inner, o={}) {
    const r = 7, side = o.side || (ay > y+h ? 'b' : ay < y ? 't' : ax < x ? 'l' : 'r');
    if (side === 'none') return R(x, y, w, h, o.fill||C.white, r, o.stroke||C.ink, 1.3) + inner;
    const bx = Math.max(x+r+6, Math.min(x+w-r-6, ax)), by = Math.max(y+r+5, Math.min(y+h-r-5, ay));
    let d = `M${x+r} ${y}`;
    d += side==='t' ? `H${bx-5.5}L${ax} ${ay}L${bx+5.5} ${y}H${x+w-r}` : `H${x+w-r}`;
    d += `Q${x+w} ${y} ${x+w} ${y+r}`;
    d += side==='r' ? `V${by-5}L${ax} ${ay}L${x+w} ${by+5}V${y+h-r}` : `V${y+h-r}`;
    d += `Q${x+w} ${y+h} ${x+w-r} ${y+h}`;
    d += side==='b' ? `H${bx+5.5}L${ax} ${ay}L${bx-5.5} ${y+h}H${x+r}` : `H${x+r}`;
    d += `Q${x} ${y+h} ${x} ${y+h-r}`;
    d += side==='l' ? `V${by+5}L${ax} ${ay}L${x} ${by-5}V${y+r}` : `V${y+r}`;
    d += `Q${x} ${y} ${x+r} ${y}Z`;
    return P(d, o.fill||C.white, o.stroke||C.ink, 1.3) + inner;
  }
  // 警告の吹き出し。幅は文字に合わせる（w は使わない）
  const alertBubble = (x, y, w, ax, ay, text, o={}) =>
    bubble(x, y, Math.round(36 + tw(text, 11.5)), 28, ax, ay, warnIcon(x+15, y+14.5, .72) + T(x+28, y+19, text, {a:'start', size:11.5, c:o.c||C.clay, halo:false}));
  const textW = (lines, size=11.5) => Math.max(...lines.map(s => tw(s, size)));
  // 車内の画面（スタンドなし）
  function screen(x, y, w, h, inner, o={}) {
    return R(x, y, w, h, C.bezel, 8) + R(x+4, y+4, w-8, h-8, o.bg||C.screen, 5) + inner;
  }
  function phoneIcon(x, y, s=1, o={}) {
    return G(x, y, {s}, R(-9, -15, 18, 30, C.bezel, 3.5) + R(-7, -11.5, 14, 21, o.bg||'#d9ece1', 1.5) + Ci(0, 12.6, 1.1, C.white) + (o.inner||''));
  }
  function bellBadge(x, y, s=1) { return G(x, y, {s}, Ci(0, 0, 6, C.clay, C.white, 1.4) + P('M-2.6 1.6V-1Q-2.6 -3.6 0 -3.6Q2.6 -3.6 2.6 -1V1.6L3.4 2.6H-3.4Z', C.white) + Ci(0, 3.6, .9, C.white)); }
  function wheelFront(x, y, r=20, o={}) {
    const s = r/20;
    return G(x, y, {s, r:o.rot||0}, Ci(0, 0, 18.5, 'none', o.rim||C.ink, 5) + P('M-17 2Q-9 0 -5 3L-3 12Q0 14 3 12L5 3Q9 0 17 2', 'none', C.ink, 4) + Ci(0, 3, 5.5, '#3a5257', C.ink, 1));
  }
  function waves(x, y, o={}) {
    const c = o.c || C.clay, n = o.n || 3;
    let a = ''; for (let i=0; i<n; i++) { const r = 6 + i*6; a += P(`M${r*Math.cos(.75)} ${-r*Math.sin(.75)}A${r} ${r} 0 0 1 ${r*Math.cos(.75)} ${r*Math.sin(.75)}`, 'none', c, o.w||2.2); }
    return G(x, y, {r:o.r||0, s:o.s||1}, a);
  }
  // ルーペ（拡大）の吹き出し
  function zoom(cx, cy, r, ax, ay, inner) {
    const ang = Math.atan2(ay-cy, ax-cx), ex = cx + r*Math.cos(ang), ey = cy + r*Math.sin(ang), zid = `exZ${Math.round(cx)}_${Math.round(cy)}_${Math.round(r)}`;
    return line(`M${ex.toFixed(1)} ${ey.toFixed(1)}L${ax} ${ay}`, C.ink2, 1.2) + Ci(ax, ay, 2.4, C.ink2) +
      `<clipPath id="${zid}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>` +
      Ci(cx, cy, r, C.white) + `<g clip-path="url(#${zid})">${inner}</g>` + Ci(cx, cy, r, 'none', C.ink, 1.5);
  }
  // 地面（真横の図）。車線は描かない
  const ground = (y=140) => R(0, y, 400, 188-y, C.ground) + line(`M0 ${y}H400`, C.roadEdge, 1.4);
  // 真上の道路（横向き）。n車線、幅w
  function road(y0, n, o={}) {
    const w = o.w || 60, x0 = o.x0 || 0, x1 = o.x1 || 400;
    let a = R(x0, y0, x1-x0, n*w, C.road) + line(`M${x0} ${y0+1}H${x1}M${x0} ${y0+n*w-1}H${x1}`, C.roadEdge, 1.6);
    for (let i=1; i<n; i++) a += P(`M${x0} ${y0+i*w}H${x1}`, 'none', C.white, 3, ` stroke-dasharray="20 13"`);
    return a;
  }
  // 駐車場（真上）。区画は下向きに並ぶ
  function bays(y0, xs, depth=88, o={}) {
    let a = '';
    for (const x of xs) a += P(`M${x} ${y0}V${y0+depth}`, 'none', C.white, 3);
    a += P(`M${xs[0]} ${y0+depth}H${xs[xs.length-1]}`, 'none', C.white, 3);
    return a;
  }
  const lot = (y0=14, y1=160) => R(10, y0, 380, y1-y0, C.road, 10);
  const tree = (x, y) => El(x, y, 8, 8, '#c5d8bd', '#a9c19f', 1);
  // 地図（真上）
  function cityMap(o={}) {
    let a = R(0, 0, 400, 188, C.block);
    const v = o.v || [70, 190, 312], h = o.h || [46, 132];
    for (const x of v) a += R(x-9, 0, 18, 188, C.white);
    for (const y of h) a += R(0, y-9, 400, 18, C.white);
    return a + (o.trees === false ? '' : tree(32, 92) + tree(352, 92) + tree(250, 20));
  }
  // 運転席を真横から（前＝右）
  function cockpit(o={}) {
    const drv = o.driver !== false;
    let a = '';
    a += P('M250 18L300 18V160H214Q206 140 198 120L186 98Q182 86 188 78L212 60Z', '#c9d3cc', C.ink, 1.2); // ダッシュボード
    a += P('M212 60L250 18', 'none', C.glassHi, 4) + P('M250 18L300 18', 'none', C.glass, 2);
    a += R(40, 160, 300, 4, C.seatDark, 2); // 床
    a += P('M50 157V150Q52 140 62 138H140Q148 138 150 132L152 122Q150 112 140 110H86L74 38Q72 28 62 27L52 28Q44 30 46 40L58 112Q54 124 50 128Z', C.seat, C.ink, 1.3); // シート
    a += R(48, 12, 22, 20, C.seatDark, 6, C.ink, 1.1); // ヘッドレスト
    // ハンドル：コラムはダッシュボードから運転者の胸へ向かって上がり、リムの上側は前へ傾く
    if (drv) a += P('M196 96L170 78', 'none', '#7d8f8f', 7) + G(166, 74, {r:20}, El(0, 0, 5.5, 24, 'none', C.ink, 4.6) + P('M0 -22V22', 'none', '#3a5257', 3));
    const sx = o.sleepy ? 6 : 0;
    a += P('M92 108Q84 76 92 62Q100 56 110 60L122 92Q124 104 116 110Z', C.shirt, C.ink, 1.2); // 胴体
    a += P('M100 108H160Q170 108 172 116L186 150', 'none', C.pants, 13) + P('M186 150L198 152', 'none', C.ink, 6); // 脚
    a += Ci(96+sx, 42, 12.5, C.skin, C.ink, 1.2) + P(`M${85+sx} 37Q${93+sx} 27 ${106+sx} 33`, 'none', '#6b4b3a', 5); // 頭
    a += o.sleepy ? P('M107 44q3 2 6 0', 'none', C.ink, 1.6) : Ci(107, 42, 1.4, C.ink);
    a += drv ? P('M104 70L130 90L160 80', 'none', C.skin, 6) : P('M104 70L118 98L136 104', 'none', C.skin, 6); // 腕
    return a;
  }
  // 車内を真上から（屋根を外した平面図）。前＝右。座標は carTop と同じ単位で、s 倍に拡大
  function cabin(o={}) {
    const s = 3.35, cx = 196, cy = 90;
    let a = '';
    a += P('M-34 -17.3C-40.6 -16.8 -43 -12 -43 0C-43 12 -40.6 16.8 -34 17.3L28 17.3C37.5 16.9 43 12.5 43 0C43 -12.5 37.5 -16.9 28 -17.3Z', C.own, C.ink, 1.6, NS);
    a += P('M-27 -14.3H9Q11 -14.3 11 -12V12Q11 14.3 9 14.3H-27Q-29.3 14.3 -29.3 12V-12Q-29.3 -14.3 -27 -14.3Z', C.floor, C.ink, 1, NS);
    a += P('M11.5 -14.6L16.6 -14Q19.4 0 16.6 14L11.5 14.6Z', C.glass, C.ink, 1, NS) + P('M-29.8 -13.6L-33.2 -13Q-35 0 -33.2 13L-29.8 13.6Z', C.glass, C.ink, 1, NS);
    a += R(8, -14.3, 3.6, 28.6, C.dash, 1, C.ink, 1, NS) + R(4.5, -11, 4, 6.6, C.dash, 1.4, C.ink, .8, NS); // ダッシュボード・メーター
    const chair = (x, y) => R(x-7.5, y-5.4, 11.5, 10.8, C.seat, 2.2, C.ink, 1, NS) + R(x-10.5, y-5, 3.6, 10, C.seatDark, 1.4, C.ink, 1, NS);
    a += chair(-2, -7.4) + chair(-2, 7.4) + R(-6, -2.2, 14, 4.4, '#c8d2cb', 1.4, C.ink, .8, NS);
    a += R(-23, -13.2, 9.5, 26.4, C.seat, 2.4, C.ink, 1, NS) + R(-26.8, -13.2, 3.8, 26.4, C.seatDark, 1.4, C.ink, 1, NS) + P('M-23 -4.4H-13.5M-23 4.4H-13.5', 'none', C.seatDark, .9, NS);
    a += G(6.2, -7.4, {}, El(0, 0, 1.3, 4.6, 'none', C.ink, 1.6, NS) + P('M0 -4.4V4.4', 'none', C.ink, .9, NS));
    a += P('M12.5 -17.2L10.3 -20.2Q9 -20.8 8.6 -19.6L9.2 -17.2Z', C.own, C.ink, 1, NS) + P('M12.5 17.2L10.3 20.2Q9 20.8 8.6 19.6L9.2 17.2Z', C.own, C.ink, 1, NS);
    let occ = '';
    const person = (x, y, c, belt) => El(x-1.2, y, 2.6, 4.6, c, C.ink, 1, NS) + Ci(x+.3, y, 2.3, '#6b4b3a', C.ink, .8, NS) +
      (belt ? P(`M${x-3} ${y-4}L${x+.4} ${y+4}`, 'none', '#22383e', 1.4, NS) : '');
    for (const [k, px, py, c] of [['d',-4,-7.4,C.shirt],['p',-4,7.4,C.shirtB],['r1',-19.5,-8.6,'#8a9f7c'],['r2',-19.5,0,'#8a7fa3'],['r3',-19.5,8.6,C.shirt]]) {
      if (o.people && o.people[k]) occ += person(px, py, c, o.belts && o.belts[k]);
    }
    if (o.people && o.people.d) occ += P('M-2 -9.8L5.6 -9.2M-2 -5L5.6 -5.6', 'none', C.skin, 1.2, NS);
    a += occ + (o.inner || '');
    return G(cx, cy, {s}, a);
  }
  // cabin の座標→画面座標
  const cab = (x, y) => [196 + x*3.35, 90 + y*3.35];

  // ---------- 1枚ずつの図 ----------
  const D = {};
  // 前方衝突（真横）。自車と前の車の間をセンサーで測っている
  function frontScene(aeb) {
    let a = ground(140) + carSide(24, 140, {s:.92, brake:aeb}) + carSide(262, 140, {s:.86, kind:'other'});
    a += P('M160 112L258 96V138L160 126Z', 'rgba(8,121,109,.14)') + line('M160 112L258 96M160 126L258 138', C.teal, 1, '3 3');
    a += alertBubble(36, 30, 0, 98, 99, aeb ? '① 警告（音・表示）' : '警告（音・表示）');
    if (aeb) a += Ci(134.4, 129.4, 15.5, 'none', C.clay, 2.4, ' stroke-dasharray="4 3"') + T(206, 80, '② 自動でブレーキ', {c:C.clay, size:11.5}) + line('M186 85L144 117', C.clay, 1.1);
    a += T(326, 84, '前の車', {c:C.ink2, size:11.5}) + T(209, 157, 'センサーで車間を監視', {c:C.teal, size:11});
    return a + cap(aeb ? 'ぶつかりそうなら警告し、間に合わなければ自動でブレーキ' : 'ぶつかる危険があると知らせる（ブレーキは運転者）');
  }
  D.aeb = () => frontScene(true);
  D.fcw = () => frontScene(false);

  // 車線まわり（真上）。上＝追い越し車線、自車は下の車線を右へ進む
  D.ldw = () => road(30, 2) + P('M196 90H300', 'none', 'rgba(194,70,42,.35)', 7) +
    carTop(110, 116, {r:-9}) + arrow('M156 106Q220 94 290 72', C.clay, {dash:true}) +
    alertBubble(24, 40, 0, 100, 102, '音・振動で知らせる') + T(388, 52, 'このままでは車線をはみ出す', {c:C.clay, size:11, a:'end'}) +
    cap('ウインカーなしで車線をはみ出しそうになると知らせる');
  D.lka = () => road(30, 2) + carTop(118, 112, {r:-8}) +
    arrow('M163 103Q195 96 222 90', C.clay, {dash:true, w:2.2}) + T(228, 82, '逸脱しそう', {c:C.clay, size:11, a:'start'}) +
    arrow('M163 105Q214 98 246 112T352 120', C.teal) +
    noteBubble(30, 38, ['ハンドルを少し戻す'], 108, 98, {icon:iconWheel(), c:C.teal}) +
    cap('はみ出しそうになると、ハンドルを少し切って車線内へ戻す');
  D.center = () => road(30, 2) + P('M0 90.5H400M0 149H400', 'none', 'rgba(8,121,109,.35)', 6) +
    carTop(100, 120) + line('M150 120H384', C.teal, 1.6, '2 5') + arrow('M146 120H250', C.teal) +
    noteBubble(40, 38, ['常に細かく調整'], 92, 103, {icon:iconWheel(), c:C.teal}) +
    T(388, 82, '左右の車線を認識', {c:C.teal, size:11, a:'end'}) +
    cap('車線の中央を走り続けるよう、ハンドル操作を支援');
  const okBadge = (x, y) => Ci(x, y, 8, C.teal, C.white, 1.4) + P(`M${x-3.6} ${y}l2.6 2.8l5 -5.6`, 'none', C.white, 2);
  D.lanechange = () => road(30, 2) + P('M112 104L8 36V88Z', 'rgba(8,121,109,.14)') + carTop(50, 60, {kind:'other'}) + okBadge(100, 44) +
    carTop(154, 120, {turnL:true}) + arrow('M200 120C258 120 266 60 324 60H384', C.teal) +
    T(8, 22, '後ろの車との距離を確認', {c:C.teal, size:11, a:'start'}) + T(258, 140, 'ウインカーで開始', {c:C.ink2, size:11}) +
    cap('ウインカーを出すと、周りの安全を確かめて隣の車線へ移る');
  D.bsd = () => road(30, 2) + P('M262 92L262 36L140 36L140 92Z', 'rgba(239,157,46,.28)', C.amber, 1.2, ' stroke-dasharray="5 4"') +
    carTop(188, 62, {kind:'other'}) + carTop(256, 120, {mirrorWarn:true}) + T(144, 26, '斜め後ろの死角', {c:'#a8620c', size:11.5, a:'start'}) +
    zoom(348, 66, 30, 266, 99, R(318, 36, 60, 60, '#cdd8d2') +
      P('M324 54Q332 46 352 48Q370 50 372 62Q372 76 356 80Q332 82 325 74Q319 64 324 54Z', '#7d8a8c', C.ink, 1.2) +
      P('M329 57Q335 52 351 53.6Q365 55 366 63Q366 72 354 74.4Q335 76 330 70Q326 64 329 57Z', '#bed3d6') + warnIcon(356, 61, .55, C.amber)) +
    T(348, 114, 'ミラーが点灯', {c:'#a8620c', size:11}) + cap('斜め後ろの死角に車がいると、ドアミラーのランプで知らせる');
  D.rear = () => road(30, 2) + carTop(282, 120, {hazard:true}) + carTop(120, 120, {kind:'other'}) +
    line('M60 112H30M64 120H24M60 128H30', C.mute, 1.6) + arrow('M168 120H222', C.clay) +
    T(122, 78, '後ろの車が急接近', {c:C.clay, size:11.5}) + T(282, 78, 'ハザードを点滅', {c:'#a8620c', size:11.5}) +
    cap('後ろの車が急に近づくと、ハザードの点滅で知らせる');
  D.dow = () => R(0, 22, 400, 128, C.road) + R(0, 150, 400, 14, '#cfd7cc') + line('M0 150H400', C.roadEdge, 1.6) + line('M0 23H400', C.roadEdge, 1.6) +
    P('M0 80H400', 'none', C.white, 3, ' stroke-dasharray="20 13"') +
    carTop(248, 128, {doorL:true}) + cyclistTop(116, 100) + arrow('M142 100H204', C.clay) +
    T(116, 74, '後ろから自転車', {c:C.clay, size:11.5}) + alertBubble(262, 34, 0, 246, 104, 'ドアに注意') +
    T(392, 144, '路肩に停車中', {c:C.ink2, size:10.5, a:'end'}) + cap('ドアを開けるとき、後ろから自転車などが来ると知らせる');
  function cup(x, y) { return P(`M${x-7} ${y-5}h12v8q0 6 -6 6t-6 -6Z`, C.amber, C.ink, 1) + P(`M${x+5} ${y-2.5}q4.6 0 4.6 3t-4.6 3`, 'none', C.ink, 1.2) + P(`M${x-3} ${y-8}q-2 -3 0 -5M${x+1} ${y-8}q-2 -3 0 -5`, 'none', C.ink2, 1); }
  D.fatigue = () => cockpit({sleepy:true}) + R(226, 30, 16, 10, C.bezel, 3) + Ci(234, 35, 2.6, '#4c8d92') +
    P('M226 36L112 40L114 46L226 38Z', 'rgba(8,121,109,.18)') + T(126, 24, 'Zz', {c:C.ink2, size:13, a:'start'}) +
    noteBubble(258, 56, ['休憩しましょう', 'メーターに表示'], 236, 44, {icon:cup, colors:[C.clay, C.ink2], weights:[700, 500]}) +
    T(250, 22, '車内カメラ', {c:C.teal, size:11, a:'start'}) + cap('まぶたの動きや運転の様子から眠気を判断し、休憩をすすめる');
  D.ecall = () => ground(140) + carSide(20, 140, {s:.95}) +
    zoom(70, 50, 32, 106, 98, R(38, 18, 64, 34, '#d5ddd6') + R(42, 34, 56, 26, '#6f8584', 6) + R(56, 39, 28, 16, C.clay, 4) + T(70, 51.5, 'SOS', {c:C.white, size:11, halo:false})) +
    T(108, 34, '天井のボタン', {c:C.ink2, size:11, a:'start'}) +
    G(178, 92, {r:-25}, waves(0, 0, {c:C.teal, n:3, s:1.1})) + arrow('M198 86Q236 64 262 76', C.teal, {dash:true}) +
    R(268, 54, 104, 78, '#e6eee4', 10, C.roadEdge) + Ci(320, 82, 11, C.skin, C.ink, 1) + P('M300 124Q300 100 320 100Q340 100 340 124Z', C.teal, C.ink, 1) +
    P('M306 82Q306 66 320 66Q334 66 334 82', 'none', C.ink, 2.4) + R(302, 80, 5, 9, C.ink, 2) + R(333, 80, 5, 9, C.ink, 2) + P('M307 88Q310 96 318 96', 'none', C.ink, 1.6) +
    T(320, 152, '救援センター', {size:11.5}) + cap('事故や故障のとき、ボタン一つで救援センターにつながる');
  D.dashcam = () => ground(140) + carSide(20, 140, {s:.95}) + P('M112 98L212 70V138L134 118Z', 'rgba(8,121,109,.13)') +
    zoom(84, 48, 30, 108, 98, R(54, 18, 60, 60, '#e9eee8') + P('M54 24H86L114 62', 'none', '#7d9090', 4) + P('M86 24L118 66', 'none', C.glassHi, 3) +
      R(84, 32, 16, 11, C.bezel, 3) + Ci(96, 37.5, 3.4, '#4c8d92') + R(74, 44, 18, 6, '#55696b', 2)) +
    T(118, 28, '内蔵カメラ', {c:C.ink2, size:11, a:'start'}) +
    screen(258, 54, 124, 74, P('M262 124L302 82H338L378 124Z', '#a9b7ab') + P('M320 120v-8M320 104v-7M320 92v-5', 'none', C.white, 2) + Ci(276, 68, 3.4, C.clay) + T(284, 72, 'REC', {c:C.clay, size:10.5, a:'start', halo:false})) +
    arrow('M222 92H246', C.teal) + T(320, 152, '車の画面やスマホで再生', {size:11}) +
    cap('フロントガラス上部のカメラで、走行中の映像を録画');
  D.sentry = () => lot(14, 160) + bays(70, [86, 152, 218, 284], 90) +
    carTop(119, 115, {r:90, kind:'other'}) + carTop(251, 115, {r:90, kind:'other'}) +
    El(185, 110, 50, 58, 'rgba(8,121,109,.10)', C.teal, 1.3, ' stroke-dasharray="5 4"') + carTop(185, 112, {r:90}) +
    [[185,72],[185,153],[167,112],[203,112]].map(([x, y]) => Ci(x, y, 2.6, C.teal, C.white, 1)).join('') +
    personTop(256, 40, {r:160}) + arrow('M244 46L220 60', C.clay, {w:2.2}) + T(272, 30, '人が近づく', {c:C.clay, size:11, a:'start'}) +
    line('M212 112Q270 120 320 112', C.teal, 1.3, '3 4') + phoneIcon(340, 108, 1.1, {inner:warnIcon(0, -1, .55)}) + bellBadge(349, 94, .9) +
    T(340, 142, 'スマホに通知', {size:11}) + cap('駐車中に人が近づくと、録画してスマホに知らせる');
  D.apa = () => lot(14, 160) + bays(72, [40, 104, 168, 232, 296, 360], 88) +
    carTop(72, 116, {r:90, kind:'other'}) + carTop(136, 116, {r:90, kind:'other'}) + carTop(264, 116, {r:90, kind:'other'}) + carTop(328, 116, {r:90, kind:'other'}) +
    R(172, 76, 56, 80, 'rgba(8,121,109,.14)', 4, C.teal, 1.2, ' stroke-dasharray="4 3"') + T(200, 120, '空き', {c:C.teal, size:12}) +
    carTop(300, 44) + arrow('M256 44Q200 44 200 98', C.teal, {dash:true}) + T(250, 30, 'バックで入れる', {c:C.teal, size:11, a:'end'}) +
    cap('空き区画を見つけ、ハンドル・アクセル・ブレーキを車が操作');
  D.rpa = () => lot(14, 160) + bays(70, [112, 172, 232, 292], 90) +
    carTop(142, 114, {r:90, kind:'other'}) + carTop(262, 114, {r:90, kind:'other'}) + carTop(202, 100, {r:90}) + arrow('M202 148V158', C.teal, {w:2.2}) +
    personTop(338, 44, {r:200, phone:true}) + G(318, 52, {r:160}, waves(0, 0, {c:C.teal, s:.8})) +
    T(338, 28, 'スマホやキーで操作', {c:C.teal, size:11}) + T(56, 118, '両側が狭い区画', {c:C.ink2, size:11}) +
    cap('降りたあと、スマホやキーの操作で車を出し入れ');
  D.memory = () => R(14, 14, 372, 146, '#d9ded6', 8) + R(28, 28, 344, 118, C.road, 4) +
    [[120,60],[240,60],[120,114],[240,114]].map(([x, y]) => R(x-7, y-7, 14, 14, '#b9c3bd', 2)).join('') +
    bays(28, [300, 340, 372], 34) + bays(112, [300, 340, 372], 34) +
    R(300, 28, 40, 34, 'rgba(8,121,109,.15)', 2) + R(14, 72, 16, 34, C.road) +
    carTop(64, 89, {s:.7}) + P('M96 89H180Q192 89 192 77V52Q192 44 200 44H286Q320 44 320 50', 'none', C.teal, 2.6, ' stroke-dasharray="7 5"') + arrow('M320 48V56', C.teal) +
    T(320, 80, 'いつもの区画', {c:C.teal, size:11}) + T(46, 124, '入口', {c:C.ink2, size:11}) + T(144, 102, '覚えた経路', {c:C.teal, size:11}) +
    cap('入口から自分の区画までの経路を覚え、次から自動で駐車');
  function recognize(light) {
    let a = ground(140) + carSide(18, 140, {s:.9});
    const sx = 290;
    if (light) a += line(`M${sx} 140V40H${sx-60}`, C.ink, 4) + R(sx-92, 30, 34, 16, C.bezel, 6) + Ci(sx-83, 38, 4.6, '#ff6b4a') + Ci(sx-75, 38, 4.2, '#6d7a72') + Ci(sx-67, 38, 4.6, '#4f6a5f');
    else a += line(`M${sx} 140V68`, C.ink, 3.4) + Ci(sx, 54, 16, C.white, C.clay, 4.2) + T(sx, 59.5, '50', {size:14, halo:false});
    const tx = light ? sx-75 : sx;
    a += P(`M106 101L${tx-14} ${light?30:40}V${light?50:72}Z`, 'rgba(8,121,109,.14)') + line(`M106 101L${tx-14} ${light?30:40}`, C.teal, 1, '3 3');
    a += bubble(26, 22, 120, 52, 92, 104, R(34, 30, 104, 36, C.bezel, 6) +
      (light ? R(50, 41, 26, 14, '#0e2329', 4) + Ci(57, 48, 3.6, '#ff6b4a') + Ci(63, 48, 3.2, '#3a4a46') + Ci(69, 48, 3.6, '#2f4a40') + T(84, 52, '赤信号', {c:'#ffd9cc', size:10, a:'start', halo:false})
             : Ci(56, 48, 11, C.white, C.clay, 3) + T(56, 52, '50', {size:10.5, halo:false}) + T(76, 53, '48 km/h', {c:'#d8efe6', size:11, a:'start', halo:false})));
    return a + T(light?sx-75:sx, light?62:92, light?'信号':'標識', {c:C.ink2, size:11}) + T(150, 18, 'メーターなどに表示', {c:C.teal, size:11, a:'start'}) +
      cap(light ? 'カメラで信号の色を読み取り、表示や注意に使う' : 'カメラで制限速度などの標識を読み取り、メーターに表示');
  }
  D.tsr = () => recognize(false);
  D.tlr = () => recognize(true);
  const navChevron = (x, y, r=0) => G(x, y, {r}, Ci(0, 0, 10, C.white, C.teal, 2.4) + P('M-4 4L0 -5L4 4L0 2Z', C.teal));
  const pin = (x, y) => G(x, y, {}, P('M0 0Q-11 -11 -10 -18A10 10 0 1 1 10 -18Q11 -11 0 0Z', C.clay) + Ci(0, -18, 3.6, C.paper));
  D.nav = () => cityMap() + P('M70 132H178Q190 132 190 120V58Q190 46 202 46H302', 'none', C.teal, 6) + navChevron(70, 132, 90) + pin(312, 50) +
    G(34, 26, {r:-30}, R(-9, -5, 18, 10, '#7a8f95', 2) + R(-22, -3.5, 11, 7, '#2e6f8a', 1) + R(11, -3.5, 11, 7, '#2e6f8a', 1)) + line('M44 34L62 118', C.mute, 1, '2 4') +
    T(108, 120, '現在地', {size:11.5}) + T(312, 74, '目的地', {size:11.5}) + T(58, 18, '衛星', {c:C.ink2, size:10.5, a:'start'}) +
    R(0, 166, 400, 22, C.paper) + cap('衛星で現在地を測り、目的地までの道順を地図と音声で案内');
  D.jam = () => cityMap() + P('M70 132H182', 'none', '#2e9b6a', 7) + P('M182 132Q190 132 190 124V64Q190 46 198 46', 'none', '#e0a22a', 7) + P('M198 46H312', 'none', C.clay, 7) +
    navChevron(62, 132, 90) + R(232, 102, 156, 30, C.white, 8, C.roadEdge) +
    [['順調','#2e9b6a',242],['混雑','#e0a22a',292],['渋滞',C.clay,342]].map(([t, c, x]) => R(x, 113, 12, 8, c, 2) + T(x+16, 121, t, {size:11, a:'start', halo:false})).join('') +
    R(0, 166, 400, 22, C.paper) + cap('道路の混み具合を色分けして、地図に表示');
  D.transparent = () => R(0, 0, 400, 188, 'url(#exGravel)') + P('M0 34H400M0 150H400', 'none', '#b2baa9', 2) +
    P('M222 66Q240 58 252 70Q258 86 244 94Q226 98 218 86Q214 74 222 66Z', '#8c968a', C.ink, 1.2) + P('M226 72Q236 66 244 74', 'none', '#b9c1b3', 2) +
    G(226, 92, {s:1.9}, P('M-34 -17.3C-40.6 -16.8 -43 -12 -43 0C-43 12 -40.6 16.8 -34 17.3L28 17.3C37.5 16.9 43 12.5 43 0C43 -12.5 37.5 -16.9 28 -17.3Z', 'rgba(47,143,128,.16)', C.own, 1.6, NS + ' stroke-dasharray="5 3"') +
      P('M17 -14.4Q20 0 17 14.4M5.2 -12.4Q6.8 0 5.2 12.4M-18.5 -12.6Q-17 0 -18.5 12.6M-27.6 -13.4Q-30.2 0 -27.6 13.4', 'none', C.own, 1, NS + ' stroke-dasharray="3 3" opacity=".7"') +
      G(24, -16.4, {r:-14}, R(-6.5, -2.3, 13, 4.6, C.tire, 1.8)) + G(24, 16.4, {r:-14}, R(-6.5, -2.3, 13, 4.6, C.tire, 1.8)) + R(-31.5, -18.6, 13, 4.6, C.tire, 1.8) + R(-31.5, 14, 13, 4.6, C.tire, 1.8)) +
    noteBubble(12, 46, ['前のカメラが', '少し前に撮った路面'], 0, 0, {icon:(x, y) => R(x-8, y-6, 16, 12, C.bezel, 3) + Ci(x, y, 3.4, '#4c8d92'), colors:[C.ink, C.ink2], size:10.5, side:'none'}) +
    arrow('M150 66Q166 66 172 82', C.teal) +
    T(392, 28, '車の真下が透けて見える', {c:C.teal, size:11.5, a:'end'}) +
    R(0, 164, 400, 24, C.paper) + cap('少し前に撮った路面の映像を合成し、車体の下を透かして表示');
  D.lidar = brand => {
    const mod = (cx, cy) => R(cx-18, cy-8, 36, 15, C.bezel, 5) + P(`M${cx-13} ${cy-.5}h26`, 'none', '#7fe0d0', 2.4);
    if (brand) {
      return ground(140) + carSide(20, 140, {s:.95, lidar:true}) + zoom(104, 46, 26, 106, 91, R(78, 20, 52, 52, '#eef2ea') + mod(104, 46)) +
        line('M206 80H232M232 38V122M232 38h14M232 80h14M232 122h14', C.roadEdge, 2) +
        T(254, 43, '禾賽（HESAI）', {a:'start', size:13}) + T(254, 85, '華為（Huawei）', {a:'start', size:13}) + T(254, 127, '速騰（RoboSense）', {a:'start', size:13}) +
        T(146, 34, 'LiDAR本体', {c:C.ink2, size:11, a:'start'}) + cap('LiDAR本体のメーカー（中国車でよく使われる例）');
    }
    const pts = [[209,94],[208,103],[209,113],[211,123],[208,133],[219,104],[220,116],[264,104],[264,113],[264,122],[266,131],[272,98],[282,96]];
    return ground(140) + carSide(10, 140, {s:.86, lidar:true}) + personSide(214, 140, {s:.92, f:-1}) + carSide(262, 140, {s:.86, kind:'other'}) +
      pts.map(([x, y]) => line(`M88 96L${x} ${y}`, 'rgba(8,121,109,.45)', 1, '3 3')).join('') + pts.map(([x, y]) => Ci(x, y, 2.3, C.teal, C.white, .8)).join('') +
      zoom(56, 44, 22, 87, 95, R(34, 22, 44, 44, '#eef2ea') + mod(56, 44)) +
      T(84, 30, '屋根のLiDAR', {c:C.ink2, size:11, a:'start'}) + T(392, 70, '反射した点で形と距離を測る', {c:C.teal, size:11, a:'end'}) +
      cap('レーザーを当て、跳ね返りで周りの形と距離を立体的に測る');
  };
  D.handsoff = () => R(0, 0, 400, 188, C.paper) + P('M10 150Q60 112 200 108Q340 112 390 150V164H10Z', '#c9d3cc') +
    R(84, 62, 92, 30, C.dash, 10) + wheelFront(130, 112, 44, {rim:C.ink}) + Ci(130, 112, 41.5, 'none', C.teal, 2, ' stroke-dasharray="4 4"') +
    G(72, 66, {r:-20}, P('M-9 8V-6Q-9 -12 -3 -12Q3 -12 3 -6V-2Q8 -4 9 1L7 8Z', C.skin, C.ink, 1.1)) + G(188, 66, {r:20}, P('M9 8V-6Q9 -12 3 -12Q-3 -12 -3 -6V-2Q-8 -4 -9 1L-7 8Z', C.skin, C.ink, 1.1)) +
    arrow('M72 46V32', C.ink2, {w:2}) + arrow('M188 46V32', C.ink2, {w:2}) + T(130, 26, '手を離している', {size:11.5}) +
    line('M60 122L88 118', C.teal, 1) + T(56, 118, 'ハンドルの', {c:C.teal, size:11, a:'end'}) + T(56, 133, 'センサー', {c:C.teal, size:11, a:'end'}) +
    noteBubble(234, 52, ['ハンドルを', '握ってください'], 168, 74, {icon:iconWheel(C.clay), c:C.clay}) +
    T(300, 120, 'メーターに警告', {c:C.ink2, size:11}) + R(0, 166, 400, 22, C.paper) + cap('運転支援中にハンドルから手を離し続けると警告');
  // 横滑り防止：カーブで外へ滑り出す（赤）／1輪のブレーキで曲がる（緑）
  D.esc = () => {
    let a = R(0, 0, 400, 188, '#e7ecdf');
    const road = 'M-20 120H150A180 180 0 0 0 327.3 -28.7';
    a += P(road, 'none', C.road, 84) + P('M-20 78H150A222 222 0 0 0 368.6 -36.6', 'none', C.roadEdge, 1.6) + P('M-20 162H150A138 138 0 0 0 286 -21', 'none', C.roadEdge, 1.6);
    a += P(road, 'none', C.white, 2.6, ' stroke-dasharray="18 12"');
    a += arrow('M226 104Q296 110 338 136', C.clay, {dash:true}) + carTop(360, 138, {r:64, op:.35}) +
      T(392, 104, 'ESCなし：外へ滑り出す', {c:C.clay, size:11, a:'end'});
    a += arrow('M222 100A180 180 0 0 0 300 26', C.teal) + T(250, 22, 'ESCあり：カーブに沿う', {c:C.teal, size:11.5, a:'end'});
    a += carTop(186, 114, {r:-12}) + Ci(213.4, 125.9, 7, 'none', C.clay, 2.2) +
      line('M206 132L170 152', C.clay, 1) + T(168, 158, '外側の前輪にブレーキ（例）', {c:C.clay, size:10.5, a:'end'});
    return a + R(0, 166, 400, 22, C.paper) + cap('横滑りしそうになると、タイヤごとのブレーキで向きを立て直す');
  };
  // ABS：なし（ロックして直進）／あり（よけられる）
  function absPanel(x0, ok) {
    let a = R(x0, 26, 184, 118, C.road, 8) + R(x0+148, 70, 16, 30, C.amber, 3, C.ink, 1) + P(`M${x0+150} 76h12M${x0+150} 84h12M${x0+150} 92h12`, 'none', C.white, 2);
    if (ok) a += carTop(x0+48, 85, {s:.62, r:-4}) + arrow(`M${x0+76} 84Q${x0+124} 76 ${x0+136} 50Q${x0+148} 34 ${x0+176} 36`, C.teal);
    else a += P(`M${x0+8} 79h22M${x0+8} 91h22`, 'none', '#3c4a4c', 3) + carTop(x0+56, 85, {s:.62}) + arrow(`M${x0+84} 85H${x0+142}`, C.clay, {dash:true}) +
      G(x0+156, 85, {}, P('M-7 -7L7 7M7 -7L-7 7', 'none', C.clay, 3));
    return a + T(x0+92, 20, ok ? 'ABSあり' : 'ABSなし', {c:ok?C.teal:C.clay, size:12.5}) +
      T(x0+92, 160, ok ? 'ロックしない → よけられる' : 'タイヤがロック → 曲がれない', {c:ok?C.teal:C.clay, size:11});
  }
  D.abs = () => absPanel(10, false) + absPanel(206, true) + cap('急ブレーキでもタイヤをロックさせず、ハンドルでよけられる');
  // EBD：止まるときは前が重くなる → 前輪のブレーキ力を大きく
  D.ebd = () => ground(118) + carSide(52, 118, {s:1.05, brake:true}) +
    arrow('M176 30V60', C.ink2, {w:2.6}) + T(176, 22, '止まるとき前が重くなる', {c:C.ink2, size:11}) +
    arrow('M178 133H124', C.teal, {w:5}) + arrow('M83.5 133H64', C.teal, {w:3}) +
    T(152, 154, '前輪：強く', {c:C.teal, size:11.5}) + T(74, 154, '後輪：弱く', {c:C.teal, size:11.5}) +
    T(312, 62, 'ブレーキの力を', {c:C.teal, size:12}) + T(312, 80, '前後の荷重に合わせて', {c:C.teal, size:12}) + T(312, 98, '自動で配分', {c:C.teal, size:12}) +
    R(0, 166, 400, 22, C.paper) + cap('荷重のかかり方に合わせ、前後左右のブレーキ力を配分');
  D.ba = () => R(0, 0, 400, 188, C.paper) +
    G(58, 94, {}, R(-38, -62, 76, 116, '#eef2ea', 10) + Ci(8, -52, 3, C.ink2) + P('M8 -52L16 10', 'none', '#7d8a8c', 4) + G(17, 16, {r:-8}, R(-3.5, -13, 7, 26, C.ink2, 2.5)) +
      P('M-34 -34L-14 24', 'none', C.pants, 11) +
      P('M-24 30Q-26 20 -16 18L8 10Q14 9 14 15Q14 21 8 23L-16 34Q-23 37 -24 30Z', '#3a5257', C.ink, 1.1) +
      arrow('M-30 -2H-6', C.clay, {w:2.4})) +
    T(58, 164, '素早く踏む', {size:11.5}) +
    line('M120 146H380M120 146V30', C.ink, 1.4) + T(124, 26, 'ブレーキの力', {size:10.5, a:'start', c:C.ink2}) + T(380, 162, '時間', {size:10.5, a:'end', c:C.ink2}) +
    P('M124 146Q140 146 150 120Q170 74 230 70H376', 'none', C.ink2, 2.4, ' stroke-dasharray="6 5"') + T(372, 88, '踏んだ力だけ', {c:C.ink2, size:11, a:'end'}) +
    P('M124 146Q136 146 144 90Q150 40 176 40H376', 'none', C.teal, 3) + T(372, 32, 'アシストで上乗せ', {c:C.teal, size:11.5, a:'end'}) +
    arrow('M256 66V46', C.teal, {w:2, start:true}) + cap('急ブレーキと判断すると、ブレーキの力を一気に高める');
  D.tcs = () => R(0, 140, 400, 48, '#e3eef3') + line('M0 140H400', '#9fbccb', 1.6) +
    [[40,150],[120,158],[300,156],[360,150]].map(([x, y]) => P(`M${x-6} ${y}h12M${x} ${y-6}v12M${x-4} ${y-4}l8 8M${x+4} ${y-4}l-8 8`, 'none', '#a9c6d4', 1.2)).join('') +
    carSide(110, 140, {s:1}) + P('M216 141q-10 -2 -16 -8M218 136q-12 -6 -14 -16', 'none', '#9fbccb', 2) +
    G(230, 128.5, {}, P('M-15 2A15 15 0 1 1 6 13.6', 'none', C.clay, 2.4, ' marker-end="url(#exC)"')) + T(258, 108, '前輪が空転', {c:C.clay, size:11.5, a:'start'}) +
    noteBubble(24, 28, ['駆動力をしぼる', '空転する輪にブレーキ'], 150, 108, {c:C.teal}) +
    cap('雪道などで発進・加速するとき、タイヤの空転を抑える');
  D.isofix = () => R(0, 0, 400, 188, C.paper) + R(30, 150, 240, 4, C.seatDark, 2) +
    P('M40 150V140Q42 126 54 124H190Q206 124 208 132V150Z', C.seat, C.ink, 1.3) + P('M54 124L36 34Q34 22 46 20L60 20Q70 22 72 32L92 124Z', C.seatDark, C.ink, 1.3) +
    P('M106 122L98 70Q96 56 110 54H160Q172 56 172 70V100Q172 112 160 114L150 122Z', '#e9a15f', C.ink, 1.3) + P('M112 66H158', 'none', '#c97b3c', 2) +
    P('M106 116L84 124', 'none', '#5d6f71', 4) + Ci(82, 124, 4, 'none', C.clay, 2) +
    zoom(318, 78, 46, 84, 124, R(272, 30, 40, 74, C.seatDark) + R(272, 100, 96, 30, C.seat) + P('M312 100H272', 'none', C.ink, 1) +
      P('M366 94L328 99', 'none', '#e9a15f', 9) + P('M331 92H320Q313 92 313 100Q313 108 320 108H331', 'none', '#22383e', 4) + Ci(318, 100, 3.8, '#c4cccc', C.ink, 1.2)) +
    T(318, 140, '固定金具（バー）に接続', {c:C.clay, size:11}) + T(136, 42, 'チャイルドシート', {size:11}) +
    cap('後席の座面と背もたれの間の金具に、チャイルドシートを直接固定');
  D.rollover = () => R(0, 0, 400, 188, C.paper) + R(0, 146, 400, 42, C.ground) + line('M0 146H400', C.roadEdge, 1.4) +
    carFront(128, 138, {r:-9}) + Ci(90.1, 138.4, 13, 'none', C.clay, 2.2, ' stroke-dasharray="3 3"') +
    line('M80 128L52 104', C.clay, 1) + T(46, 82, '外側の前輪に', {c:C.clay, size:11}) + T(46, 97, 'ブレーキ（例）', {c:C.clay, size:11}) +
    arrow('M176 150V138', C.clay, {w:2}) + line('M182 136L214 116', C.clay, 1) + T(216, 112, '内側の車輪が浮きかける', {c:C.clay, size:11, a:'start'}) +
    T(216, 60, 'ブレーキや駆動力で', {c:C.teal, size:11.5, a:'start'}) + T(216, 77, '傾きを抑える', {c:C.teal, size:11.5, a:'start'}) +
    cap('急なカーブなどで横転しそうな傾きを検知して抑える');
  // 車内平面図の図
  D.centerbag = () => cabin({people:{d:1,p:1}, inner:El(-1, 0, 6, 1.8, C.bag, C.bagEdge, 1.2, NS)}) +
    line(`M${cab(-1,0)[0]} ${cab(-1,0)[1]}L268 22`, C.clay, 1) + T(270, 18, '前席の間でふくらむ', {c:C.clay, size:11, a:'start'}) +
    T(14, 18, '真上から見た車内（前は右）', {c:C.ink2, size:10.5, a:'start'}) +
    cap('横からの衝突で、前席の乗員どうしがぶつかるのを防ぐ');
  D.frontBag = () => cabin({people:{d:1,p:1}, inner:El(4.2, -7.4, 2.4, 5, C.bag, C.bagEdge, 1.2, NS) + El(5.6, 7.4, 3.4, 6, C.bag, C.bagEdge, 1.2, NS)}) +
    line(`M${cab(4.6,-9)[0]} ${cab(4.6,-9)[1]}L300 22`, C.clay, 1) + T(302, 18, 'ハンドルから', {c:C.clay, size:11, a:'start'}) +
    line(`M${cab(6,11)[0]} ${cab(6,11)[1]}L300 152`, C.clay, 1) + T(392, 160, 'ダッシュボードから', {c:C.clay, size:11, a:'end'}) +
    T(14, 18, '真上から見た車内（前は右）', {c:C.ink2, size:10.5, a:'start'}) + cap('正面衝突のとき、前席の乗員の頭や胸を守る');
  D.belt = () => cabin({people:{d:1,p:1,r1:1,r3:1}, belts:{d:1,p:1,r1:1}, inner:Ci(-19.5, 8.6, 5.4, 'none', C.clay, 1.6, NS + ' stroke-dasharray="2 1.5"')}) +
    noteBubble(14, 132, ['未装着の席'], 112, 128, {icon:(x, y) => G(x, y, {}, Ci(0, -5, 3, C.clay) + P('M-5 8Q-5 -1 0 -1Q5 -1 5 8Z', C.clay) + P('M-5 0L5 7', 'none', C.white, 1.6)), c:C.clay}) +
    T(14, 18, '真上から見た車内（前は右）', {c:C.ink2, size:10.5, a:'start'}) +
    cap('ベルトを締めていない席があると、ランプと音で知らせる');
  D.child = () => cabin({people:{}, inner:childTop(-19.5, 8.6) + Ci(-8, 0, 1.6, C.teal, 'none', 1, NS) +
      [3.5, 6.5, 9.5].map(r => P(`M${-8-r*.7} ${r*.7}A${r} ${r} 0 0 0 ${-8-r*.7} ${-r*.7}`, 'none', C.teal, .9, NS + ' stroke-dasharray="1.6 1.4"')).join('')}) +
    G(26, 84, {}, R(-10, -4, 20, 16, C.ink2, 3) + P('M-6 -4V-8Q-6 -14 0 -14Q6 -14 6 -8V-4', 'none', C.ink2, 2.6)) + T(26, 116, '施錠後', {c:C.ink2, size:11}) +
    line(`M${cab(-8,0)[0]} ${cab(-8,0)[1]}L150 22`, C.teal, 1) + T(152, 18, '天井のレーダー', {c:C.teal, size:11, a:'start'}) +
    phoneIcon(372, 74, 1.05, {inner:warnIcon(0, -1, .55)}) + bellBadge(381, 61, .9) + T(372, 108, '通知', {size:11}) +
    cap('施錠後に車内の子どもやペットを見つけ、スマホなどに知らせる');
  D.incam = () => cabin({people:{d:1,p:1,r1:1,r3:1}, inner:
      P('M7.6 -7.4L-1 -12.4L-1 -2.4Z', 'rgba(8,121,109,.28)') + R(6.8, -8.6, 2.2, 2.4, C.bezel, .6) +
      P('M11 0L-27 -15L-27 15Z', 'rgba(239,157,46,.16)') + R(9.8, -1.2, 2.4, 2.4, C.bezel, .6)}) +
    line(`M${cab(8,-7.4)[0]} ${cab(8,-7.4)[1]}L310 22`, C.teal, 1) + T(392, 18, '運転者を見るカメラ（DMS）', {c:C.teal, size:11, a:'end'}) +
    line(`M${cab(11,0)[0]} ${cab(11,0)[1]}L330 152`, '#a8620c', 1) + T(392, 160, '車内全体を見るカメラ', {c:'#a8620c', size:11, a:'end'}) +
    T(14, 18, '真上から見た車内（前は右）', {c:C.ink2, size:10.5, a:'start'}) + cap('運転者の視線や眠気、車内の様子をカメラで見る');
  // 横からの衝突：車の左半分を前から見た断面
  function sideRestraint(curtain) {
    let a = R(0, 0, 400, 188, C.paper);
    a += P('M250 26H122Q108 26 104 36L100 44L88 96L84 120Q83 140 92 148H250', '#d5ddd6', C.ink, 1.6) + P('M250 34H124Q114 34 111 42L108 48', 'none', C.ink2, 1);
    a += P('M100 44L88 96', 'none', C.glassHi, 5) + P('M88 96L84 120Q83 140 92 148L104 148L100 98Z', C.own, C.ink, 1.3);
    a += R(196, 46, 40, 20, C.seatDark, 6, C.ink, 1) + R(176, 62, 80, 66, C.seat, 10, C.ink, 1.1) + R(170, 124, 92, 18, C.seat, 7, C.ink, 1.1);
    a += Ci(216, 52, 13, C.skin, C.ink, 1.1) + P('M203 46Q208 36 222 38Q230 40 229 48', 'none', '#6b4b3a', 4);
    a += P('M188 122L186 82Q188 70 202 70H230Q244 70 246 82L244 122Z', C.shirt, C.ink, 1.1) + P('M188 80L178 118M244 80L254 118', 'none', C.skin, 6);
    a += El(198, 134, 12, 8, C.pants) + El(234, 134, 12, 8, C.pants);
    if (curtain) a += P('M112 40Q126 40 132 46L124 104Q118 112 108 108L100 104Z', C.bag, C.bagEdge, 1.4) + P('M118 50Q122 74 114 98', 'none', '#e8975a', 1.4);
    else a += P('M150 84Q164 82 172 92Q178 108 170 120Q160 128 146 122Q136 112 138 98Q140 86 150 84Z', C.bag, C.bagEdge, 1.4) + P('M148 94Q144 106 150 116', 'none', '#e8975a', 1.4);
    a += T(46, 70, '車外', {c:C.ink2, size:12}) + T(300, 60, '車内', {c:C.teal, size:12});
    a += line('M60 94L91 74', C.ink2, 1) + T(56, 98, '窓', {size:11, a:'end'}) + line('M60 130L88 128', C.ink2, 1) + T(56, 134, 'ドア', {size:11, a:'end'});
    a += curtain ? line('M134 50L280 92', C.clay, 1) + T(282, 96, '天井の脇から', {c:C.clay, size:11, a:'start'}) + T(282, 111, '窓に沿って下りる', {c:C.clay, size:11, a:'start'})
                 : line('M168 100L282 100', C.clay, 1) + T(286, 96, '座席の外側から', {c:C.clay, size:11, a:'start'}) + T(286, 111, 'ドアとの間でふくらむ', {c:C.clay, size:11, a:'start'});
    a += T(160, 18, '前から見た断面（運転席側）', {c:C.ink2, size:10.5});
    return a + cap(curtain ? '横からの衝突や横転のとき、窓と頭の間に下りて頭を守る' : '横からの衝突のとき、ドアと胸・腰の間でふくらむ');
  }
  D.sideBag = () => sideRestraint(false);
  D.curtain = () => sideRestraint(true);
  D.knee = mode => {
    const drv = mode === 'd';
    let a = cockpit({driver:drv});
    a += P('M168 98Q186 92 194 104Q200 120 190 134Q176 142 164 130Q156 116 168 98Z', C.bag, C.bagEdge, 1.4) + P('M172 106Q166 116 172 126', 'none', '#e8975a', 1.4);
    a += line('M196 120L282 130', C.clay, 1) + T(286, 126, drv ? 'ハンドルの下から' : mode === 'p' ? 'グローブボックス' : 'ひざの前の内装', {c:C.clay, size:11, a:'start'}) +
      T(286, 141, drv ? '（運転席）' : mode === 'p' ? 'の下から（助手席）' : '（座席は不明）', {c:C.clay, size:11, a:'start'});
    return a + cap('衝突のとき、ひざや脚が内装に当たる衝撃を和らげる');
  };
  D.antisub = () => {
    let a = R(0, 0, 400, 188, C.paper) + R(40, 160, 300, 4, C.seatDark, 2);
    a += P('M50 157V150Q52 140 62 138H168Q178 138 180 130L182 122Q180 112 168 110H86L74 38Q72 28 62 27L52 28Q44 30 46 40L58 112Q54 124 50 128Z', C.seat, C.ink, 1.3) + R(48, 12, 22, 20, C.seatDark, 6, C.ink, 1.1);
    a += P('M130 112Q150 98 176 108Q182 118 176 124Q152 128 130 122Z', C.bag, C.bagEdge, 1.4) + arrow('M156 116V100', C.teal, {w:2.2});
    a += P('M92 108Q84 76 92 62Q100 56 110 60L122 92Q124 104 116 110Z', C.shirt, C.ink, 1.2) + P('M100 104H164Q174 102 176 112L190 150', 'none', C.pants, 13) + P('M190 150L202 152', 'none', C.ink, 6);
    a += Ci(96, 42, 12.5, C.skin, C.ink, 1.2) + P('M85 37Q93 27 106 33', 'none', '#6b4b3a', 5) + P('M104 70L120 96L140 100', 'none', C.skin, 6);
    a += P('M84 106L132 104', 'none', '#22383e', 3) + P('M86 60L128 104', 'none', '#22383e', 3);
    a += arrow('M104 132H150', C.clay, {dash:true, w:2}) + G(162, 132, {}, P('M-6 -6L6 6M6 -6L-6 6', 'none', C.clay, 2.6));
    a += line('M176 112L256 76', C.clay, 1) + T(258, 72, '座面の前側でふくらむ', {c:C.clay, size:11, a:'start'}) + T(258, 136, '腰が前へ滑り出すのを防ぐ', {c:C.ink2, size:11, a:'start'});
    a += T(392, 24, '後席を横から見たところ', {c:C.ink2, size:10.5, a:'end'});
    return a + cap('ベルトの下に体がすべり込む（サブマリン現象）のを防ぐ');
  };
  D.pedestrian = () => ground(140) + carSide(20, 140, {s:1.02, hood:true}) + personSide(214, 140, {s:1.02, f:-1}) +
    P('M164 128Q171 124 169 118', 'none', C.amber, 4) +
    line('M130 98L120 34', C.clay, 1) + T(120, 28, 'ボンネットの後ろを持ち上げる（例）', {c:C.clay, size:11}) +
    line('M166 126L150 156', C.clay, 1) + T(146, 162, '衝撃を吸収するバンパー', {c:C.clay, size:11, a:'end'}) +
    cap('歩行者とぶつかったときの衝撃を、車体側で和らげる');
  D.rcta = () => lot(14, 160) + bays(70, [106, 166, 226, 286], 90) +
    carTop(136, 116, {r:90, kind:'other'}) + carTop(256, 116, {r:90, kind:'other'}) + carTop(196, 102, {r:90}) +
    P('M182 60L96 30V58Z', 'rgba(8,121,109,.14)') + P('M210 60L296 30V58Z', 'rgba(8,121,109,.14)') +
    arrow('M196 58V38', C.ink2, {dash:true, w:2.2}) + carTop(52, 42, {s:.72, kind:'other'}) + carTop(344, 42, {s:.72, r:180, kind:'other'}) +
    arrow('M86 42H110', C.clay) + arrow('M310 42H286', C.clay) +
    alertBubble(304, 96, 0, 220, 96, '左右から車', {side:'l'}) +
    cap('バックで出るとき、左右から近づく車を知らせる');
  function soundScene(spk) {
    let a = ground(140) + carSide(24, 140, {s:.95});
    if (spk) {
      a += R(161, 112, 8, 12, C.bezel, 2) + waves(174, 118, {c:C.teal, n:3}) +
        P('M262 112v-18l12 -3v18', 'none', C.ink, 2) + Ci(259, 112, 3.4, C.ink) + Ci(271, 109, 3.4, C.ink) +
        noteBubble(222, 46, ['「お先にどうぞ」'], 190, 104) + T(165, 160, '車外スピーカー', {c:C.teal, size:11});
    } else {
      a += waves(170, 118, {c:C.amber, n:3}) + personSide(272, 140, {s:.95, f:-1}) + R(52, 86, 58, 22, C.white, 6, C.roadEdge) + T(81, 101, '〜20km/h', {size:11, halo:false}) +
        T(214, 98, '接近音', {c:'#a8620c', size:11.5});
    }
    return a + cap(spk ? '車の外に向けて、接近音や音声・音楽を流す' : '静かな電動車が低速で走るとき、接近音で歩行者に知らせる');
  }
  D.avas = () => soundScene(false);
  D.speaker = () => soundScene(true);
  // 高速道路（3車線）と右側の出口ランプ
  function highway(noa) {
    let a = R(0, 0, 400, 188, '#e7ecdf');
    a += P('M196 108C246 108 262 140 322 150L404 160', 'none', C.road, 32) + R(0, 18, 400, 108, C.road);
    a += line('M0 19H400', C.roadEdge, 1.6) + P('M0 125H210C254 125 272 158 332 166L404 176', 'none', C.roadEdge, 1.6) + P('M270 125H400', 'none', C.roadEdge, 1.6);
    a += P('M0 54H400M0 90H400', 'none', C.white, 3, ' stroke-dasharray="20 13"');
    if (noa) {
      a += carTop(206, 108, {s:.58, kind:'other'}) + carTop(46, 108, {s:.58});
      const rt = 'M74 108C112 108 114 72 150 72H244C278 72 276 108 304 108Q326 110 352 136';
      a += P(rt, 'none', 'rgba(8,121,109,.18)', 13) + arrow(rt, C.teal) +
        T(196, 64, '追い越し', {c:C.teal, size:11}) + T(206, 92, '遅い車', {c:C.ink2, size:10.5}) + T(392, 120, '出口へ', {c:C.teal, size:11, a:'end'});
    } else {
      a += carTop(70, 108, {s:.58}) + arrow('M98 108H200C244 108 262 136 312 146L360 152', C.teal) +
        noteBubble(30, 34, ['出口まで500m'], 70, 96, {icon:(x, y) => navChevron(x, y, 135)}) +
        T(392, 140, '出口ランプ', {c:C.ink2, size:11, a:'end'});
    }
    return a + R(0, 168, 400, 20, C.paper) + cap(noa ? '高速道路でナビの経路に沿い、車線変更や分岐まで支援' : 'ナビ連動の運転支援中に、出口へ降りたり本線へ合流したりする');
  }
  D.ramp = () => highway(false);
  D.hwnoa = () => highway(true);
  D.citynoa = () => cityMap({v:[200], h:[94], trees:false}) + tree(40, 30) + tree(360, 150) +
    [0,1,2,3,4].map(i => R(176+i*11, 66, 6, 10, C.white) + R(176+i*11, 112, 6, 10, C.white)).join('') +
    carTop(120, 102, {s:.6}) + arrow('M146 102H178Q206 102 206 76V20', C.teal) +
    G(244, 58, {}, R(-18, -8, 36, 16, C.bezel, 6) + Ci(-9, 0, 4, '#3a4a46') + Ci(0, 0, 3.6, '#3a4a46') + Ci(9, 0, 4, '#5be08f')) +
    personTop(166, 138, {r:-90}) + T(244, 82, '信号', {c:C.ink2, size:11}) + T(110, 82, '交差点を右左折', {c:C.teal, size:11}) +
    R(0, 166, 400, 22, C.paper) + cap('市街地の一般道でも、信号や交差点を含めて支援');
  D.otherRoad = () => R(0, 0, 400, 188, C.paper) +
    [['高速道路',70,false],['市街地',200,false],['その他・不明',330,true]].map(([t, x, on]) =>
      R(x-56, 50, 112, 74, on?C.claySoft:'#e8ede4', 10, on?C.clay:C.roadEdge, on?1.6:1) + T(x, 96, t, {c:on?C.clay:C.ink2, size:13})).join('') +
    T(330, 144, 'ここに数える', {c:C.clay, size:11}) + cap('運転支援が使える道路の区分が、高速・市街地以外か読み取れないもの');
  D.trace = () => R(0, 0, 400, 188, '#d9ded6') + P('M0 118H232Q262 118 262 88V0', 'none', C.road, 40) + P('M0 98H232Q242 98 242 88V0M0 138H232Q282 138 282 88V0', 'none', C.roadEdge, 1.6) +
    [[40,40],[120,40],[330,40],[330,130],[60,166],[170,166],[330,170]].map(([x, y]) => R(x-36, y-22, 72, 44, '#c5ccc4', 4)).join('') +
    carTop(262, 44, {r:-90, s:.62}) + P('M18 118H232Q262 118 262 88V70', 'none', C.ink2, 2, ' stroke-dasharray="2 5"') +
    arrow('M268 72V88Q268 124 232 124H40', C.teal) + T(140, 108, '来た道を記録', {c:C.ink2, size:11}) + T(140, 150, '同じ道をバックで戻る', {c:C.teal, size:11.5}) +
    T(318, 30, '行き止まり', {c:C.clay, size:11}) + R(0, 166, 400, 22, C.paper) + cap('直前に前進した道筋を記録し、同じ道をたどって自動でバック');
  D.summon = () => lot(14, 160) + bays(84, [40, 100, 160, 220], 76) +
    carTop(70, 122, {r:90, kind:'other'}) + carTop(190, 122, {r:90, kind:'other'}) + carTop(130, 52, {s:.85}) +
    arrow('M130 96V84', C.ink2, {w:2}) + arrow('M172 52H312', C.teal) + T(130, 150, '元の区画', {c:C.ink2, size:10.5}) +
    personTop(352, 52, {r:180, phone:true}) + G(336, 70, {r:130}, waves(0, 0, {c:C.teal, s:.8})) +
    T(352, 96, 'スマホで呼ぶ', {c:C.teal, size:11}) + cap('スマホで呼ぶと、車が無人で利用者のそばまで来る');
  D.startremind = () => road(30, 2) +
    carTop(120, 120) + carTop(300, 120, {kind:'other'}) + arrow('M346 120H384', C.ink2, {w:2.2}) + line('M166 104H254', C.mute, 1, '3 3') +
    T(210, 98, '車間があいた', {c:C.ink2, size:10.5}) + alertBubble(48, 42, 0, 112, 103, '前の車が発進') +
    T(300, 160, '前の車', {c:C.ink2, size:10.5}) + cap('停止中に前の車が動き出したことを、音や表示で知らせる');
  D.night = () => R(12, 14, 376, 146, '#16323a', 10) + P('M26 160L150 64H196L250 160Z', '#2b474d') +
    P('M70 160L156 82L168 82L130 160Z', 'rgba(255,240,180,.18)') + P('M150 160L174 82L186 82L210 160Z', 'rgba(255,240,180,.14)') +
    G(186, 72, {s:.5}, personSide(0, 0, {c:'#56656a'})) + T(186, 44, 'ライトの先', {c:'#c7d7d6', size:10.5, haloC:'#16323a'}) +
    screen(258, 36, 116, 90, P('M262 122L304 76H330L370 122Z', '#1d2f33') + G(316, 104, {s:.62}, personSide(0, 0, {c:'#fff7d6'}).replace(/fill="#e2a37c"/g, 'fill="#fff7d6"').replace(/stroke="#1d3a40"/g, 'stroke="#fff7d6"')) +
      R(300, 70, 32, 40, 'none', 3, C.amber, 1.6), {bg:'#0b1b1f'}) +
    T(316, 146, '赤外線映像（例）', {c:'#d9e7e3', size:11, haloC:'#16323a'}) + R(0, 166, 400, 22, C.paper) +
    cap('赤外線カメラで、暗い先の歩行者や動物を見つけて映す');
  D.mod = () => lot(14, 160) + El(200, 88, 120, 62, 'rgba(8,121,109,.10)', C.teal, 1.3, ' stroke-dasharray="5 4"') + carTop(206, 88) +
    personTop(118, 56, {r:90}) + arrow('M118 70V102', C.clay, {w:2.2}) + T(98, 34, '後ろを横切る人', {c:C.clay, size:11}) +
    alertBubble(262, 26, 0, 222, 74, '周りに注意') + T(316, 148, '停車中・低速時', {c:C.ink2, size:10.5}) +
    cap('停車中や低速時に、車の周りを動く人や物を知らせる');
  D.acc = () => road(26, 2, {w:62}) + carTop(64, 57, {s:.7}) + arrow('M98 57H172', C.teal) +
    R(186, 45, 82, 24, C.white, 6, C.roadEdge) + T(227, 61.5, '設定 100km/h', {size:10.5, halo:false}) + T(388, 62, '定速：速度だけ保つ', {c:C.ink, size:11.5, a:'end'}) +
    carTop(64, 119, {s:.7}) + carTop(196, 119, {s:.7, kind:'other'}) + P('M98 119H158M98 112v14M158 112v14', 'none', C.teal, 2) + T(128, 108, '車間', {c:C.teal, size:10.5}) +
    T(388, 124, 'ACC：車間も自動で保つ', {c:C.teal, size:11.5, a:'end'}) + cap('前の車に合わせて加減速するかどうかで分かれる');
  function camModule(cx, n) {
    const w = 30 + n*14;
    return R(cx-w/2, 66, w, 32, C.bezel, 9) + Array.from({length:n}, (_, i) => { const x = cx + (i-(n-1)/2)*16; return Ci(x, 82, 6.5, '#a9d1cb') + Ci(x, 82, 2.8, C.teal); }).join('');
  }
  D.frontcam = () => R(0, 0, 400, 188, C.paper) + camModule(70, 1) + camModule(200, 2) + camModule(330, 3) +
    T(70, 120, '単眼', {size:12.5}) + T(200, 120, 'ステレオ（2眼）', {size:12.5}) + T(330, 120, '3眼', {size:12.5}) +
    T(70, 138, 'レンズ1つ', {c:C.ink2, size:10.5}) + T(200, 138, '左右の差で距離を測る', {c:C.ink2, size:10.5}) + T(330, 138, '望遠・標準・広角', {c:C.ink2, size:10.5}) +
    T(200, 36, 'フロントガラス上部（ルームミラーの裏など）に付く', {c:C.ink2, size:11}) + cap('前を見る運転支援用カメラのレンズの数');
  D.park = () => R(0, 0, 400, 188, C.paper) + R(0, 26, 400, 124, C.road) + R(344, 26, 56, 124, '#c5ccc4') + line('M344 26V150', C.ink2, 2) +
    carTop(222, 88, {s:1.25}) + [-14,-8,-2,2,8,14].map(y => Ci(277, 88+y*1.05, 2.4, C.clay, C.white, .9) + Ci(168, 88+y*1.05, 2.4, C.clay, C.white, .9)).join('') +
    waves(284, 88, {c:C.clay, n:3, s:1.1}) + waves(160, 88, {c:C.clay, n:3, s:1.1, r:180}) +
    R(300, 40, 36, 8, '#2e9b6a', 2) + R(300, 52, 36, 8, '#e0a22a', 2) + R(300, 64, 36, 8, C.clay, 2) + T(318, 34, '近いほど速い音', {c:C.ink2, size:10.5}) +
    T(372, 92, '壁', {c:C.ink2, size:11}) + cap('バンパーの超音波センサーで、障害物までの距離を音で知らせる');
  D.cam360 = () => R(0, 0, 400, 188, C.paper) +
    R(14, 26, 176, 116, '#eaefe6', 10) + P('M66 84L22 52V116Z', 'rgba(239,157,46,.35)', C.amber, 1) + carTop(116, 84, {s:.8}) + Ci(83, 84, 2.6, C.teal, C.white, 1) +
    T(102, 160, 'バックカメラ：後ろだけ', {size:11.5}) +
    screen(214, 22, 172, 124, R(218, 26, 164, 116, '#9fb0a3', 4) +
      P('M218 26H382L330 66H270Z', 'rgba(8,121,109,.25)') + P('M218 142H382L330 102H270Z', 'rgba(8,121,109,.25)') + carTop(300, 84, {s:.82}), {bg:'#b5c3b6'}) +
    T(300, 160, '360度ビュー：真上から見た映像', {size:11.5}) + cap('後ろだけを映すタイプと、4つのカメラ映像を合成するタイプ');
  D.tpms = () => R(0, 0, 400, 188, C.paper) + carTop(108, 88, {r:-90, s:1.28}) +
    [[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx, sy]) => Ci(108+sx*24, 88+sy*31, 4.2, (sx>0&&sy>0)?C.clay:C.teal, C.white, 1.4)).join('') +
    arrow('M170 88H208', C.teal) +
    screen(222, 22, 164, 132, carTop(304, 88, {r:-90, s:.62}) +
      T(258, 66, '2.5', {size:13, halo:false}) + T(350, 66, '2.5', {size:13, halo:false}) + T(258, 122, '2.5', {size:13, halo:false}) + T(350, 122, '1.8', {c:C.clay, size:14, halo:false})) +
    T(152, 142, '右後ろが低い', {c:C.clay, size:11, a:'start'}) +
    cap('タイヤの空気圧を見張り、下がると知らせる（数値表示の例・bar）');
  // センサーの配置（真上）
  function sensorArray(kind) {
    let a = R(0, 0, 400, 188, C.paper);
    const cx = 200, cy = 88, s = 1.45, own = carTop(cx, cy, {s});
    const at = (x, y) => [cx + x*s, cy + y*s];
    if (kind === 'cams') {
      a += P(`M${at(17,0)} L340 46 L340 130Z`, 'rgba(8,121,109,.14)') + P(`M${at(-30,0)} L64 60 L64 116Z`, 'rgba(8,121,109,.14)') +
        P(`M${at(9,-19)} L150 14 L250 14Z`, 'rgba(8,121,109,.14)') + P(`M${at(9,19)} L150 162 L250 162Z`, 'rgba(8,121,109,.14)');
      a += own + [[17,0],[-30,0],[9,-19],[9,19]].map(([x, y]) => Ci(...at(x, y), 3.4, C.clay, C.white, 1.2)).join('');
      return a + T(372, 92, '前', {c:C.ink2, size:11}) + cap('車外カメラの配置例：前後・左右を撮影');
    }
    if (kind === 'radar') {
      a += P(`M${at(43,0)} L372 54 Q384 88 372 122Z`, 'rgba(8,121,109,.14)', C.teal, .8);
      for (const [x, y, ex1, ey1, ex2, ey2] of [[38,-15,320,10,352,40],[38,15,352,136,320,166],[-40,-15,80,10,48,40],[-40,15,48,136,80,166]])
        a += P(`M${at(x,y)} L${ex1} ${ey1} L${ex2} ${ey2}Z`, 'rgba(8,121,109,.14)', C.teal, .8);
      a += own + [[43,0],[38,-15],[38,15],[-40,-15],[-40,15]].map(([x, y]) => Ci(...at(x, y), 3.4, C.clay, C.white, 1.2)).join('');
      return a + T(392, 92, '前方（遠くまで）', {c:C.teal, size:10.5, a:'end'}) + cap('ミリ波レーダーの配置例：前方と四隅（合計5個）');
    }
    a += waves(at(44,0)[0], cy, {c:C.clay, n:3, s:1.1}) + waves(at(-44,0)[0], cy, {c:C.clay, n:3, s:1.1, r:180}) + own;
    a += [-15,-9,-3,3,9,15].map(y => Ci(...at(42 - Math.abs(y)*.2, y), 2.6, C.clay, C.white, 1) + Ci(...at(-42 + Math.abs(y)*.2, y), 2.6, C.clay, C.white, 1)).join('');
    return a + cap('超音波センサーの配置例：前後のバンパーに6個ずつ');
  }
  D.cams = () => sensorArray('cams');
  D.uss = () => sensorArray('uss');
  D.radar = () => sensorArray('radar');
  D.level = () => {
    const L = [['L1','加減速か','操舵の一方',0],['L2','加減速と','操舵の両方',0],['L2+','ナビ連動で','車線変更も',1],['L3','条件内で','車が運転',2],['L4','区域内で','人の介入なし',2]];
    let a = R(0, 0, 400, 188, C.paper);
    L.forEach(([lv, t1, t2, k], i) => {
      const x = 10 + i*77, fill = k===2 ? '#f4e6ce' : '#dbece0', c = k===2 ? '#835322' : C.teal;
      a += R(x, 22, 71, 100, fill, 9, k===1 ? C.teal : 'none', 1.2, k===1 ? ' stroke-dasharray="4 3"' : '') + T(x+35.5, 54, lv, {c, size:20, halo:false}) +
        T(x+35.5, 82, t1, {size:11, halo:false}) + T(x+35.5, 99, t2, {size:11, halo:false});
    });
    a += R(10, 130, 225, 18, '#dbece0', 4) + T(122, 143.5, '運転者が常に監視（責任は運転者）', {c:C.teal, size:10.5, halo:false});
    a += R(241, 130, 148, 18, '#f4e6ce', 4) + T(315, 143.5, '条件内は車が運転', {c:'#835322', size:10.5, halo:false});
    return a + cap('L2+はL2の高機能版を指す業界の呼び方（正式な等級ではない）');
  };
  D.brand = () => R(0, 0, 400, 188, C.paper) +
    R(14, 40, 86, 96, '#e8eee6', 10) + R(28, 52, 24, 16, C.bezel, 4) + Ci(40, 60, 4, '#4c8d92') + G(76, 60, {}, waves(-6, 0, {c:C.clay, n:2, s:.8})) +
    R(30, 88, 22, 10, C.bezel, 3) + P('M33 93h16', 'none', '#7fe0d0', 2) + T(57, 124, 'カメラ・レーダー等', {size:10, c:C.ink2, halo:false}) +
    arrow('M104 88H130', C.teal) + R(136, 30, 128, 116, C.bezel, 12) + T(200, 58, '運転支援ソフト', {c:'#d8efe6', size:12.5, halo:false}) +
    R(146, 70, 108, 28, '#e9f2e5', 6) + T(200, 89, '自動車メーカー自社', {size:11, halo:false}) + R(146, 104, 108, 30, '#fde8c6', 6) + T(200, 123, '専門会社から採用', {size:11, halo:false}) +
    arrow('M270 88H296', C.teal) + wheelFront(336, 78, 22) + T(336, 124, 'ハンドル・', {size:10.5, c:C.ink2}) + T(336, 138, 'ブレーキを操作', {size:10.5, c:C.ink2}) +
    T(200, 18, '「頭脳」にあたるソフトを、どこが作ったか', {c:C.ink2, size:11}) + cap('例：Huawei・Momenta などの専門会社、各メーカーの自社開発');

  // ---------- 説明（キー＝原語） ----------
  const L3 = { '前のみ': '前席だけ。', '後のみ': '後席だけ。', '前後': '前席と後席の両方。' };
  const NOA_NOTE = '運転の責任はドライバー。前を見て、いつでも操作できる状態が必要。';
  const E = {
    '主动刹车/主动安全系统': { d: D.aeb, t: '前の車や歩行者にぶつかりそうになると、まず警告し、それでも間に合わないときは車が自動でブレーキをかけて、衝突を防いだり被害を小さくしたりする。', n: '「前方衝突警告」は知らせるだけ。この機能はブレーキまでかける。' },
    '前方碰撞预警': { d: D.fcw, t: '前の車や歩行者に急に近づき、ぶつかる危険があると、音や表示で知らせる。', n: '知らせるだけ。自動でブレーキをかけるのは「自動緊急ブレーキ」。' },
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
      cats: { '運転席のみ': '運転席だけ。', '前席': '運転席と助手席。', '後席まで': '後ろの席も見張る。全席のほか、3列シート車で2列目までの車種を含む。' } },
    '摄像头数量': { d: D.cams, t: '運転支援に使う車外カメラの数。前方カメラのほか、周りを見るカメラや横・後ろ向きのカメラがある。数が多いほど周りを広く見られ、高度な運転支援に向く（性能は数だけでは決まらない）。' },
    '超声波雷达数量': { d: D.uss, t: 'バンパーなどに付いた超音波センサーの数。近くの障害物までの距離を測り、駐車支援や低速での接近警告に使う。前後に6個ずつの12個が多い。' },
    '毫米波雷达数量': { d: D.radar, t: '電波で周りの車との距離や速さを測るレーダーの数。雨や霧に強く、ACCや死角警告などに使う。前方の1個に、後ろの両隅（さらに前の両隅）を加えた3個や5個の構成が多い。' },
    '车内摄像头数量': { d: D.incam, t: '車内を見るカメラの数。ドライバーの視線や眠気を見張るカメラ（DMS）、乗っている人の様子を見るカメラ、ビデオ通話用などがある。' },
    '辅助驾驶系统': { d: D.brand, t: '運転支援の「頭脳」にあたるソフトを、どこが開発しているかによる分類。自動車メーカーが自社で作る場合と、Huawei や Momenta などの専門会社から採用する場合がある。' },
    '激光雷达品牌': { d: () => D.lidar('brand'), t: '搭載しているLiDAR（レーザーで周りを立体的に測るセンサー）のメーカー。中国車では禾賽（HESAI）、華為（Huawei）、速騰（RoboSense）などが多い。' },
  };

  function get(f) { return (f && (E[f.zh] || E[f.item])) || null; }
  function svg(f) {
    const entry = get(f);
    if (!entry) return '';
    return `<svg viewBox="0 0 400 188" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc((f.item || f.zh) + 'の図解')}">${defs}${R(0,0,400,188,C.paper)}${entry.d()}</svg>`;
  }
  window.EQUIP_EXPLAIN = { get, svg, keys: () => Object.keys(E) };
  try { document.dispatchEvent(new Event('equip-explain-ready')); } catch (e) { /* 古いブラウザなど */ }
})();
