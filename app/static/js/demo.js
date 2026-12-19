// 所有数据入口集中在这里。仅维护本页内存副本，刷新页面即可恢复原样。
// 对接时改为读取服务端结果；不要把本地演示数据、身份或打分规则当成后端逻辑。
const demo = structuredClone(SAMPLE);
let currentUser = 'DEMO-U01';
const user = id => demo.users.find(row => row.user_id === id);
const item = id => demo.items.find(row => row.item_id === id);
const claim = id => demo.claims.find(row => row.claim_id === id);
const owner = row => row?.reported_by === currentUser;
const ended = row => ['closed','resolved'].includes(row.status);
const byDate = key => (a,b) => Date.parse(b[key]) - Date.parse(a[key]);
const now = () => new Date().toISOString();

// 待对接 GET /api/items，列表只取当前页。服务端会按登记时间倒序。
function listItems({keyword,type,category,location,status,page,page_size}) {
  const matches = demo.items.filter(r =>
    (!type || r.type === type) && (!category || r.category === category) &&
    (!location || r.location === location) && (!status || r.status === status) &&
    [r.item_name,r.description,...r.tags].some(s => s.toLowerCase().includes(keyword.toLowerCase())));
  matches.sort(byDate('date_reported'));
  return {total:matches.length, items:matches.slice((page-1)*page_size,page*page_size)};
}

// 待对接 GET /api/items/{item_id}。公开详情没有电话或邮箱，编辑时不能依赖它们回填。
// 待对接 POST /api/items 与 PATCH /api/items/{item_id}，实际编号、状态和用户由后端生成。
let nextItem = 49;
function saveItem(values, original) {
  if (original) {
    if (!owner(original)) throw Error('只能修改本人发布的登记');
    if (['category','color','location','incident_date'].some(k => values[k] !== original[k])) {
      changed.add(original.item_id);
    }
    Object.assign(original,values);
    return original;
  }
  const row = {...values, item_id:'ITEM-'+new Date().getFullYear()+'-'+String(nextItem++).padStart(3,'0'),
    status:'open', date_reported:now(), reported_by:currentUser};
  demo.items.push(row);
  return row;
}

// 待对接 PATCH 仅传 status:closed；DELETE 冲突时保留记录，提示改为关闭。
function manageItem(row, action) {
  if (!owner(row)) throw Error('只能管理本人发布的登记');
  if (action === 'close') {
    row.status = 'closed';
  } else if (action === 'delete') {
    if (['matched','resolved'].includes(row.status) || row.matched_item_id || demo.claims.some(c=>c.item_id===row.item_id))
      throw Error('该登记已有匹配或认领申请，不能删除');
    demo.items.splice(demo.items.indexOf(row),1);
  }
}

// 预制双向样例：[失物编号尾数, 拾物编号尾数, 样例分数, 原因文案]。
// 只展示预存结果，无评分算法。缺少样例、关键字段变动或候选结束时不再展示旧结果。
const same = ['地点相同','颜色相同','拾取时间在丢失后 24 小时内'];
const place = ['地点相同'];
const presets = [
  [1,2,100,same],[25,26,100,same],[35,36,100,same],[1,26,0,[]],[1,36,0,[]],[25,36,0,[]],
  [27,28,100,same],[37,38,100,same],[45,46,100,same],[27,38,0,[]],[27,46,0,[]],[37,46,0,[]],
  [23,24,100,same],[31,32,100,same],[47,48,100,same],[23,32,0,[]],[23,48,0,[]],[31,48,0,[]],
  [15,16,100,same],[39,40,100,same],[43,44,100,same],[15,44,40,place],[15,40,0,[]],[39,44,0,[]],
  [9,10,100,same],[41,42,100,same]
];
const changed = new Set();
const sampleID = n => 'DEMO-I'+String(n).padStart(3,'0');
// 待对接 GET /api/items/{item_id}/matches。对比所需的颜色、时间等另取详情。
function matchRows(row) {
  if (!row || changed.has(row.item_id)) return [];
  const rows = [];
  for (const [lost,found,score,reasons] of presets) {
    const pair = [sampleID(lost),sampleID(found)];
    if (!pair.includes(row.item_id)) continue;
    const id = pair.find(id => id !== row.item_id);
    if (item(id)?.status === 'open' && !changed.has(id)) rows.push({item_id:id,score,reasons});
  }
  return rows.sort((a,b)=>b.score-a.score || a.item_id.localeCompare(b.item_id));
}

// 待对接 GET /api/claims。当前接口缺少 claimant_id 和 evidence，详见清单。
function myClaims(incoming) {
  return demo.claims.filter(c => incoming ? owner(item(c.item_id)) : c.claimant_id === currentUser)
    .sort(byDate('created_at'));
}
// 待对接 POST /api/claims，只传 item_id 和 evidence。认领人、时间与状态由服务端填写。
let nextClaim = 13;
function applyClaim(row,evidence) {
  if (row.type !== 'found' || ended(row) || owner(row)) throw Error('该登记不可认领');
  if (evidence.length < 5) throw Error('请填写至少 5 个字符的认领证明');
  demo.claims.push({claim_id:'CLAIM-'+new Date().getFullYear()+'-'+String(nextClaim++).padStart(3,'0'),
    item_id:row.item_id, evidence, claimant_id:currentUser, status:'pending', created_at:now()});
}
// 待对接 PATCH /api/claims/{claim_id}；成功后重新读取申请和相关物品，不追加物品写入。
function decide(c,status) {
  const row = item(c.item_id);
  if (!owner(row) || c.claimant_id === currentUser) throw Error('没有审核权限');
  if (c.status !== 'pending') throw Error('该申请已处理');
  if (status === 'approved') {
    if (ended(row) || demo.claims.some(other=>other.item_id===row.item_id && other.status==='approved'))
      throw Error('物品已结束或已有申请通过');
    row.status = 'resolved';
    const related = item(row.matched_item_id);
    if (related) related.status = 'resolved';
  }
  Object.assign(c,{status,reviewed_at:now(),reviewer_id:currentUser});
}

// 待对接 GET /api/stats；成功数按 approved，不按 resolved。仅失物地点需另取失物列表。
function summary() {
  const count = (rows,key) => rows.reduce((acc,r) => {
    acc[r[key]] = (acc[r[key]] || 0)+1;
    return acc;
  },{});
  return {total_reports:demo.items.length, by_type:count(demo.items,'type'),
    by_category:count(demo.items,'category'), by_status:count(demo.items,'status'),
    claims_by_status:count(demo.claims,'status'),
    lostLocations:count(demo.items.filter(r=>r.type==='lost'),'location')};
}
