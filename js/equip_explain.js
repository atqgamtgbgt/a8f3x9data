// Illustrations for the equipment analyzer. All scenes use the same 400 × 188 artboard.
(function () {
  'use strict';
  const ink='#193b42', teal='#08796f', mint='#94d3bf', clay='#b44727', orange='#f59a5a';
  const paper='#fbfaf4', line='#aebfb9', glass='#a9d1cb';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const path=(d,fill='none',stroke='none',w=1,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const rect=(x,y,w,h,fill,r=0,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const circle=(x,y,r,fill,stroke='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const oval=(x,y,rx,ry,fill,stroke='none')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}"/>`;
  const group=(x,y,s,art,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${art}</g>`;
  const label=(x,y,s,color=ink,size=13,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="650" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`;
  const dots=' stroke-dasharray="5 5"';
  function arrow(d,color=teal,dashed=false) {
    return path(d,'none',color,3,(dashed?dots:'')+` marker-end="url(#${color===clay?'exRisk':'exMove'})"`);
  }
  function finish(id, stops) {
    return `<linearGradient id="${id}" x2="0%" y2="100%">${stops.map(([offset,color])=>`<stop offset="${offset}%" stop-color="${color}"/>`).join('')}</linearGradient>`;
  }
  const carFinishes=finish('exJade',[[0,'#c3e4d9'],[44,'#83bfaf'],[56,'#56a394'],[100,'#377b74']])+
    finish('exSilver',[[0,'#e1e7e6'],[44,'#c0cccd'],[56,'#9fadaf'],[100,'#798a8d']])+
    finish('exGlass',[[0,'#bdced0'],[50,'#819fa5'],[100,'#526e76']]);
  const defs='<defs>'+carFinishes+[[teal,'exMove'],[clay,'exRisk']].map(([c,id])=>`<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" orient="auto" markerWidth="4" markerHeight="4">${path('M1 1L9 5L1 9Z',c)}</marker>`).join('')+'</defs>';
  function signal(x,y,s=1) {
    return group(x,y,s,path('M0 -12L13 10H-13Z',clay,paper,1.6)+path('M0 -4v6','none','white',2.4)+circle(0,6,1.4,'white'));
  }
  function waves(x,y,s=1,a=0) {
    return group(x,y,s,path('M3 -6Q9 0 3 6M8 -13Q20 0 8 13M14 -20Q31 0 14 20','none',clay,2.5),a);
  }
  // Orthographic side view. The lower body contour includes both wheel openings.
  const sideWindows='M32 -33C41 -40 50 -46 62 -47C76 -49 86 -45 101 -33C81 -32 56 -31 32 -32Z';
  function roadWheel(x) {
    const spokes=Array.from({length:5},(_,i)=>group(0,0,1,
      path('M-.9 -1.2L-1.5 -6.1L.6 -6.4L1.4 -1.6Z','#c8d2d2'),i*72)).join('');
    return group(x,-10.5,1,circle(0,0,10.5,'#253539')+circle(0,0,7.2,'#66797d')+
      circle(0,0,5.9,'#455a60')+spokes+circle(0,0,1.7,'#d2dbd8'));
  }
  function sedan(x,y,s=1,own=true) {
    const paint=own?'url(#exJade)':'url(#exSilver)', trim=own?'#497e79':'#768689';
    return group(x,y,s,oval(73,.6,70,2.8,'#d3d9d2')+
      path('M15 -9Q15 -25 29 -25Q43 -25 43 -8H102Q102 -25 116 -25Q131 -25 130 -9Z','#39494a')+
      roadWheel(29)+roadWheel(116)+
      path('M3 -15C2 -19 3 -23 5 -26L6 -31Q6 -33 9 -33L21 -34C29 -35 35 -41 46 -46C55 -50 65 -51 74 -50C85 -50 94 -45 107 -35C117 -33 130 -32 137 -29Q143 -26 144 -20L145 -16Q145 -10 140 -9L129 -8C129 -17 125 -23 117 -23C109 -24 103 -18 103 -10L103 -8H42C42 -17 37 -23 29 -23C21 -23 16 -17 16 -9L8 -10Q3 -11 3 -15Z',paint,ink,1.15)+
      path(sideWindows,'url(#exGlass)','#344e54',1.15)+
      path('M66 -47L63 -32','none','#334d53',2.1)+path('M44 -41L42 -33','none','#465e62',1)+
      path('M35 -30Q32 -27 34 -24Q40 -20 42 -14M63 -30Q61 -23 62 -14M101 -31Q100 -24 98 -18Q97 -14 94 -13H44','none',trim,.72)+
      path('M44 -28h4M69 -28h4','none','#36585a',1.2)+
      path('M13 -28Q55 -31 92 -30Q116 -30 131 -27','none','#e1eee5',.8)+
      path('M7 -30l9 .3q-3 3 -10 3Z','#aa564a')+
      path('M128 -28q8 0 12 4l-10 -1Z','#fff2cf','#637777',.55)+
      path('M136 -15l7 -1M47 -10h48','none',trim,1.4)+
      path('M96 -32q-2 -4 1 -5q4 -1 6 2q0 3 -7 3Z',paint,ink,.8));
  }
  function overhead(x,y,s=1,a=0,own=true) {
    const paint=own?'url(#exJade)':'url(#exSilver)', roof=own?'#a3d0bd':'#cdd7d5';
    return group(x,y,s,
      path('M-35 0C-35 -9 -33 -13 -26 -14.5C-13 -16.3 9 -16.3 22 -15C31 -14 36 -11 36 0C36 11 31 14 22 15C9 16.3 -13 16.3 -26 14.5C-33 13 -35 9 -35 0Z',paint,ink,1.1)+
      path('M-26 0Q-26 -7 -23 -10C-14 -14 0 -14 11 -12Q18 -11 20 -8Q22 0 20 8Q18 11 11 12C0 14 -14 14 -23 10Q-26 7 -26 0Z','url(#exGlass)','#455b61',.85)+
      path('M-17 -9Q-7 -12 6 -10Q10 -8 10 0Q10 8 6 10Q-7 12 -17 9Q-20 0 -17 -9Z',roof,ink,.6)+
      path('M10 -10Q16 -9 19 -7Q21 0 19 7Q15 9 10 10Q13 0 10 -10Z','#92afb4')+
      path('M-23 -8L-19 -9Q-21 0 -19 9L-23 8Q-25 0 -23 -8Z','#77949a')+
      path('M-4 -13l1 2M-4 13l1 -2','none','#41575b',1.4)+
      path('M21 -10Q28 -10 31 -7M21 10Q28 10 31 7','none',roof,.9)+
      path('M27 -13Q32 -12 34 -7M27 13Q32 12 34 7','none','#fff0cc',1.6)+
      path('M-32 -10l-1 5M-32 10l-1 -5','none','#9e5b50',1.3)+
      path('M9 -14q0 -4 4 -4q2 1 -1 4ZM9 14q0 4 4 4q2 -1 -1 -4Z',roof,ink,.7),a);
  }
  function human(x,y,s=1) {
    return group(x,y,s,circle(0,-40,6,'#ce946e',ink,1)+path('M-2 -32L4 -30L6 -16H-5Z','#df9764',ink,1.4)+
      path('M-2 -16L-5 -7L-10 0M3 -16L7 -9L10 0M3 -29L8 -21L13 -19M-2 -29L-8 -20','none',ink,3.4));
  }
  function bicycle(x,y) {
    return group(x,y,1,rect(-25,-2,18,4,ink,2)+rect(10,-2,18,4,ink,2)+
      path('M-16 0H17M13 -9V9','none',teal,2.4)+
      path('M-2 -6L5 -10L13 -8M-2 6L5 10L13 8','none',ink,2.5)+
      oval(-4,0,10,7,'#d19364',ink)+oval(3,0,5,5,'#efe4b8',ink));
  }
  function street() {
    return path('M0 120H400V150H0Z','#e1e5dc')+path('M0 120H400','none',line,1.5)+path('M0 144H400','none','white',2,' stroke-dasharray="30 22"');
  }
  function lanes() {
    return rect(0,38,400,119,'#e1e6dd')+path('M0 41H400M0 154H400','none',line,1.5)+path('M0 97H400','none','white',3,' stroke-dasharray="18 11"');
  }
  function dial(x,y,inside) {
    return rect(x-43,y-28,86,56,ink,12)+rect(x-37,y-22,74,44,'#edf3df',8)+group(x,y,1,inside);
  }
  const camera=(x,y,s=1)=>group(x,y,s,
    path('M-14 -12L-17 -18H14L11 -11','none','#667e78',3)+
    rect(-19,-12,38,25,ink,8)+circle(2,0,9,'#677e7d')+circle(2,0,6.5,'#17363d')+
    circle(2,0,3.6,'#4c8d92')+circle(0,-2,1.5,'white'));
  const phone=(x,y)=>group(x,y,1,rect(-13,-23,26,46,ink,5)+rect(-10,-18,20,32,'#d2eada',3)+circle(0,18,1.5,'white')+path('M-5 -1l4 4l7 -9','none',teal,2));
  const pin=(x,y)=>group(x,y,1,path('M0 0Q-12 -12 -10 -19A10 10 0 1 1 10 -19Q12 -12 0 0Z',clay)+circle(0,-18,3.6,paper));
  const tree=(x,y)=>group(x,y,1,path('M0 0v-20','none','#65827a',2)+oval(0,-23,9,15,'#c0d6bb'));
  const map=()=>rect(0,0,400,188,'#e7ecdd')+path('M-10 44H410M-10 130H410M68 -10V198M188 -10V198M315 -10V198','none',paper,17)+tree(33,97)+tree(345,97)+tree(240,167);
  const D={};
  D.front=mode=>street()+sedan(24,119,1)+sedan(254,119,.82,false)+
    path('M177 99H250M177 94v10M250 94v10','none',clay,2)+label(214,84,'車間が縮む',clay)+
    (mode==='aeb'?path('M30 89l9 1','none','#d33e27',4)+path('M24 87l-4 -3M24 91h-5M24 95l-4 3','none',clay,1.7)+label(91,172,'自車が自動で減速',teal):signal(93,32,.9)+label(91,172,'運転者に警告',clay))+label(311,172,'先行車');
  function lane(mode) {
    const turn=mode==='lanechange', center=mode==='center';
    return lanes()+overhead(90,center?124:turn?126:108,1.1,center||turn?0:-9)+
      (center?arrow('M143 124H335'):turn?arrow('M140 125C210 125 207 66 276 66H342'):
        mode==='ldw'?arrow('M143 99L285 71',clay,true)+signal(310,63):
        arrow('M143 99C198 87 215 124 275 124H335'))+
      label(200,23,center?'車線の中央を走行':turn?'隣の車線へ移動':'車線の境界に接近')+
      label(200,178,center?'中央を保つように操舵を続ける':turn?'周囲を確認して車線変更を支援':mode==='ldw'?'逸脱の可能性を運転者に知らせる':'車線の内側へ操舵を補助',mode==='ldw'?clay:teal);
  }
  for(const key of ['ldw','lka','center','lanechange']) D[key]=()=>lane(key);
  D.bsd=()=>lanes()+path('M251 101Q221 79 203 44H91V85Q176 87 251 101Z','#f8d7af',clay,1)+overhead(242,121,1.12)+overhead(147,68,.95,0,false)+signal(240,89,.7)+label(153,24,'斜め後ろの死角',clay)+label(248,179,'ミラーに警告');
  D.rear=()=>lanes()+overhead(256,119,1.12)+overhead(88,119,1,0,false)+arrow('M130 119H193',clay)+[[221,110],[221,128],[289,110],[289,128]].map(([x,y])=>circle(x,y,3.1,orange,clay)).join('')+label(88,24,'後続車が急接近',clay)+label(255,179,'ハザードで後続車に警告');
  D.dow=()=>lanes()+overhead(230,124,1.1)+path('M237 106L217 79L213 82L229 106Z','#79b7a3',ink,1.2)+bicycle(108,68)+label(106,27,'後方から来る自転車')+arrow('M145 68H201',clay,true)+signal(246,65)+label(193,178,'ドアを開ける側に自転車が接近');
  function screen(x,y,art) {
    return group(x,y,1,rect(-48,-33,96,66,ink,9)+rect(-42,-27,84,54,'#e6efdd',5)+art+path('M-11 39H11M0 33v6','none',ink,2));
  }
  function cabinCam(x,y) { return camera(x,y,.64)+path(`M${x-12} ${y+8}l-89 14l5 13Z`,'#d3e8d6'); }
  function seat(x,y,s=1) {
    return group(x,y,s,rect(-34,-72,17,19,'#617b76',6)+
      path('M-32 -50Q-31 -57 -22 -52L-7 -10H29Q37 -9 37 0V6H-20Z','#93aaa0',ink,1.6)+
      path('M-18 9H30M-11 6v6M23 6v6','none',ink,2.5));
  }
  function rider(x,y,s=1,driving=false) {
    return group(x,y,s,seat(0,0)+circle(-10,-59,10,'#daa179',ink,1.4)+
      path('M-12 -47Q-4 -49 0 -41L11 -16L3 -9L-6 -15L-15 -41Z','#418f84',ink,1.6)+
      path('M5 -12L34 -13L45 17L54 18','none',ink,8)+path(driving?'M-4 -40L12 -28L31 -38':'M-4 -40L9 -23L23 -17','none','#c58b65',5));
  }
  // Driver's-eye view: a padded rim, separate switch spokes and the horn pad.
  function steering(x,y,s=1) {
    return group(x,y,s,
      path('M0 -23C14 -23 24 -13 24 0C24 12 17 21 8 23Q0 25 -8 23C-18 20 -24 11 -24 0C-24 -13 -14 -23 0 -23Z','none',ink,5.4)+
      path('M-18 -14Q-11 -22 0 -22Q10 -22 16 -16','none','#748a89',1.3)+
      path('M-22 -5L-8 -2H8L22 -5L21 1L10 5L4 19H-4L-10 5L-21 1Z','#455d60',ink,1)+
      path('M-4 7L0 16L4 7Z','#aebbb8')+
      path('M-11 -3Q-9 -8 0 -8Q9 -8 11 -3L8 5Q4 9 0 9Q-4 9 -8 5Z','#31494d',ink,1)+
      path('M-18 -1h4M14 -1h4','none','#d8e1d9',1.3));
  }
  function overheadSteering(x,y) {
    return group(x,y,1,path('M0 0L15 1','none','#697f79',4)+
      oval(0,0,4.6,12,'none',ink)+path('M0 -10L2 -3V4L0 10M2 0h-5','none',ink,1.7)+
      oval(1,0,2.5,4.4,'#425b59'));
  }
  function sideSteering(x,y) {
    return group(x,y,1,path('M1 0L25 13','none','#526b66',6)+
      group(0,0,1,oval(0,0,3,17,'none',ink)+path('M0 -15v30','none',ink,2)+
        path('M0 -4l4 2v5l-4 2Z','#425b59',ink),22));
  }
  D.fatigue=()=>rider(111,128,1.16)+cabinCam(208,46)+signal(285,83)+label(125,168,'眠気の兆候を検知')+label(287,130,'休憩を促す',clay);
  D.ecall=()=>sedan(24,123,1)+path('M90 75L74 35','none',line,1.3)+
    rect(44,13,59,25,ink,7)+label(74,31,'SOS',paper,15)+arrow('M177 85Q208 57 247 83')+
    rect(263,63,83,62,'#e5ede3',9,line)+oval(305,83,9,10,'#d8a079',ink)+
    path('M288 114Q288 97 305 97Q322 97 322 114Z',teal)+
    path('M292 84V80Q294 66 306 67Q320 68 319 84V90Q319 96 308 96','none',ink,2.3)+
    rect(290,80,5,9,ink,2)+rect(316,80,5,9,ink,2)+label(101,157,'車内のSOSボタン')+label(306,157,'救援センター');
  D.dashcam=()=>sedan(13,126,1.12)+path('M120 87L138 65','none',line,1.4)+camera(144,57,.59)+arrow('M190 87H235')+
    screen(302,93,path('M-37 22L-10 -9H12L37 22Z','#a0b0a5')+path('M0 19v-8M0 5v-5','none',paper,2)+circle(-29,-16,3,clay)+label(-7,-13,'REC',clay,10))+
    label(99,163,'内蔵カメラ')+label(302,163,'走行映像を記録');
  D.sentry=()=>oval(130,101,102,49,'#deebdf',teal)+sedan(65,119,.88)+human(55,112,.7)+
    arrow('M239 94H279')+phone(317,94)+label(131,168,'駐車中の接近を検知')+label(319,168,'録画・通知');
  const bays=()=>rect(12,17,376,140,'#e0e6dd',10)+path('M35 80v64h83V80M135 80v64h83V80M235 80v64h83V80','none',paper,3);
  D.apa=()=>bays()+overhead(76,51,.82)+overhead(77,112,.72,90,false)+overhead(279,112,.72,90,false)+
    arrow('M114 51H145Q177 51 177 81V112')+label(200,179,'空き区画を見つけ、駐車操作を支援');
  D.rpa=()=>bays()+overhead(178,89,.88,90)+arrow('M177 128v13')+human(311,65,.8)+phone(338,44)+
    label(200,179,'車外からスマホやキーで入出庫');
  D.memory=()=>map()+path('M66 132H188V45H313','none',teal,4,dots)+overhead(92,132,.68)+pin(313,44)+label(297,84,'いつもの区画')+label(170,173,'覚えた経路をたどる',teal);
  function speedSign(x,y) { return circle(x,y,17,paper,clay,3.8)+label(x,y+5,'50',ink,15); }
  function light(x,y,green=false) {
    return group(x,y,1,rect(-20,-9,40,18,ink,8)+circle(-11,0,4.5,green?'#756961':'#ff8767')+circle(0,0,4,'#829181')+circle(11,0,4.5,green?'#78db9a':'#658277'));
  }
  function recognize(isLight) {
    return street()+sedan(14,119,.9)+path('M183 121V65','none',ink,3)+(isLight?light(183,57):speedSign(183,53))+
      arrow('M209 77Q225 56 245 66')+screen(305,83,isLight?light(0,0):speedSign(0,0))+
      label(108,168,isLight?'交差点の信号を認識':'道路の標識を認識')+label(306,168,'車内に表示');
  }
  D.tsr=()=>recognize(false);
  D.tlr=()=>recognize(true);
  D.nav=()=>map()+arrow('M68 131H166Q188 131 188 109V63Q188 45 207 45H287')+
    circle(68,131,8,paper,teal,3)+pin(309,45)+label(72,168,'現在地')+label(310,81,'目的地');
  D.jam=()=>map()+path('M68 131H188','none',teal,7)+path('M188 131V45','none','#d49a32',7)+path('M188 45H313','none',clay,7)+label(112,161,'順調',teal)+label(223,96,'混雑','#815510')+label(249,30,'渋滞',clay);
  D.transparent=()=>rect(18,22,364,130,'#dde3d7',10)+path('M30 119L156 59L207 87L276 46','none','#a3aea0',7)+
    path('M159 62L186 72L197 67L209 86L174 95L151 86Z','#c4ad8c',ink,1.4)+
    `<g opacity=".30">${overhead(199,86,2.3)}</g>`+label(82,47,'合成映像の例')+label(200,177,'過去の路面映像を合成し、車体の下を表示');
  D.handsoff=()=>path('M22 119Q32 81 52 66Q72 47 105 47Q142 47 162 69L179 97','none','#c0cec6',4)+
    rect(81,56,48,19,'#536c67',8)+path('M88 68q5 -10 11 0M111 68q5 -10 11 0','none','#d6e5d6',1.5)+
    steering(105,100,1.66)+arrow('M181 93H222')+dial(295,93,signal(0,0))+
    label(105,172,'手を離した状態')+label(295,172,'握り直すよう警告',clay);
  function tire(x,y,r=28,angle=0) {
    const spokes=Array.from({length:5},(_,i)=>group(0,0,1,
      path('M-2 -4L-4 -16L1 -19L3 -5Z','#819491'),i*72)).join('');
    return group(x,y,r/28,circle(0,0,28,ink)+circle(0,0,20,'#cdd6d1')+
      group(0,0,1,spokes+circle(0,0,5,'#617775')+
        path('M-3 -24h6','none','#cbd4ca',2),angle));
  }
  D.esc=()=>lanes()+overhead(98,123,1.05,-12)+arrow('M145 115Q204 101 255 56',clay,true)+arrow('M148 124Q222 120 313 125')+
    label(282,32,'横滑りの方向',clay)+label(202,178,'各輪の制動で車の向きを整える',teal);
  D.abs=()=>tire(77,91,35)+tire(202,91,35,55)+tire(327,91,35,113)+
    arrow('M119 90H147')+arrow('M244 90H272')+
    label(77,152,'強く制動')+label(202,152,'制動を緩める',teal)+label(327,152,'再び制動')+
    path('M321 47Q201 12 84 47','none',teal,2,dots)+label(202,18,'繰り返す',teal);
  D.ebd=()=>overhead(188,96,2.25)+
    [60,132].map(y=>rect(126,y-5,19,10,ink,3)+rect(226,y-5,24,10,ink,3)+
      path(`M131 ${y}h8M231 ${y}h14`,'none',orange,2.8)).join('')+
    label(115,30,'後輪')+label(256,23,'前輪')+label(200,181,'荷重に応じ、前後などの制動力を配分');
  D.ba=()=>path('M61 120h282','none',line,2)+rect(95,80,58,40,'#829b92',4)+rect(244,80,58,40,'#829b92',4)+
    rect(244,39,58,41,teal,4)+arrow('M167 94H224')+label(273,63,'補助','#fff',13)+
    label(123,152,'急いで踏む')+label(272,152,'制動力を上乗せ',teal);
  D.tcs=()=>tire(91,97,31)+path('M40 135q16 -9 33 0t33 0t33 0','none','#5894a1',3)+
    arrow('M142 90H201')+sedan(218,124,.96)+label(92,168,'駆動輪が空転',clay)+label(290,168,'駆動力を調整',teal);
  D.rollover=()=>group(109,114,1,
    rect(-34,-9,11,19,ink,4)+rect(23,-9,11,19,ink,4)+
    path('M-38 -14Q-39 -24 -34 -31C-29 -39 -28 -48 -22 -52Q-15 -57 0 -57Q15 -57 22 -52C28 -48 29 -39 34 -31Q39 -24 38 -14L37 -5Q36 0 29 0Q0 2 -29 0Q-36 0 -37 -5Z','url(#exJade)',ink,1.5)+
    path('M-29 -32Q-26 -44 -21 -49Q-13 -54 0 -54Q13 -54 21 -49Q26 -44 29 -32Q0 -35 -29 -32Z','url(#exGlass)',ink,1)+
    path('M-34 -24Q-26 -23 -17 -18Q-26 -18 -33 -20ZM34 -24Q26 -23 17 -18Q26 -18 33 -20Z','#fff0c9')+
    path('M-21 -10Q0 -6 21 -10Q18 -4 11 -4H-11Q-18 -4 -21 -10Z','#405d60'),-13)+
    path('M42 131H174','none',line,2)+arrow('M178 93H221')+dial(292,93,label(0,6,'制動',teal,19))+
    label(102,167,'横転の兆候')+label(290,167,'車体の傾きを抑制');
  D.isofix=()=>seat(112,125,1.35)+path('M94 104h17v10H94Z','none',clay,3)+
    path('M113 109L215 75','none',clay,1.5)+circle(265,79,48,'#f7e6cc',clay,1.4)+
    path('M244 93V66q0 -8 8 -8h17q8 0 8 8v28','none',ink,5)+path('M291 97l-17 -15h-17v8h12l13 14',teal,ink,1.5)+
    label(115,168,'後席の座面と背もたれの間')+label(278,160,'固定金具に接続',clay);
  // Passenger compartment viewed from above. Front of the vehicle points right.
  function interior() {
    const chair=(x,y)=>group(x,y,1,
      path('M-14 -16Q-7 -18 0 -15L12 -16Q18 -16 18 -9V10Q18 16 12 16L0 15Q-7 18 -14 16Q-19 12 -18 0Q-19 -12 -14 -16Z','#b0c9b9',ink,1.2)+
      path('M-11 -12Q-3 -9 11 -11M-11 12Q-3 9 11 11M-8 -8V8','none','#819d90',1.1)+
      rect(-21,-8,9,16,'#78998a',4,ink));
    return path('M59 46Q64 31 93 30H269Q306 30 327 48Q346 71 344 94Q343 132 315 144Q295 154 267 154H91Q56 152 52 128Q43 96 59 46Z','#a8d3bb',ink,2)+
      path('M74 54Q78 42 99 42H261Q288 44 302 54L310 128Q294 143 260 142H99Q75 142 70 131Z','#edf0df',ink,1.2)+
      path('M267 45Q280 77 277 138L288 136Q292 83 278 47Z','#859b94',ink,1)+
      path('M282 48Q323 62 322 94Q320 126 294 137L286 127Q300 91 275 55Z',glass,ink)+
      chair(222,67)+chair(222,117)+rect(107,48,46,88,'#aec5b5',9,ink)+rect(101,53,14,78,'#88a998',5,ink)+
      path('M115 78h35M115 106h35','none','#7f9c90',1.3)+overheadSteering(256,66);
  }
  const cushion=(x,y,rx,ry)=>oval(x,y,rx,ry,'#ffbd79',clay)+path(`M${x-rx*.48} ${y+ry*.23}q${-rx*.16} ${-ry*.7} ${rx*.56} ${-ry*.84}`,'none','#fff2ca',2);
  D.centerbag=()=>interior()+[67,117].map(y=>group(216,y,1,
    rect(-6,-12,13,24,'#4f8079',6,ink)+oval(-3,0,7,6,'#d5a582',ink))).join('')+cushion(222,92,20,9)+label(200,178,'前席の間でふくらみ、乗員同士の接触を緩和');
  // Transverse cutaway: the continuous glass/door line separates the outside
  // (left) from the seat and the deployment volume inside the vehicle (right).
  function sideRestraint(curtain) {
    const section =
      path('M96 35Q127 16 172 16H293V22H172Q133 22 107 39Z','#98b7aa',ink,1.2)+
      path('M102 38L83 107L88 109L107 38Z','#b8dce2','#527e89',1.2)+
      path('M82 107L96 108L111 120L118 147H77Z','#a2b7ad',ink,1.4)+
      rect(146,89,56,48,'#9db8a9',12,ink)+rect(143,132,64,15,'#829e91',6,ink)+
      rect(163,45,24,29,'#91a99c',6,ink)+
      path('M167 74Q155 76 152 88L148 113L155 118L162 99L160 131H188L186 99L193 118L200 113L193 86Q190 77 182 75Z','#518e83',ink,1.3)+
      oval(175,60,13,16,'#daa683',ink);
    const bag=curtain?
      path('M113 33L126 29Q133 36 129 47Q125 60 123 80Q122 94 115 98Q108 99 106 88Q105 75 109 56Q113 43 113 33Z','#ffc387',clay,1.6)+
      path('M118 39Q123 43 119 57T114 86','none','#dd8c54',1.4):
      path('M151 92Q145 81 137 85Q125 91 125 106Q124 122 132 130Q139 137 149 130Q156 124 152 113Z','#ffc387',clay,1.6)+
      path('M137 92Q129 104 133 117','none','#dd8c54',1.4);
    return section+bag+label(40,57,'車外','#647b7b')+label(248,66,'車内',teal)+
      path('M44 88H75L93 71','none','#527e89',1.3)+label(43,82,'窓ガラス')+
      (curtain?path('M125 50L144 32H205','none',clay,1.2)+label(215,35,'天井脇から展開',clay,12,'start'):
        path('M141 125L209 139H224','none',clay,1.2)+label(230,143,'座席の外側から展開',clay,12,'start'))+
      label(200,174,curtain?'車内の断面：袋が窓と頭の間に下りる':'車内の断面：袋がドアと胸・腰の間でふくらむ');
  }
  D.sideBag=()=>sideRestraint(false);
  D.frontBag=()=>interior()+cushion(247,66,11,14)+path('M274 104Q262 100 253 102Q239 105 239 118Q239 131 253 133Q266 134 275 126Z','#ffbd79',clay,1.2)+label(200,178,'ハンドルとダッシュボードから前席の乗員を保護');
  D.curtain=()=>sideRestraint(true);
  function legProtection(mode) {
    return rider(139,130,1.2,mode==='d')+path('M199 65Q212 60 247 62L274 67L282 117H222Q214 112 213 102L202 91Z','#ccd8cb',ink,1.6)+
      (mode==='d'?sideSteering(180,79):'')+
      path('M218 100Q225 110 219 126Q213 139 197 135Q181 131 181 116Q180 106 189 101Q199 96 210 99Z','#ffbd79',clay,1.4)+path('M187 117Q186 108 195 106','none','#fff2ca',2)+
      label(205,28,mode==='p'?'助手席のダッシュボード下':mode==='d'?'運転席のハンドル下':'ひざの前（座席区分は不明）',clay)+
      label(202,177,'脚が内装に当たる衝撃を緩和');
  }
  D.knee=legProtection;
  D.antisub=()=>rider(143,112,1.18)+
    path('M123 112Q136 114 152 111Q171 106 180 108Q189 109 190 117V130H123Z','#c4d3c6',ink,1.3)+
    path('M152 121Q152 115 161 113Q174 110 181 113Q187 117 184 124Q171 126 156 125Z','#ffc387',clay,1.3)+
    path('M181 121H224L238 104','none',clay,1.4)+label(242,101,'座面の内部',clay,13,'start')+
    path('M130 70L145 98L158 102','none',ink,3)+label(201,170,'座面の前側を持ち上げ、腰の滑り込みを抑える');
  D.pedestrian=()=>street()+sedan(17,119,1.27)+human(235,119,1.4)+path('M157 77q17 1 30 5','none',clay,4)+
    path('M178 80L237 27H300','none',clay,1.3)+label(302,23,'ボンネットの例',clay)+label(200,174,'歩行者に加わる衝撃を車体側で吸収');
  D.rcta=()=>bays()+overhead(177,103,.87,90)+arrow('M177 72V39',clay,true)+overhead(61,43,.79,0,false)+arrow('M97 43H145',clay)+signal(207,42,.75)+label(200,179,'バックで出るとき、左右から来る車を警告');
  function soundScene(speaker) {
    return street()+sedan(21,120,1.08)+waves(198,96,1.05)+
      (speaker?group(296,85,1,rect(-20,-5,12,24,ink,3)+path('M-12 -3L12 -18V22L-12 15Z',mint,ink,2)+waves(18,2,.7)):human(297,120,1.18))+
      label(200,173,speaker?'車外スピーカーから音声や音楽を再生':'低速走行中、接近音で歩行者に知らせる');
  }
  D.avas=()=>soundScene(false);
  D.speaker=()=>soundScene(true);
  function fork(highway) {
    return rect(0,31,400,83,'#e1e6dd')+
      path('M175 95C228 95 234 118 282 135L371 161','none','#e1e6dd',38)+
      path('M0 31H400M0 114H176C220 114 231 136 277 153M270 114H400','none',line,1.5)+
      path('M0 72H400','none','white',2.6,' stroke-dasharray="17 10"')+
      overhead(95,94,.89)+arrow('M137 94H174C227 94 241 119 283 134L348 153')+
      label(204,179,highway?'高速道路で経路に沿って走行を支援':'分岐でランプへの進入・退出を支援');
  }
  D.ramp=()=>fork(false);
  D.hwnoa=()=>fork(true);
  D.citynoa=()=>map()+overhead(93,132,.75)+arrow('M126 131H162Q188 131 188 106V50')+light(221,50,true)+label(186,176,'市街地の信号や交差点に対応する運転支援');
  D.otherRoad=()=>map()+pin(188,113)+rect(211,64,159,43,paper,7,line)+label(290,91,'道路の区分が不明')+label(200,177,'高速・市街地以外の区分も含む');
  D.trace=()=>map()+overhead(187,75,.78,-90)+arrow('M187 108Q187 130 163 130H79',teal,true)+label(198,172,'直前に前進した道を逆向きにたどる');
  D.summon=()=>bays()+overhead(94,50,.8)+arrow('M131 50H274')+human(316,74,.96)+phone(343,50)+label(200,179,'車外から呼び出し、車が利用者の近くへ移動');
  D.child=()=>interior()+circle(132,113,7,'#d79970',ink)+path('M127 119q7 -4 14 1l2 9h-20Z',teal,ink)+
    path('M131 102Q145 88 162 94','none',clay,2,dots)+signal(171,90,.65)+phone(371,94)+label(200,178,'施錠後に車内の子どもなどを検知して通知');
  D.startremind=()=>lanes()+overhead(91,122,1)+overhead(249,122,.98,0,false)+arrow('M293 122H350')+signal(90,73,.85)+
    label(92,24,'自車は停止中')+label(296,178,'先行車が発進');
  D.night=()=>rect(12,18,376,136,'#19353c',12)+path('M20 142L147 75H194L241 142Z','#344d50')+
    path('M102 141L156 85L137 140Z','#73795c')+human(183,103,.66)+
    group(301,89,1,rect(-53,-40,106,80,'#54706b',9)+rect(-48,-34,96,68,'#102a33',6)+
      path('M-6 -4L-4 7L-9 20M-4 7L3 11L8 20M-5 -4L-10 2L-13 7M-4 -3L1 3L6 4','none','#fbd788',4)+circle(-5,-12,5,'#fbd788'))+
    label(103,175,'夜間の前方')+label(298,175,'赤外線映像の例');
  D.mod=()=>oval(161,98,127,54,'#dfebdc',teal)+overhead(158,104,1.25)+human(247,94,.75)+arrow('M238 103l-16 16',clay,true)+signal(315,92)+label(200,178,'低速時などに、車の周りを動く人や物を警告');
  D.acc=()=>lanes()+overhead(73,69,.72)+arrow('M108 69H185')+label(285,75,'定速：設定速度を保つ')+
    overhead(73,125,.72)+overhead(185,125,.71,0,false)+path('M103 125H153M103 119v12M153 119v12','none',teal,2)+label(294,131,'ACC：車間も調整',teal);
  function lensModule(cx,count) {
    const width=31+count*12;
    return rect(cx-width/2,55,width,39,ink,10)+Array.from({length:count},(_,i)=>circle(cx+(i-(count-1)/2)*17,75,7,glass)+circle(cx+(i-(count-1)/2)*17,75,3,teal)).join('');
  }
  D.frontcam=()=>lensModule(67,1)+lensModule(200,2)+lensModule(334,3)+
    label(67,123,'単眼')+label(200,123,'ステレオ')+label(334,123,'3眼')+label(200,164,'フロントガラス上部などに設置');
  D.park=()=>overhead(190,94,1.72)+waves(255,94,1)+waves(124,94,1,180)+
    rect(311,51,14,88,'#9eafa4',4,ink)+label(319,161,'障害物')+label(145,161,'前後のバンパーで距離を測る');
  D.cam360=()=>rect(24,27,155,112,'#e5eadf',10)+rect(220,27,155,112,'#e5eadf',10)+
    path('M84 82L34 47V117Z','#f8cf9f',clay)+overhead(105,82,.68)+
    oval(296,83,56,42,'#c2dfc9',teal)+overhead(296,83,.73)+label(102,166,'バック：後方を映す')+label(297,166,'360度：周囲を合成');
  D.tpms=()=>overhead(139,91,1.7)+circle(104,117,6,orange,clay,2)+arrow('M207 92H234')+
    screen(303,90,label(-19,-5,'2.5',ink,13)+label(19,-5,'2.5',ink,13)+label(-19,16,'1.8',clay,14)+label(19,16,'2.5',ink,13))+
    label(135,163,'タイヤの空気圧が低下')+label(303,163,'数値表示の例（bar）');
  D.belt=()=>interior()+path('M209 54l23 27M208 103l24 27M112 51l22 22','none',teal,4)+
    signal(135,119,.85)+label(200,178,'未装着の席があるとランプや音で警告');
  function sensorArray(kind) {
    const cam=kind==='cams', radar=kind==='radar', own=overhead(191,93,1.55);
    const points=cam?[[135,93],[246,93],[202,67],[202,119]]:
      radar?[[246,93],[235,76],[235,110],[144,76],[144,110]]:
      [70,78,88,99,109,116].flatMap((y,i)=>[[142-Math.min(i,5-i)*2,y],[240+Math.min(i,5-i)*2,y]]);
    let field='';
    if(radar) field=path('M245 93L345 52Q365 93 345 134Z','#d7e8d8',teal)+
      path('M144 77L99 45L77 67ZM144 110L79 117L100 141ZM234 75L274 42L294 60ZM234 111L296 125L277 147Z','#d7e8d8',teal,.7);
    else if(cam) field=path('M136 93L76 64V122ZM246 93L306 64V122ZM202 69L174 29H230ZM202 117L174 155H230Z','#d7e8d8',teal,1);
    else field=waves(252,94,.8)+waves(128,94,.8,180);
    return field+own+points.map(([x,y])=>circle(x,y,3.2,clay,paper,1)).join('')+
      label(200,177,cam?'車外カメラの配置例：前後・左右を撮影':radar?'ミリ波レーダーの配置例：前方と四隅':'超音波センサーの配置例：前後のバンパー');
  }
  D.cams=()=>sensorArray('cams');
  D.uss=()=>sensorArray('uss');
  D.radar=()=>sensorArray('radar');
  D.incam=()=>interior()+path('M274 89L169 53L169 134Z','#badcca','none',1,' opacity=".6"')+camera(273,90,.58)+label(199,178,'車内カメラが運転者や同乗者を撮影');
  D.lidar=brand=>{
    const module=group(98,96,1,path('M-43 9L-41 -11Q-38 -18 -26 -20L22 -22Q39 -19 43 -8L45 8L33 17L-31 18Z','#66877e',ink,1.6)+
      path('M-36 -8L28 -11L35 1L-35 5Z',ink)+path('M-24 -3l40 -2','none','#a6e7dc',3));
    if(brand) return module+path('M151 95H187M187 53V138M187 53h28M187 95h28M187 138h28','none',line,2)+
      label(228,58,'Hesai',ink,16,'start')+label(228,100,'Huawei',ink,16,'start')+label(228,143,'RoboSense',ink,16,'start')+label(95,156,'LiDAR本体')+label(276,174,'メーカーの例');
    const cloud=[[0,0],[0,10],[0,20],[8,-5],[8,6],[8,16],[16,-8],[16,2],[16,13],[24,-12],[24,-2],[24,9],[32,-14],[32,-4],[32,7]];
    return module+path('M145 93L272 59M145 93L272 87M145 93L272 115','none',teal,1.8,dots)+
      cloud.map(([x,y])=>circle(275+x,85+y,2.7,teal)).join('')+label(98,158,'レーザーを照射')+label(284,158,'反射から形と距離を測る');
  };
  D.level=()=>[ ['L1','加減速か','操舵を支援'],['L2','加減速と','操舵を支援'],['L3','条件内で','運転を代行'],['L4','条件内で','運転を完結'] ].map(([level,a,b],i)=>{
    const x=8+i*98;
    return rect(x,34,91,98,i<2?'#dbece0':'#f4e6ce',9)+label(x+45,67,level,i<2?teal:'#835322',23)+label(x+45,96,a)+label(x+45,117,b);
  }).join('')+label(200,164,'L3では引継ぎ要求に運転者が対応');
  D.brand=()=>camera(60,76,.8)+waves(49,111,.57)+arrow('M94 91H133')+
    rect(144,54,106,72,ink,9)+rect(151,61,92,58,'#c8e1cd',6)+label(197,86,'運転支援',teal)+label(197,107,'ソフトウェア',ink)+
    arrow('M257 91H285')+steering(326,91,.96)+label(59,156,'周囲の情報')+label(194,156,'開発元を分類')+label(328,156,'運転を支援');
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
    const entry=get(f);
    if (!entry) return '';
    return `<svg viewBox="0 0 400 188" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc((f.item || f.zh) + 'の図解')}">${defs}${rect(0,0,400,188,paper)}${entry.d()}</svg>`;
  }
  window.EQUIP_EXPLAIN = { get, svg, keys: () => Object.keys(E) };
  try { document.dispatchEvent(new Event('equip-explain-ready')); } catch (e) { /* 古いブラウザなど */ }
})();
