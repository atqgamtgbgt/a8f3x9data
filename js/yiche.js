(() => {
  const get = id => document.getElementById('yiche-' + id);
  const labels = {retail:'小売', wholesale:'卸売', production:'生産', export:'輸出', terminal:'末端販売'};
  const subject = get('subject'), metric = get('metric'), year = get('year');
  let data, loading, chart;
  function options(select, items, preferred) {
    select.replaceChildren(...items.map(([value, title]) => new Option(title, value)));
    if (items.some(([value]) => value === preferred)) select.value = preferred;
  }
  function compare(value, earlier) {
    if (value == null || !earlier) return '—';
    const delta = 100 * (value / earlier - 1);
    return (delta > 0 ? '+' : '') + delta.toFixed(1) + '%';
  }
  function draw() {
    const {rows, sources} = data[subject.value];
    const field = metric.value;
    const months = Object.keys(rows).sort().filter(m => !year.value || m.startsWith(year.value));
    const fields = Object.keys(labels).filter(key => key in sources);
    const header = get('head').insertRow();
    get('head').replaceChildren(header);
    for (const title of ['年月', ...fields.map(key => labels[key]), labels[field]+' 前月比', labels[field]+' 前年比']) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = title;
      header.append(th);
    }
    get('body').replaceChildren();
    for (const month of [...months].reverse()) {
      const [y,m] = month.split('-').map(Number);
      const prev = m === 1 ? (y-1)+'-12' : y+'-'+String(m-1).padStart(2,'0');
      const lastYear = (y-1)+month.slice(4);
      const current = rows[month];
      const cells = [month, ...fields.map(key => current[key]?.toLocaleString('ja-JP') ?? '—'),
        compare(current[field], rows[prev]?.[field]), compare(current[field], rows[lastYear]?.[field])];
      const tr = get('body').insertRow();
      for (const value of cells) tr.insertCell().textContent = value;
    }
    const source = sources[field];
    get('source').href = source.url;
    get('source').hidden = false;
    get('status').textContent = '原表確認日 '+source.checked+'　｜　'+months.length+'カ月表示';
    if (window.echarts) {
      chart ??= echarts.init(get('chart'));
      chart.setOption({
        tooltip:{trigger:'axis'}, grid:{left:68,right:15,bottom:30,top:30},
        xAxis:{type:'category',data:months}, yAxis:{type:'value',name:'台'},
        series:[{name:labels[field],type:'line',showSymbol:months.length<25,
          data:months.map(m => rows[m][field] ?? null)}]
      },true);
      chart.resize();
    }
  }
  function changeSubject() {
    const series = data[subject.value];
    options(metric,Object.entries(labels).filter(([key]) => key in series.sources),metric.value);
    const years = [...new Set(Object.keys(series.rows).map(m=>m.slice(0,4)))].sort().reverse();
    options(year,[...years.map(y=>[y,y+'年']),['','全期間']],year.options.length ? year.value : years[0]);
    draw();
  }
  async function show() {
    if (data) { chart?.resize(); return; }
    if (loading) return;
    loading = true;
    try {
      const response = await fetch('output/yiche/monthly.json',{cache:'no-cache'});
      if (!response.ok) throw new Error(response.status);
      const result = await response.json();
      if (!result['全国']?.rows) throw new Error('invalid snapshot');
      data = result;
      options(subject,Object.keys(data).map(n=>[n,n]),'全国');
      changeSubject();
    } catch {
      data = null;
      get('status').textContent = '統計を読み込めませんでした。タブを開き直すと再取得します。';
    } finally { loading = false; }
  }
  let rankings, loadingRanks;
  function drawRanking() {
    const snap = rankings[get('ranking').value];
    const matched = snap.rows.filter(row => row.autohome);
    const equal = matched.filter(row => row.units === row.autohome.units);
    get('rank-note').textContent = '原表確認日 '+snap.checked+'　｜　上位'+snap.rows.length+'車系　｜　'+
      (snap.archive ? '同名 '+matched.length+'車系、うち台数一致 '+equal.length+'車系' :
        '同月の汽车之家アーカイブ待ち');
    get('rank-source').href = snap.url;
    get('rank-source').hidden = false;
    get('rank-body').replaceChildren();
    snap.rows.forEach((row,index) => {
      const other = row.autohome;
      const tr = get('rank-body').insertRow();
      for (const value of [index+1,row.name,row.units.toLocaleString('ja-JP'),
        other?.rank ?? '—',other?.units.toLocaleString('ja-JP') ?? '—',
        other ? (row.units-other.units).toLocaleString('ja-JP') : '—']) tr.insertCell().textContent = value;
    });
  }
  async function loadRankings() {
    if (rankings || loadingRanks) return;
    loadingRanks = true;
    try {
      const response = await fetch('output/yiche/rankings.json',{cache:'no-cache'});
      if (!response.ok) throw new Error(response.status);
      rankings = await response.json();
      const keys = Object.keys(rankings).sort((a,b)=> b.slice(0,7).localeCompare(a.slice(0,7)));
      options(get('ranking'),keys.map(k=>[k,k]),keys[0]);
      drawRanking();
    } catch {
      rankings = null;
      get('rank-note').textContent = 'ランキングを取得できませんでした。タブを開き直すと再取得します。';
    } finally { loadingRanks = false; }
  }
  get('ranking').addEventListener('change',drawRanking);
  get('tab').addEventListener('shown.bs.tab',loadRankings);
  if (get('tab').classList.contains('active')) loadRankings();
  subject.addEventListener('change',changeSubject);
  metric.addEventListener('change',draw);
  year.addEventListener('change',draw);
  get('tab').addEventListener('shown.bs.tab',show);
  window.addEventListener('resize',()=>chart?.resize());
  if (get('tab').classList.contains('active')) show();
})();
