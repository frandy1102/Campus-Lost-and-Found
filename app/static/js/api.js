'use strict';
// 仅角色与下拉框为本地配置。业务数据只取自当前站点的 Flask 接口。
const user = id => USERS.find(row => row.user_id===id);
let currentUser = USERS[0].user_id;
try { currentUser = user(sessionStorage.getItem('findback.uid'))?.user_id || currentUser; } catch {}
const owner = row => row?.reported_by===currentUser;
const ended = row => ['closed','resolved'].includes(row.status);
const now = () => new Date().toISOString();
const same = ['地点相同','颜色相同','拾取时间在丢失后 24 小时内'];

// 每次路由切换丢弃旧快照。不在浏览器保存联系方式、认领证明或业务记录。
let snapshot = {items:[],claims:[]};
const item = id => snapshot.items.find(r=>r.item_id===id);
const claim = id => snapshot.claims.find(c=>c.claim_id===id);
function myClaims(incoming) {
  // GET /claims 只返回本人提交或本人收到的记录，且没有 claimant_id。
  // 本人发布的拾物上收到的申请归“收到”，其余归“我提交”。不能靠姓名推断身份。
  return snapshot.claims.filter(c => owner(item(c.item_id))===incoming);
}
function safeId(id) {
  if (!/^[a-zA-Z0-9_-]+$/.test(id || '')) throw Error('无法识别的记录编号');
  return id;
}
const itemPath = id => '/items/'+safeId(id);

// 只使用同源相对路径。错误体若不是 JSON，不向用户暴露 Flask 调试页面。
async function request(path,{method='GET',body,signal}={}) {
  if (!['http:','https:'].includes(location.protocol)) {
    throw Error('请启动 Flask，再打开 http://127.0.0.1:5000/static/index.html');
  }
  const headers = {'X-User-Id':currentUser,Accept:'application/json'};
  if (body) headers['Content-Type']='application/json';
  const controller = new AbortController();
  const abort = ()=>controller.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener('abort',abort,{once:true});
  const timer = setTimeout(abort,15000);
  try {
    const res = await fetch('/api'+path,{
      method,headers,signal:controller.signal,cache:'no-store',
      body:body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(()=>null);
    if (!res.ok || !data) {
      const reason = res.status>=500?'服务异常，请检查 Flask 和数据库连接':
        data?.message || '接口返回格式异常';
      throw Object.assign(Error(reason),{status:res.status,code:data?.code});
    }
    return data;
  } catch (error) {
    if (signal?.aborted || error.status) throw error;
    const reason = controller.signal.aborted?'请求超时':'无法连接 Flask 服务';
    throw Error(reason+(method==='GET'?'，请稍后重试':'，请刷新核对结果后再操作'));
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort',abort);
  }
}

function normalize(r) {
  safeId(r.item_id);
  return {...r,tags:Array.isArray(r.tags)?r.tags:[]};
}
async function listItems(filters,signal) {
  const params = new URLSearchParams();
  for (const [key,value] of Object.entries(filters)) {
    // 当前后端用正则检索。将用户输入按普通关键词转义。
    if (value) params.set(key,key==='keyword'?value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'):value);
  }
  const data = await request('/items?'+params,{signal});
  return {...data,items:data.items.map(normalize)};
}

// 当前接口没有 reported_by 筛选，完整取页后再做归属判断。不要把首页 12 条当作全量。
async function allItems(filter,signal) {
  const rows = new Map();
  let page=1;
  while (true) {
    const data = await listItems({...filter,page,page_size:100},signal);
    for (const r of data.items) rows.set(r.item_id,r);
    if (!data.items.length || page*data.page_size>=data.total) break;
    page++;
  }
  return [...rows.values()];
}
async function readClaims(signal) {
  const data = await request('/claims',{signal});
  return data.items.map(c=>{
    safeId(c.claim_id);
    safeId(c.item_id);
    return c;
  });
}
async function readItem(id,signal) {
  return normalize(await request(itemPath(id),{signal}));
}
async function readPage(page,arg,extra,signal) {
  const result = {items:[],claims:[],candidates:[]};
  if (page==='detail' || (page==='publish' && arg==='edit')) {
    const row = await readItem(page==='detail'?arg:extra,signal);
    result.items=[row];
    if (page==='detail' && row.type==='found' && !owner(row) && !ended(row)) {
      result.claims=await readClaims(signal);
    }
  } else if (['mine','claims','match'].includes(page)) {
    [result.items,result.claims]=await Promise.all([allItems({},signal),readClaims(signal)]);
    if (page==='match') {
      // 仅 Flask 负责筛选和打分。列表投影已含对比字段，不逐条重复请求。
      const list = result.items.filter(r=>!ended(r) || r.item_id===arg);
      list.sort((a,b)=>Number(owner(b))-Number(owner(a)) ||
        Number(a.type==='found')-Number(b.type==='found') || a.item_id.localeCompare(b.item_id));
      result.items=list;
      const id=arg || list[0]?.item_id;
      if (id && list.some(r=>r.item_id===id)) {
        const data = await request(itemPath(id)+'/matches',{signal});
        const ids = new Set(list.map(r=>r.item_id));
        result.candidates=data.candidates.filter(c=>ids.has(c.item_id))
          .sort((a,b)=>b.score-a.score || a.item_id.localeCompare(b.item_id));
      }
    }
  } else if (page==='stats') {
    // by_location 混合失物和拾物，单独取失物列表计算地点名次。
    const [stats,lost] = await Promise.all([request('/stats',{signal}),allItems({type:'lost'},signal)]);
    stats.lostLocations=Object.create(null);
    for (const row of lost) stats.lostLocations[row.location]=(stats.lostLocations[row.location]||0)+1;
    result.stats=stats;
  }
  return result;
}

// 写入只在收到服务端成功响应后切换页面；断网时不自动重放提交。
async function saveItem(values,original) {
  const data={...values};
  if (!original) {
    for (const key of Object.keys(data)) if (data[key]==='') delete data[key];
    return normalize(await request('/items',{method:'POST',body:data}));
  }
  if (!owner(original)) throw Error('只能修改本人发布的登记');
  // PATCH 没有将时间字符串转为 BSON Date，避免把字符串写入日期字段。
  delete data.incident_date;
  delete data.type;
  for (const key of ['contact_email','contact_phone']) if (!data[key]) delete data[key];
  if (!data.color && original.color) throw Error('现有接口不支持清空颜色，请保留或修改');
  for (const key of Object.keys(data)) {
    if (JSON.stringify(data[key])===JSON.stringify(original[key]??'')) delete data[key];
  }
  if (!Object.keys(data).length) throw Error('尚未修改任何字段');
  return normalize(await request(itemPath(original.item_id),{method:'PATCH',body:data}));
}
function manageItem(row,action) {
  if (!owner(row)) throw Error('只能管理本人发布的登记');
  return request(itemPath(row.item_id),action==='close'?
    {method:'PATCH',body:{status:'closed'}}:{method:'DELETE'});
}
function applyClaim(row,evidence) {
  if (row.type!=='found' || ended(row) || owner(row)) throw Error('该登记不可认领');
  if (evidence.length<5) throw Error('请填写至少 5 个字符的认领证明');
  return request('/claims',{method:'POST',body:{item_id:row.item_id,evidence}});
}
async function decide(c,status) {
  const row = item(c.item_id);
  if (!owner(row) || c.claimant_id===currentUser) throw Error('没有审核权限');
  // 现有 PATCH 在待审条件未命中时也可能返回成功；先刷新核对，再以回读状态为准。
  const [latest,claims]=await Promise.all([readItem(c.item_id),readClaims()]);
  if (!claims.some(r=>r.claim_id===c.claim_id && r.status==='pending')) throw Error('申请状态已变化，请刷新核对');
  if (status==='approved' && ended(latest)) throw Error('登记已结束，不能批准');
  await request('/claims/'+safeId(c.claim_id),{method:'PATCH',body:{status}});
  const saved=(await readClaims()).find(r=>r.claim_id===c.claim_id);
  if (saved?.status!==status) throw Error('审核结果不一致，请刷新核对');
}
