// 本地轻量图表工具：圆环按占比绘制，图例保留精确数量。无第三方依赖。
const palette = ['#376ff6','#28b5a1','#ffae4c','#9677eb','#69baff','#f3818d','#91a3c4'];
function metrics(data,prefix) {
  const cards = [
    ['total','layers','全部登记',data.total_reports],
    ['lost','search','失物登记',data.by_type.lost],
    ['found','box','拾物登记',data.by_type.found],
    ['approved','badge','成功认领',data.claims_by_status.approved]
  ];
  return cards.map(([key,sign,name,count]) =>
    `<div class="metric ${key}"><span>${icon(sign)}</span>
      <div><strong id="${prefix}-${key}">${count||0}</strong><small>${name}</small></div></div>`).join('');
}
function pieChart(id,name,dict,values,colors=palette) {
  const total = Object.values(values).reduce((sum,n)=>sum+n,0);
  const stops = [];
  let start = 0;
  const legend = Object.entries(dict).map(([key,label],i)=>{
    const value = values[key]||0;
    const ratio = total ? value/total*100 : 0;
    if (value) stops.push(colors[i]+' '+start+'% '+(start+ratio)+'%');
    start += ratio;
    return `<li style="--color:${colors[i]}"><i></i>${esc(label)}<b>${value}</b><small>${ratio.toFixed(1)}%</small></li>`;
  }).join('');
  return `<article class="panel block" id="${id}"><h3>${name}</h3>
    <div class="pieBox"><div class="pie" aria-hidden="true" style="background:${total?'conic-gradient('+stops.join(',')+')':'#eee'}">
    <div><strong>${total}</strong>总计</div></div><ul>${legend}</ul></div></article>`;
}
function locationBars(data) {
  const max = Math.max(1,...Object.values(data));
  return `<article id="locationChart" class="panel block"><h3>校园失物高频地点</h3><div class="bars">
    ${OPTIONS.locations.slice().sort((a,b)=>(data[b]||0)-(data[a]||0)).map(name=>
      `<div><span>${name}</span><div><i style="width:${100*(data[name]||0)/max}%"></i></div><b>${data[name]||0}</b></div>`).join('')}
    </div></article>`;
}
// GET /api/stats；by_location 是全部登记，而非单独失物，不能直接当失物排行。
function stats() {
  const d = snapshot.stats;
  const lost = d.by_type.lost||0, found = d.by_type.found||0;
  $('stats').innerHTML = title('数据统计',`<button class="btn" id="refreshStats">${icon('reset')}刷新数据</button>`)+
    `<div id="statsSummary" class="summary panel">${metrics(d,'stats')}</div>
    <article class="panel block" id="typeChart"><div class="between"><h3>失物与拾物对比</h3>
    <small>更新于 ${time(now())}</small></div>
    <div class="between"><b>失物 ${lost}</b><b>拾物 ${found}</b></div>
    <div class="ratio"><i style="flex:${lost}"></i><i style="flex:${found}"></i></div></article>
    <div class="charts">
      ${pieChart('categoryChart','物品类别分布',categories,d.by_category)}
      ${locationBars(d.lostLocations)}
      ${pieChart('statusChart','物品处理状态',OPTIONS.item_status,d.by_status,['#376ff6','#9677eb','#28b5a1','#91a3c4'])}
      ${pieChart('claimChart','认领审核状态',{pending:'待审核',approved:'审核通过',rejected:'审核拒绝'},d.claims_by_status,['#ffae4c','#28b5a1','#f3818d'])}
    </div>`;
  $('refreshStats').onclick = async ()=>{ if (await render(false)) toast('统计数据已刷新'); };
}
