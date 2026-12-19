// 本地绘制的物品示意图，不是照片或接口字段。未知物品使用通用包裹。
const drawings = {
  "折叠伞": `<g transform="rotate(25 120 80)">
<path fill="url(#dark)" d="M36 78Q113 57 204 78Q128 116 36 78"/>
<path d="M120 11v121q-1 22-17 18-9-1-10-12" stroke="#8996ac" fill="none" stroke-width="5" stroke-linecap="round"/>
<path d="M120 115v18q-1 21-17 17-9-1-10-12" stroke="url(#paint)" fill="none" stroke-width="10" stroke-linecap="round"/>
<path d="M122 119q16 9 9 22-17-7-9-22" fill="none" stroke="#378bfe" stroke-width="3"/>
<path fill="url(#paint)" d="M34 79Q47 23 120 16Q194 23 206 79Q188 68 171 79Q117 64 73 79Q54 69 34 79"/>
<path fill="url(#shine)" d="M72 80Q75 35 120 16Q160 30 171 80Q119 64 72 80"/>
<path fill="url(#dark)" d="M120 16Q195 23 206 79Q191 68 171 79Q165 35 120 16"/>
<path d="M73 80Q75 36 120 16Q162 32 171 80M119 16Q56 28 34 79" stroke="#fff" opacity=".25" fill="none"/>
<path stroke="url(#dark)" d="M35 78v3m38-2v3m98-3v3m34-3v3M120 12v5" stroke-linecap="round" stroke-width="3"/></g>`,
  "蓝牙耳机": `<g transform="rotate(-12 118 83)">
<rect x="54" y="20" width="133" height="80" rx="38" fill="url(#paint)"/>
<rect x="57" y="27" width="127" height="69" rx="35" fill="url(#shine)"/>
<ellipse cx="120" cy="64" rx="59" ry="27" fill="url(#dark)"/>
<ellipse cx="119" cy="92" rx="68" ry="22" fill="url(#dark)"/>
<g id="bud" transform="rotate(-10 93 76)">
<rect x="83" y="57" width="18" height="53" rx="9" fill="url(#gloss)"/>
<rect x="89" y="43" width="25" height="24" rx="10" fill="url(#metal)"/>
<path d="M99 74Q106 67 103 46Q100 32 82 36Q65 38 66 55Q66 72 85 76Z" fill="url(#gloss)"/>
<ellipse cx="78" cy="52" rx="5" ry="9" fill="#343541" transform="rotate(29 78 52)"/>
<path d="M89 64v6" stroke="#43495a" stroke-width="3" stroke-linecap="round"/></g>
<use xlink:href="#bud" transform="translate(240) scale(-1 1)"/>
<path d="M51 88Q115 99 188 88L184 114Q181 147 152 148H88Q55 146 53 115Z" fill="url(#paint)"/>
<path d="M52 88Q116 98 188 88" stroke="#fffcf5" stroke-opacity=".71" fill="none" stroke-width="3"/>
<path fill="#ffe29b" d="m120 105 4 8 9 2-6 6 1 9-8-4-8 4 1-9-6-6 9-2Z"/><circle cx="120" cy="99" r="2" fill="#64fadd"/></g>`,
  "校园卡": `<g transform="rotate(-15 120 90)"><path d="M94 12q18 58 43 0" stroke="url(#paint)" stroke-width="14" fill="none"/>
<rect x="110" y="31" width="14" height="17" rx="4" fill="url(#metal)"/>
<rect x="38" y="42" width="164" height="103" rx="11" fill="url(#dark)"/>
<rect x="38" y="38" width="164" height="103" rx="11" fill="url(#paint)"/>
<rect x="41" y="63" width="158" height="66" rx="5" fill="url(#gloss)"/>
<path d="M56 75h40v44H56z" fill="#d2e6ff"/><circle cx="76" cy="91" r="10" fill="#819fdb"/><path d="M59 119q16-33 34 0" fill="#819fdb"/>
<path d="M112 81h68m-68 14h41m-41 14h54" stroke="#a4bad9" stroke-width="5"/>
<text x="54" y="56" fill="#fff" font-family="Arial" font-weight="bold" font-size="11">CAMPUS CARD</text></g>`,
  "数据库原理教材": `<g transform="rotate(17 120 80)">
<rect x="68" y="19" width="104" height="133" rx="8" fill="url(#dark)"/><rect x="73" y="19" width="97" height="128" rx="6" fill="url(#gloss)"/><rect x="66" y="12" width="104" height="125" rx="7" fill="url(#paint)"/><path d="M77 14v123" stroke="#fff" opacity=".34" stroke-width="3"/>
<text x="90" y="45" font-family="Microsoft YaHei" fill="white" font-size="14" font-weight="bold">数据库原理</text>
<g fill="#fff" opacity=".8"><ellipse cx="120" cy="70" rx="20" ry="6"/><path id="disk" d="M100 74q20 10 40 0v10q-20 10-40 0Z"/><use xlink:href="#disk" y="13"/><use xlink:href="#disk" y="26"/></g></g>`,
  "英语词典": `<g transform="translate(121 80) rotate(14) skewX(-7) translate(-121 -80)">
<rect x="64" y="23" width="114" height="127" rx="8" fill="url(#dark)"/>
<rect x="70" y="20" width="105" height="126" rx="6" fill="url(#gloss)"/>
<path d="M75 138h99m-96 5h93" stroke="#afafc8"/><path d="M140 135h16v22l-8-6-8 6" fill="#ffad40"/>
<path d="M65 143V24q0-11 11-11h102v121H77q-10 0-12 9Z" fill="url(#paint)"/>
<path d="M77 14v118" stroke="#0f2566" stroke-opacity=".3" stroke-width="4"/><path d="M81 14v118" stroke="#fff" stroke-opacity=".3"/>
<path d="M88 31h81m-81 79h81" stroke="#ffe29c" stroke-width="2"/>
<g text-anchor="middle" font-weight="bold"><text fill="#fff" font-family="Georgia" font-size="36" x="127" y="70">Aa</text><text font-size="14" letter-spacing="2" fill="#ffe8b4" x="128" y="95" font-family="Microsoft YaHei">英语词典</text></g></g>`,
  "保温杯": `<g transform="rotate(14 120 80)"><path d="M145 39q34 46 2 71" stroke="url(#dark)" stroke-width="7" fill="none"/>
<rect x="87" y="29" width="66" height="122" rx="16" fill="url(#cylinder)"/>
<ellipse cx="120" cy="144" rx="30" ry="7" fill="url(#dark)" opacity=".25"/>
<rect x="87" y="37" width="66" height="12" rx="4" fill="url(#metal)"/>
<rect x="86" y="15" width="68" height="28" rx="8" fill="url(#cylinder)"/>
<ellipse cx="120" cy="17" rx="31" ry="6" fill="url(#shine)"/>
<rect x="92" y="53" width="8" height="79" rx="4" fill="#fff" opacity=".3"/>
<path d="M120 87q-20 23 0 23t0-23Z" fill="#fff" opacity=".82"/></g>`,
  "钥匙串": `<g transform="rotate(36 120 80)">
<g id="key"><rect x="111" y="65" width="18" height="85" rx="5" fill="url(#metal)"/>
<path fill="#8f9cad" d="M123 102h17v10h-4v8h-6v10h8v12h-15Z"/>
<rect x="97" y="51" width="45" height="48" rx="13" fill="url(#paint)"/>
<circle cx="119" cy="65" r="6" fill="#485265"/></g><use xlink:href="#key" transform="rotate(-36 119 54)"/>
<circle cx="152" cy="64" r="21" stroke="#efae4a" stroke-width="4" fill="#ffc75d"/>
<circle cx="118" cy="39" r="27" stroke="url(#metal)" stroke-width="9" fill="none"/></g>`,
  "运动外套": `<g transform="rotate(-8 120 85)"><path fill="url(#dark)" d="M91 26Q80 7 120 8t30 18l-30 37Z"/><path fill="url(#paint)" d="m92 22-34 18-21 82 25 8 17-49-5 65h92l-5-65 17 49 25-8-21-82-33-18-29 26Z"/><path d="M120 48v99m-77-26 19 5m115 0 21-6m-88-22-27 20m49-20 27 20" fill="none" stroke="#fff" stroke-width="4"/><path d="M133 61h17v11h-17z" fill="#ffd382"/></g>`,
  "帆布袋": `<g transform="rotate(-8 120 80)"><path d="M90 58q2-88 53-24l4 22M103 60q0-88 55-25l4 22" fill="none" stroke="url(#paint)" stroke-width="9"/>
<path d="M53 49h137l-12 100H64Z" fill="url(#paint)"/><path d="M61 58h120m-42-6 2 12M99 52v12" stroke="#fff" stroke-width="2" opacity=".7"/>
<path d="m87 95 33-19 33 19Zm0 28h66M98 99v24m15-24v24m15-24v24m15-24v24" stroke="#fff7de" stroke-width="5" fill="#fff7de"/></g>`,
  "科学计算器": `<g transform="rotate(17 120 80)"><rect x="72" y="10" width="96" height="143" rx="11" fill="url(#dark)"/><rect x="70" y="7" width="96" height="139" rx="11" fill="url(#paint)"/>
<rect x="79" y="20" width="78" height="30" rx="4" fill="#d4e6dc"/>
<text x="88" y="42" fill="#424952" font-family="monospace" font-size="18">3.1416</text>
<rect x="79" y="60" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="99" y="60" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="119" y="60" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="139" y="60" width="16" height="11" rx="3" fill="#ffbf65"/><rect x="79" y="76" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="99" y="76" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="119" y="76" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="139" y="76" width="16" height="11" rx="3" fill="#ffbf65"/><rect x="79" y="92" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="99" y="92" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="119" y="92" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="139" y="92" width="16" height="11" rx="3" fill="#ffbf65"/><rect x="79" y="108" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="99" y="108" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="119" y="108" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="139" y="108" width="16" height="11" rx="3" fill="#ffbf65"/><rect x="79" y="124" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="99" y="124" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="119" y="124" width="16" height="11" rx="3" fill="#f4f8ff"/><rect x="139" y="124" width="16" height="11" rx="3" fill="#ffbf65"/></g>`,
  "笔袋": `<g transform="rotate(-19 120 80)"><rect x="41" y="47" width="170" height="81" rx="21" fill="url(#dark)"/><rect x="34" y="44" width="162" height="82" rx="20" fill="url(#paint)"/><path d="M35 68h160" stroke="#c0d1db" stroke-dasharray="2 1" stroke-width="4"/><path d="M60 67q-3 35-17 29Z" stroke="#ffd35e" fill="none" stroke-width="4"/><rect x="104" y="85" width="51" height="22" rx="3" fill="#fff8db"/><path d="M114 96h30" stroke="#bb9560" stroke-width="3"/></g>`,
  "移动硬盘": `<g transform="rotate(-26 120 80)"><path d="M113 18c0-29 110-5 87 49" stroke="#464f65" fill="none" stroke-width="8"/><rect x="63" y="18" width="115" height="135" rx="16" fill="url(#dark)"/><rect x="63" y="12" width="112" height="131" rx="13" fill="url(#paint)"/><circle cx="157" cy="29" r="4" fill="#64eeff"/><path d="M80 95h78m-78 8h78m-78 8h78m-78 8h78" stroke="#fff" opacity=".28" stroke-width="4"/></g>`,
  "其他": `<path fill="url(#paint)" d="m47 47 73-32 73 32v74l-73 32-73-32Z"/><path fill="url(#dark)" d="m120 80 73-33v74l-73 32Z"/><path fill="url(#shine)" d="m47 47 73-32 73 32-73 33Z"/><path d="m89 29 68 33v26" fill="none" stroke="#ffdf93" stroke-width="15"/>`,
};
const paints = {
  黑色: ['#616d83','#303a50','#131b2a'], 白色: ['#ffffff','#edf3f9','#9cacbf'],
  蓝色: ['#65b9ff','#327cea','#1c4299'], 深蓝色: ['#608cdb','#2154a3','#142f69'],
  银色: ['#fcfcff','#adb4c1','#596680'], 紫色: ['#dbc6ff','#a080ee','#7048b9'],
  红色: ['#ffb48d','#e05a52','#aa3534'], 棕色: ['#f5c994','#b06d47','#5c3428'],
  灰色: ['#b3c1d3','#7e91ad','#404961'], 绿色: ['#8ad4a5','#229c77','#145861'],
  米色: ['#f9e7c8','#dfbd8a','#85654b']
};
function artwork(item) {
  const kind = Object.keys(drawings).find(k => item.item_name.includes(k)) || '其他';
  const color = Object.hasOwn(paints, item.color) ? item.color : '蓝色';
  const [light, base, dark] = paints[color];
  const bg = {折叠伞:'#e4efff',蓝牙耳机:'#ffefde',英语词典:'#dcf5ef',保温杯:'#eee8ff',
    帆布袋:'#ffeedf',科学计算器:'#e6eeff',移动硬盘:'#f4ebdf',钥匙串:'#fff3d8',
    校园卡:'#def6f7',运动外套:'#e6effc',笔袋:'#e3f3ff',数据库原理教材:'#e1f6ed'}[kind] || '#e8efff';
  const gradients = {
    paint:[light,base,dark], dark:[base,dark], shine:[light,base],
    cylinder:[base,light,base,dark], gloss:['#fff','#fff','#d1d7e2'],
    metal:['#80899e','#fafbff','#b6becb','#697288']
  };
  const defs = Object.entries(gradients).map(([id, colors]) =>
    `<linearGradient id="${id}" x2=".8" y2="${id==='cylinder' || id==='metal'?0:1}">${colors.map((c,i) =>
      `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('');
  const id = 'art'+(++artwork.seq)+'-';
  const svg = `<defs>${defs}</defs>${drawings[kind]}`.replaceAll('id="','id="'+id).replaceAll('url(#','url(#'+id).replaceAll('href="#','href="#'+id);
  return `<div class="art" style="--paper:${bg}"><svg viewBox="0 0 240 170" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true">${svg}</svg></div>`;
}
artwork.seq = 0;
