'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g,c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locations = Object.fromEntries(OPTIONS.locations.map(s=>[s,s]));
const types = OPTIONS.type;
const categories = OPTIONS.category;
const states = {...OPTIONS.item_status,pending:'待审核',approved:'审核通过',rejected:'审核拒绝'};
const optionTags = (dict,empty,selected) =>
  (empty ? '<option value="">'+empty+'</option>' : '') + Object.entries(dict).map(([key,val]) =>
    `<option value="${esc(key)}" ${key===selected?'selected':''}>${esc(val)}</option>`).join('');
// 所有样例时间含时区。统一转为北京时间，再用于显示与 datetime-local 回填。
function beijing(iso) {
  return iso && Number.isFinite(Date.parse(iso)) ? new Date(Date.parse(iso)+8*3600000).toISOString().slice(0,16) : '';
}
function time(iso,short=false) {
  return beijing(iso) ? beijing(iso).replace('T',' ').slice(short?5:0) : '未填写';
}
const badge = status => `<span class="status ${status}">${states[status]}</span>`;
const label = row => `<span class="type ${row.type}">${types[row.type]}</span>`;
const title = (heading,extra='') => `<div class="heading"><h1>${heading}</h1>${extra}</div>`;
const empty = (heading,hint='',extra='') => `<div class="empty panel">${icon('search')}<h3>${heading}</h3><p>${hint}</p>${extra}</div>`;
const back = (href='home',text='返回列表') => `<a class="back" href="#${href}">${icon('back')}${text}</a>`;
const detailLink = row => '#detail/'+row.item_id;
let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>$('toast').hidden=true,3000);
}
let writing = false;
// 提交中禁止重复点击或切换身份；页面改变后不让旧操作把用户拉回原路由。
async function writeOnce(button,action) {
  if (writing) throw Error('正在提交，请稍候');
  writing = true;
  button.disabled = true;
  $('switchUser').disabled = true;
  try { return await action(); }
  finally {
    button.disabled=false;
    writing=false;
    $('switchUser').disabled=false;
  }
}
const modal = $('dialog');
function openDialog(heading,body) {
  modal.innerHTML = `<div class="between"><h2 id="modalTitle">${heading}</h2>
    <button data-dismiss aria-label="关闭弹窗">${icon('close')}</button></div>${body}`;
  modal.showModal();
}
function confirmAction(heading,body,button,callback,danger=false) {
  openDialog(heading,`<p class="note">${body}</p><div class="actions end">
    <button class="btn" data-dismiss>取消</button>
    <button class="btn ${danger?'danger':'primary'}" id="confirmAction">${button}</button></div>`);
  $('confirmAction').onclick = async () => {
    const version = routeVersion;
    try {
      const message = await writeOnce($('confirmAction'),callback);
      if (version!==routeVersion) return;
      modal.close();
      await render(false);
      toast(message);
    } catch(error) {
      if (version!==routeVersion) return;
      modal.close();
      toast(error.message);
      if (error.status===409 || error.status===404 || error.message.includes('核对')) render(false);
    }
  };
}

// 身份选择通过请求头切换。切换时退出旧用户的编辑页，避免表单跨用户留存。
$('switchUser').onclick = () => {
  openDialog('切换模拟用户',`<div id="users">${USERS.map(u=>
    `<button data-user="${u.user_id}" class="${currentUser===u.user_id?'chosen':''}">
     <strong>${u.name}</strong><small>${u.department} · ${u.user_id.slice(-3)}</small></button>`).join('')}</div>`);
};
function setUser(uid) {
  if (!user(uid) || writing) return;
  currentUser = uid;
  try { sessionStorage.setItem('findback.uid',uid); } catch {}
  modal.close();
  const [page,arg] = route();
  if (page==='publish') go('mine');
  else if (page==='claims' && arg==='received') go('claims/received');
  else render();
  toast('已切换为 '+user(uid).name);
}

// 大厅：筛选和翻页只刷新结果，不改变全校统计。
const filters = {keyword:'',category:'',location:'',status:'',type:'',page:1,page_size:12};
let view = 'grid';
$('filterCategory').innerHTML = optionTags(categories,'全部类别');
$('filterLocation').innerHTML = optionTags(locations,'全部地点');
$('filterStatus').innerHTML = optionTags(OPTIONS.item_status,'全部状态');
function filterItems(reset=false) {
  clearTimeout(typing);
  const fields = new FormData($('filterForm'));
  for (const key of ['keyword','category','location','status']) filters[key] = reset?'':fields.get(key).trim();
  if (reset) filters.type = '';
  filters.page = 1;
  if (!$('home').hidden) drawList();
}
$('filterForm').onsubmit = ev => {ev.preventDefault(); filterItems();};
$('filterForm').onreset = () => filterItems(true);
$('filterForm').onchange = e => { if (e.target.tagName==='SELECT') filterItems(); };
let typing;
$('keyword').oninput = () => {
  clearTimeout(typing);
  typing=setTimeout(()=>filterItems(),240);
};
function itemCard(row) {
  return `<a class="item panel" id="item-${row.item_id}" href="${detailLink(row)}">
    <div class="cover">${artwork(row)}${label(row)}</div>
    <div class="cardText"><div class="between"><h3>${esc(row.item_name)}</h3>${badge(row.status)}</div>
    <div class="meta"><span>${icon('pin')}${esc(row.location)}</span><span>${icon('clock')}${time(row.date_reported,true)}</span></div>
    ${view==='rows'?`<p>${esc(row.description)}</p>`:''}</div>${view==='rows'?icon('right'):''}</a>`;
}
let listController;
function failure(message) {
  return empty('数据加载失败',esc(message),'<button class="btn" data-retry>重新加载</button>');
}
async function drawList() {
  listController?.abort();
  listController=new AbortController();
  const {signal}=listController;
  $('itemList').setAttribute('aria-busy','true');
  let result,last;
  try {
    result=await listItems(filters,signal);
    if (signal.aborted) return;
    last=Math.max(1,Math.ceil(result.total/filters.page_size));
    if (filters.page>last) {
      filters.page=last;
      result=await listItems(filters,signal);
    }
    if (signal.aborted) return;
  } catch(error) {
    if (signal.aborted) return;
    $('itemList').innerHTML=failure(error.message);
    $('itemTotal').textContent='';
    $('pagination').replaceChildren();
    return;
  } finally {
    if (!signal.aborted) $('itemList').removeAttribute('aria-busy');
  }
  document.querySelectorAll('[data-type],[data-view]').forEach(b=>
    b.setAttribute('aria-pressed',b.dataset.type===filters.type || b.dataset.view===view));
  $('itemTotal').textContent = '共 '+result.total+' 条登记';
  $('itemList').className = view;
  $('itemList').innerHTML = result.items.map(itemCard).join('') ||
    empty('暂无符合条件的物品','换个关键词或放宽筛选条件试试。','<button class="btn" data-clear>重置筛选</button>');
  const pageBtn = (page,text,name) => `<button aria-label="${name}" data-page="${page}" ${page===filters.page?'aria-current="page"':''}
    ${page<1||page>last?'disabled':''}>${text}</button>`;
  $('pagination').innerHTML = last<=1 ? '' : pageBtn(filters.page-1,icon('left'),'上一页')+
    Array.from({length:last},(_,i)=>pageBtn(i+1,i+1,'第 '+(i+1)+' 页')).join('')+
    pageBtn(filters.page+1,icon('right'),'下一页');
}

// 新增与编辑共用表单。字段名对应 API；编辑时 type 固定，不提交编号或发布者。
function publish(mode,id) {
  const original = mode==='edit' ? item(id) : null;
  if (mode==='edit' && !owner(original)) return missing();
  const r = original || {};
  const type = r.type || (mode==='found'?'found':'lost');
  const action = type==='found'?'拾取':'丢失';
  const field = (key,name,control,full=false,required=false) =>
    `<label class="field ${full?'wide':''}"><span>${name}${required?'<b> *</b>':''}</span>${control}
    <small class="error" id="error-${key}"></small></label>`;
  const input = (key,name,hint,kind='text',attrs='',value=r[key]) =>
    field(key,name,`<input id="${key}" name="${key}" type="${kind}" placeholder="${hint}" ${attrs} value="${esc(value)}">`,key==='tags',attrs.includes('required'));
  const select = (key,name,options) => field(key,name,`<select id="${key}" name="${key}" required>
    ${optionTags(options,'请选择'+name,r[key])}</select>`,false,true);
  $('publish').innerHTML = back(original?'mine':'home')+title(original?'修改物品信息':'发布登记')+
    `<form class="panel block" id="itemForm" novalidate autocomplete="off">
      ${original?label(r)+' '+esc(r.item_id):`<div id="publishMode" class="tabs">
        <a href="#publish/lost" aria-pressed="${type==='lost'}">${icon('search')}失物登记</a>
        <a href="#publish/found" aria-pressed="${type==='found'}">${icon('box')}拾物登记</a></div>`}
      <input type="hidden" name="type" id="itemType" value="${type}">
      <div class="fields">
        ${input('item_name','物品名称','如：黑色折叠伞','text','required maxlength="100"')}
        ${select('category','物品类别',categories)}
        ${input('color','物品颜色','如：黑色')}${input('brand','物品品牌','选填')}
        ${select('location',action+'地点',locations)}
        ${input('incident_date',action+'时间（北京时间）','','datetime-local',original?'disabled':'',beijing(r.incident_date))}
        ${field('description','物品详细描述',`<textarea id="description" name="description" rows="4" required placeholder="描述物品的外观、特征或具体位置，至少 5 个字符">${esc(r.description)}</textarea>`,true,true)}
        ${input('tags','关键词标签','用逗号或空格分隔，如：折叠伞 黑色','text','',r.tags?.join('，'))}
        ${input('contact_phone','联系电话','选填','tel')}${input('contact_email','联系邮箱','选填','email')}
        ${input('reward','酬谢金额（元）','0.00','number','min="0" step="0.01"')}
      </div>
      <p class="muted">${icon('lock')}${original?'现有接口不支持修改事发时间。联系方式不回显，留空保留原值。':'提交后会保存到数据库。联系方式不会在公开详情中显示。'}</p>
      <div class="actions end"><button class="btn" type="reset" id="resetItem">重置</button>
      <button class="btn primary" id="submitItem">${original?'保存修改':'提交登记'}</button></div>
    </form>`;
  const form = $('itemForm');
  const clear = () => {
    form.querySelectorAll('.error').forEach(el=>el.textContent='');
    form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  };
  form.onreset = clear;
  form.onsubmit = async ev => {
    ev.preventDefault();
    clear();
    const data = Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
    const errors = {};
    if (data.item_name.length<2 || data.item_name.length>100) errors.item_name='请输入 2 至 100 个字符';
    if (!data.category) errors.category='请选择物品类别';
    if (!data.location) errors.location='请选择校园地点';
    if (data.description.length<5) errors.description='描述至少需要 5 个字符';
    if (data.contact_phone && !/^\+?\d{6,15}$/.test(data.contact_phone.replace(/[ ()-]/g,''))) {
      errors.contact_phone='请检查电话号码';
    }
    if (data.contact_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.contact_email)) errors.contact_email='请检查邮箱格式';
    if (!$('reward').validity.valid || Number(data.reward)<0) errors.reward='金额不能为负，最多两位小数';
    if (!$('incident_date').validity.valid) errors.incident_date='请填写完整时间';
    if (Object.keys(errors).length) {
      for (const [key,msg] of Object.entries(errors)) {
        $('error-'+key).textContent=msg;
        $(key).setAttribute('aria-invalid','true');
      }
      $(Object.keys(errors)[0]).focus();
      return;
    }
    data.tags = [...new Set(data.tags.split(/[，,、\s]+/).filter(Boolean))];
    data.reward = Number(data.reward);
    if (data.incident_date) data.incident_date = beijing(original?.incident_date)===data.incident_date ?
      original.incident_date : data.incident_date+':00+08:00';
    // 新增提交到 POST /api/items；编辑只发送实际变更的可写字段。
    let saved;
    const version=routeVersion;
    try { saved=await writeOnce($('submitItem'),()=>saveItem(data,original)); }
    catch(error) { toast(error.message); return; }
    if (version!==routeVersion) return;
    scrollYHome=0;
    $('filterForm').reset();
    go('detail/'+saved.item_id);
    toast(original?'修改已保存':'登记已发布');
  };
}

function claimButton(row,id='startClaim') {
  if (row.type!=='found' || ended(row)) return '';
  if (owner(row)) return `<a class="btn" href="#claims/received/${row.item_id}">查看收到的申请</a>`;
  const pending = myClaims(false).some(c=>c.item_id===row.item_id && c.status==='pending');
  if (pending) return '<a class="btn" href="#claims">查看我的申请</a>';
  return `<button class="btn primary" data-apply="${row.item_id}" id="${id}">${icon('claim')}申请认领</button>`;
}
// GET /api/items/{item_id}；详情不展示联系信息。
function detail(id,from) {
  const r = item(id);
  if (!r) return missing();
  const fields = [
    ['物品编号',r.item_id],['登记类型',types[r.type]+'登记'],['物品类别',categories[r.category]],
    ['颜色 / 品牌',(r.color||'未填写')+' / '+(r.brand||'未填写')],
    ['校园地点',r.location],['酬谢金额',r.reward?'¥ '+r.reward:'无'],
    [r.type==='lost'?'丢失时间':'拾取时间',time(r.incident_date)],['登记时间',time(r.date_reported)]];
  $('detail').innerHTML = back()+(from && /^[a-zA-Z0-9_-]+$/.test(from)?back('match/'+from,'返回智能匹配'):'')+
    `<article id="itemDetail" class="panel detailBox"><div class="detailPic">${artwork(r)}</div>
    <div><div class="actions">${label(r)}${badge(r.status)}</div><h1>${esc(r.item_name)}</h1>
    <p class="description">${esc(r.description)}</p>
    <div class="tags">${r.tags.map(tag=>'<span># '+esc(tag)+'</span>').join('') || '暂无标签'}</div>
    <dl>${fields.map(([key,v])=>`<div><dt>${key}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="actions">
      <a class="btn ${r.type==='lost'?'primary':'soft'}" id="showMatches" href="#match/${id}">${icon('sparkle')}智能匹配</a>
      ${claimButton(r)}${owner(r)?'<a class="btn" href="#mine">管理发布</a>':''}
    </div></div></article>`;
}

// 当前登记与候选详情来自列表投影，分数及原因来自 /matches。
function match(id) {
  const selectable = snapshot.items;
  if (!selectable.length) {
    $('match').innerHTML=empty('没有可匹配的登记','',back());
    return;
  }
  const r = id ? item(id) : selectable[0];
  if (!r) return missing();
  const options = Object.fromEntries(selectable.map(x=>[x.item_id,
    (owner(x)?'我的 · ':'')+types[x.type]+' · '+x.item_name+' · '+x.item_id]));
  const rows = snapshot.candidates;
  $('match').innerHTML = title('智能匹配',`<label class="select">${icon('sparkle')}
    <select id="matchSource" aria-label="选择匹配物品">${optionTags(options,'',r.item_id)}</select>${icon('down')}</label>`)+
    `<div class="matchGrid"><aside>
      <div class="panel source" id="matchItem">${artwork(r)}
      <div class="block"><small>当前匹配物品</small><h2>${esc(r.item_name)}</h2>
      <div class="actions">${label(r)}${badge(r.status)}</div>
      <p>${esc(r.description)}</p><div class="actions">
      <a class="textBtn" href="${detailLink(r)}">查看物品详情 ${icon('right')}</a>
      ${claimButton(r,'applySource')}</div></div></div>
      <div class="panel rules"><h3>${icon('sparkle')}匹配规则</h3>
        <p>同类别、相反登记类型的待匹配物品</p>
        ${same.map((s,i)=>`<div class="between">${s}<b>+${[40,30,30][i]} 分</b></div>`).join('')}
      </div></aside>
      <div><h2 class="resultTitle">推荐候选 <small>${rows.length} 件 · 按分数从高到低</small></h2>
      <div id="candidates" class="stack">${rows.map(result=>candidate(r,result)).join('') ||
        empty('暂无匹配结果','当前没有同类别、登记类型相反的待匹配物品。','<a class="btn" href="#home">返回大厅</a>')}</div></div>
    </div>`;
  $('matchSource').onchange = e=>go('match/'+e.target.value);
}
function candidate(r,result) {
  const c = item(result.item_id);
  const comparisons = [
    ['类别',categories[r.category],categories[c.category]],['地点',r.location,c.location],
    ['颜色',r.color,c.color],['品牌',r.brand,c.brand],['事发时间',time(r.incident_date),time(c.incident_date)]];
  return `<article class="panel block candidate"><div class="candidateTop">
    ${artwork(c)}<div><h3>${esc(c.item_name)}</h3><small>${types[c.type]}登记 · ${c.item_id}</small></div>
    <div class="score ${result.score?'':'zero'}" style="--score:${result.score}%"><strong>${result.score}<small> 分</small></strong></div>
    </div><div class="tags reasons">${(result.reasons.length?result.reasons:['仅类别相同，登记类型相反']).map(s=>'<span>'+esc(s)+'</span>').join('')}</div>
    <table><thead><tr><th>对比项</th><th>当前${types[r.type]}</th><th>候选${types[c.type]}</th></tr></thead>
    <tbody>${comparisons.map(row=>'<tr>'+row.map(val=>'<td>'+esc(val||'未填写')+'</td>').join('')+'</tr>').join('')}</tbody></table>
    <div class="actions end"><a class="btn" id="candidate-${c.item_id}" href="${detailLink(c)}/${r.item_id}">查看候选详情</a>
    ${c.type==='found'?claimButton(c,'apply-'+c.item_id):''}</div></article>`;
}

// POST /api/claims，证明仅申请人与审核方可见。
function apply(id) {
  const r = item(id);
  openDialog('申请认领',`<form id="claimForm"><p class="note">${esc(r.item_name)} · ${esc(r.location)}</p>
    <input type="hidden" name="item_id" id="claimItemId" value="${id}">
    <label class="field"><span>认领证明 <b>*</b></span>
      <textarea id="evidence" name="evidence" rows="5" placeholder="请说明能证明物品归属的细节，至少 5 个字符"></textarea>
      <small id="claimError" class="error"></small></label>
    <p class="muted">证明会随申请保存，但当前接口不支持在列表中回看。</p>
    <div class="actions end"><button class="btn" type="button" data-dismiss>取消</button>
    <button id="submitClaim" class="btn primary">提交申请</button></div></form>`);
  $('evidence').focus();
  $('claimForm').onsubmit = async e => {
    e.preventDefault();
    const version=routeVersion;
    const evidence=$('evidence').value.trim();
    try { await writeOnce($('submitClaim'),()=>applyClaim(r,evidence)); }
    catch(error) {
      if (version===routeVersion && modal.open) $('claimError').textContent=error.message;
      if (error.status===409 || error.status===404) {modal.close();toast(error.message);render(false);}
      return;
    }
    if (version!==routeVersion) return;
    modal.close();
    go('claims');
    toast('已提交，等待拾物发布者审核');
  };
}

// GET /api/claims。按当前身份分别展示我提交和收到的申请。
function claims(tab,id) {
  const incoming = tab==='received';
  const sent = myClaims(false), received = myClaims(true);
  const selected = incoming && id && owner(item(id)) ? item(id) : null;
  const list = (incoming?received:sent).filter(c=>!selected || c.item_id===id);
  $('claims').innerHTML = title('认领中心')+
    `<div class="tabs" id="claimTabs"><a href="#claims" aria-pressed="${!incoming}">我的申请 (${sent.length})</a>
    <a href="#claims/received" aria-pressed="${incoming}">收到的申请 (${received.length})</a></div>
    ${selected?`<p class="note">关联登记：${esc(selected.item_name)}　<a class="textBtn" href="#claims/received">查看全部</a></p>`:''}
    <div class="stack" id="claimList">${list.map(c=>claimRow(c,incoming)).join('') ||
      empty(incoming?'暂未收到申请':'暂未提交申请','',back())}</div>`;
}
function claimRow(c,incoming) {
  const r = item(c.item_id);
  if (!r) return '<article class="panel block">关联登记不可用：'+esc(c.item_id)+'</article>';
  const canReview = incoming && c.status==='pending' && c.claimant_id!==currentUser;
  return `<article class="panel record" id="claim-${c.claim_id}">${artwork(r)}
    <div class="recordInfo"><div class="actions"><a class="recordTitle" href="${detailLink(r)}">${esc(r.item_name)}</a>${badge(c.status)}</div>
    <small>${c.claim_id} · 申请人：${esc(c.claimant_name || '未返回姓名')} · 申请时间：${time(c.created_at)}</small>
    <p class="muted">${c.evidence?'认领证明：'+esc(c.evidence):'当前接口未返回认领证明'+(incoming && c.status==='pending'?'，请先线下核实归属。':'。')}</p>${c.reviewed_at?'<small>审核时间：'+time(c.reviewed_at)+'</small>':''}</div>
    ${canReview?`<div class="actions"><button class="btn red" data-reject="${c.claim_id}" id="reject-${c.claim_id}">拒绝</button>
    <button class="btn primary" data-approve="${c.claim_id}" id="approve-${c.claim_id}" ${ended(r)?'disabled title="物品已结束"':''}>通过</button></div>`:''}</article>`;
}
// PATCH /api/claims/{claim_id}，只提交审核状态。
function review(id,approved) {
  const c = claim(id);
  const r = item(c.item_id);
  const verb = approved?'通过':'拒绝';
  confirmAction('确认'+verb+'认领申请？',esc(c.claimant_name || '未返回姓名')+' · '+esc(r.item_name)+'<br>'+
    (approved?'通过后，该拾物和已关联的失物将标记为已解决。':'拒绝只影响本次申请，不会关闭登记。'),
    '确认'+verb,async ()=>{
      await decide(c,approved?'approved':'rejected');
      return '认领申请已'+verb;
    },!approved);
}

// GET /api/items；接口没有 reported_by 筛选，须汇总各页后过滤。
function mine() {
  const list = snapshot.items.filter(owner);
  $('mine').innerHTML = title('我的发布',`<div class="actions"><a class="btn primary" href="#publish/lost">${icon('plus')}发布登记</a></div>`)+
    `<div class="stack" id="myItems">${list.map(r=>{
      const id = r.item_id;
      const related = myClaims(true).filter(c=>c.item_id===id).length;
      return `<article class="panel record" id="mine-${id}">${artwork(r)}
        <div class="recordInfo"><div class="actions">${label(r)}<a class="recordTitle" href="${detailLink(r)}">${esc(r.item_name)}</a>${badge(r.status)}</div>
        <small>${id} · ${time(r.date_reported)} · ${esc(r.location)}</small>
        ${r.type==='found'?`<a class="textBtn" id="related-${id}" href="#claims/received/${id}">关联申请 (${related}) ${icon('right')}</a>`:''}</div>
        <div class="actions manage"><a class="btn" id="edit-${id}" href="#publish/edit/${id}">${icon('edit')}修改</a>
        ${!ended(r)?`<button class="btn" id="close-${id}" data-close="${id}">关闭登记</button>`:''}
        <button class="btn red" id="delete-${id}" data-delete="${id}">${icon('bin')}删除</button></div></article>`;
    }).join('')||empty('暂无发布记录','可从右上角发布登记。')}</div>`;
}
function manage(id,action) {
  const r = item(id);
  const remove = action==='delete';
  const verb = remove?'删除':'关闭';
  confirmAction('确认'+verb+'这条登记？','《'+esc(r.item_name)+'》<br>'+
    (remove?'删除将从数据库移除这条登记，无法撤销。':'关闭后将保留发布记录，不再接受新申请。'),'确认'+verb,
    async ()=>{ await manageItem(r,action); return '登记已'+verb; },remove);
}

document.addEventListener('click',e=>{
  const button = e.target.closest('button');
  if (!button) return;
  const d = button.dataset;
  if ('retry' in d) render(false);
  else if ('dismiss' in d && !writing) modal.close();
  else if (d.user) setUser(d.user);
  else if ('type' in d) { filters.type = d.type; filterItems(); }
  else if (d.view) { view = d.view; drawList(); }
  else if ('clear' in d) $('filterForm').reset();
  else if (d.page) { filters.page=Number(d.page); drawList(); $('hallHead').scrollIntoView(); }
  else if (d.apply) apply(d.apply);
  else if (d.approve || d.reject) review(d.approve||d.reject,!!d.approve);
  else if (d.close || d.delete) manage(d.close||d.delete,d.close?'close':'delete');
});
modal.addEventListener('click',e=>{
  if (!writing && e.target===modal && !modal.matches(':hover')) modal.close();
});

modal.addEventListener('cancel',e=>{ if (writing) e.preventDefault(); });

// Hash 路由只切换界面，业务请求要求与 Flask 服务同源。
const route = () => (location.hash.slice(1)||'home').split('/');
function go(path) {
  if (location.hash==='#'+path) render();
  else location.hash = path;
}
function missing() {
  document.querySelector('#main > section:not([hidden])').innerHTML = empty('找不到这条登记','记录不存在，或当前用户无权查看。',back());
}
async function home(signal) {
  // 首页统计独立于列表筛选。任一请求失败不遮挡另一部分。
  const loadCounts = async () => {
    try {
      const data=await request('/stats',{signal});
      if (!signal.aborted) $('homeStats').innerHTML=metrics(data,'home');
    } catch(error) {
      if (!signal.aborted) $('homeStats').innerHTML =
        '<div class="wide muted" style="text-align:center">统计加载失败 · <button class="textBtn" data-retry>重试</button></div>';
    }
  };
  await Promise.all([drawList(),loadCounts()]);
}
const pages = {home,publish,detail,match,claims,mine,stats};
let previous, scrollYHome = 0;
let routeVersion=0, routeController;
async function render(scroll=true) {
  const version=++routeVersion;
  routeController?.abort();
  listController?.abort();
  routeController=new AbortController();
  const {signal}=routeController;
  snapshot={items:[],claims:[]};
  if (modal.open) modal.close();
  const [name,arg,extra] = route();
  const page = Object.hasOwn(pages,name)?name:'home';
  if (previous==='home' && page!=='home') scrollYHome=window.scrollY;
  $('userName').textContent = user(currentUser).name;
  for (const key of Object.keys(pages)) {
    $(key).hidden = key!==page;
    if (key!==page && key!=='home') $(key).replaceChildren();
  }
  const active = page==='publish' && arg==='edit'?'mine':['detail','publish'].includes(page)?'home':page;
  for (const a of $('navigation').children) {
    if (a.hash==='#'+active) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  const returning=page==='home' && previous==='detail';
  previous=page;
  if (page!=='home') $(page).innerHTML='<p class="muted" role="status">正在加载…</p>';
  if (scroll && !returning) window.scrollTo(0,0);
  try {
    if (page==='home') await home(signal);
    else {
      const data=await readPage(page,arg,extra,signal);
      if (signal.aborted) return false;
      snapshot=data;
      pages[page](arg,extra);
    }
    if (signal.aborted) return false;
  } catch(error) {
    if (signal.aborted) return false;
    if (error.status===404) missing();
    else $(page).innerHTML=failure(error.message);
    return false;
  }
  document.title = (document.querySelector('#'+page+' h1')?.textContent || '物品信息')+' · FindBack';
  if (scroll && returning) window.scrollTo(0,scrollYHome);
  return true;
}
history.scrollRestoration = 'manual';
window.addEventListener('hashchange',()=>render());
render();
