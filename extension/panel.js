(() => {
'use strict'
const VERSION='1.4.0'
const here = () => location.origin==='https://dkmh.ptit.edu.vn' && /^\/course-registration\/?$/.test(location.pathname)
if (!here()) return
const existing=document.querySelector('#ptit-fast')
if(existing?.dataset.version===VERSION)return
existing?.remove()
const host=document.createElement('div')
host.id='ptit-fast';host.dataset.version=VERSION
const root=host.attachShadow({mode:'open'})
document.body.append(host)
// Cổng có thể dựng lại phần thân trang khi chuyển màn hình.
const observer=new MutationObserver(()=>{
 if(!chrome.runtime?.id||(!host.isConnected&&document.querySelector('#ptit-fast'))){
  observer.disconnect();return
 }
 if(host.hidden===here())host.hidden=!here()
 if(here()&&!host.isConnected&&document.body)document.body.append(host)
})
observer.observe(document.documentElement,{childList:true,subtree:true})
root.innerHTML=`<style>
:host{all:initial;position:fixed;z-index:2147483600;bottom:14px;right:16px;font:14px/1.45 "Segoe UI",sans-serif;color:#192f47;color-scheme:light}
*{box-sizing:border-box}button,select{font:inherit;font-weight:600;cursor:pointer;border:1px solid #ccd6e1;border-radius:8px;background:white;color:#183753;padding:6px 10px}
button:hover{filter:brightness(.94)}button:disabled{cursor:wait;opacity:.65}
#open,#apply{background:#af1824;color:white;border:0;padding:10px 16px}
#open,article{box-shadow:0 8px 40px #08274938}
article{background:white;width:min(640px,95vw);max-height:90vh;overflow:auto;border:1px solid #dadfe7;padding:16px;border-radius:16px}
[hidden]{display:none!important}header,footer,.row,.field-head{display:flex;align-items:center;gap:8px}
header{margin-bottom:10px}header strong{font-size:17px;margin-right:auto}
.field-head{justify-content:space-between;margin-bottom:4px}.field-head button{font-size:12px;padding:4px 9px}
.row{border-top:1px solid #e6ebf1;padding:6px 0;flex-wrap:wrap}
.row b{font:700 14px monospace;border-left:5px solid var(--dot);padding-left:6px}
.row span{flex:1;min-width:105px}small{font-size:12px;color:#496078}
.row button{font-size:12px}svg{display:block;width:100%}summary{cursor:pointer;font-weight:600;padding:6px 0}
#status{padding:9px;background:#eef4fa;border-radius:8px;margin:9px 0;overflow-wrap:anywhere}
footer{justify-content:space-between;flex-wrap:wrap}
nav{display:flex;gap:8px}nav button{flex:1;font-size:15px}nav button[aria-pressed=true]{background:#a31623;color:white;border-color:#a31623}nav button small{color:inherit;font-weight:400;margin-left:6px}
#codes{font:14px monospace;width:100%;margin:0 0 8px;padding:9px;border:1px solid #bdccdf;border-radius:7px}
#detected{display:flex;flex-wrap:wrap;gap:6px;max-height:112px;overflow:auto;margin:0 0 10px;padding:6px;background:#f7fafe;border:1px solid #dde6f0;border-radius:8px}
.chip{display:inline-flex;align-items:center;gap:5px;font-size:12px;padding:3px 8px;border:1px solid #ccd6e1;border-radius:999px;background:white;cursor:pointer;max-width:100%}
.chip input{margin:0;cursor:pointer}.chip b{font-family:monospace}.chip span{max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#496078}
.chip[data-picked]{border-color:#af1824;background:#fff4f5}
footer{margin-top:10px}.row small{max-width:160px}#stop{margin-bottom:6px}
#saved{margin-top:8px;color:#496078}#saved button{padding:3px 10px;margin-left:6px;font-size:13px}
#choices label{display:grid;grid-template-columns:96px 1fr;align-items:center;margin-bottom:6px;font-weight:600}
#choices select{min-width:0;width:100%;font-size:13px}
#update{font-size:12px;padding:4px 9px}
#updateBar{font-size:12.5px;padding:7px 10px;border-radius:8px;margin:0 0 8px;background:#f4f8fc;border:1px solid #d5e2f0;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#updateBar[data-new]{background:#fff5f5;border-color:#ebb8be;color:#8e1823}
#updateBar a{color:#af1824;font-weight:700;text-decoration:none}
#updateBar a:hover{text-decoration:underline}
#status[data-error]{color:#95222c;background:#fff0f1}
</style>
<button id="open">Xếp lịch · PTIT</button>
<article hidden><header><strong id="title">Xếp lịch · PTIT</strong><button type="button" id="update" title="Kiểm tra phiên bản mới trên GitHub">Cập nhật</button><button id="close" aria-label="Thu gọn">×</button></header>
<div id="updateBar" hidden></div>
<div class="field-head"><label for="codes">Mã môn học</label><button type="button" id="detect">Tự nhận môn trên cổng</button></div>
<input id="codes" spellcheck="false" value="" placeholder="Bấm Tự nhận môn hoặc nhập 1–12 mã môn cách nhau dấu cách">
<div id="detected" hidden></div>
<nav><button id="am">Chỉ sáng <small>1–6</small></button><button id="pm">Chỉ chiều <small>7–12</small></button><button id="manual">Tự tạo</button></nav>
<div id="saved" hidden>Lịch đã lưu <button hidden id="saved1">Sáng</button><button hidden id="saved7">Chiều</button><button hidden id="saved0">Tự tạo</button></div>
<div role="status" id="status">Bấm Tự nhận môn hoặc nhập mã môn rồi chọn buổi để ghép lịch.</div>
<button id="stop" hidden>Dừng</button>
<div id="choices"></div><section hidden><header><strong id="total"></strong><select aria-label="Chọn lịch"></select></header>
<div id="list"></div><details open><summary></summary><div id="grid"></div></details>
<small id="extra"></small>
<footer><small>Chỉ tích ô. Bạn tự kiểm tra và gửi đăng ký.</small><button id="apply">Tích nhóm</button></footer></section></article>`
const $=s=>root.querySelector(s), select=$('section select')
const {parse,solve}=globalThis.ptitEngine
const colors=['#9339b8','#d96608','#bc2352','#00826c','#2461bd','#455660','#5042aa','#ae6301','#7c344b','#376800','#1783a2','#963800']
const say=(s,error=false)=>{$('#status').textContent=s;$('#status').toggleAttribute('data-error',error)}
const norm=s=>s.normalize('NFC').replace(/\s+/g,' ').trim().toUpperCase()
const locked=()=>norm(document.body.innerText).includes('NGOÀI THỜI GIAN ĐĂNG KÝ')
const normGroup=s=>{const t=norm(s);return /^\d+$/.test(t)?t.padStart(2,'0'):t}
const normSub=s=>{const t=norm(s);if(!t||t==='-'||t==='–'||t==='—'||/^0+$/.test(t))return '';return /^\d+$/.test(t)?t.padStart(2,'0'):t}
const rowKey=r=>r.sub?r.group+'/'+r.sub:r.group
const groupLabel=r=>'N'+r.group+(r.sub?' · Tổ '+r.sub:'')
function detectTerm(){
 const m=norm(document.body.innerText).match(/HỌC KỲ\s*([123]|HÈ|PHỤ)\s*[-–]?\s*NĂM HỌC\s*(\d{4})\s*[-–]\s*(\d{4})/)
 if(!m)return null
 const hk=m[1]==='HÈ'?'he':m[1]==='PHỤ'?'phu':m[1]
 const hkLabel=m[1]==='HÈ'?'HK Hè':m[1]==='PHỤ'?'HK Phụ':'HK'+m[1]
 return {id:`${m[2]}-${m[3]}-hk${hk}`,label:`${hkLabel} ${m[2]}–${m[3]}`}
}
function parseCodes(raw){
 return [...new Set(norm(raw||'').split(/[\s,;]+/).filter(Boolean))]
}
let plans=[],plan=[],busy=false,cancel=false,start=7
let activeTerm=null,storagePrefix='ptit-current-'
const modes={0:'#manual',1:'#am',7:'#pm'}
const saved=new Map()
let current,detectedCourses=[],autoDetectedOnce=false
const fmt=d=>new Date(d*86400000).toISOString().slice(5,10).split('-').reverse().join('/')
const weekday=d=>(d+3)%7
const label=d=>d===6?'CN':'T'+(d+2)
function syncTermHeader(){
 const t=detectTerm()
 if(t){
  activeTerm=t
  $('#title').textContent='Xếp lịch · '+t.label
 }
 return t
}
function clear(){
 plans=[];plan=[];select.replaceChildren()
 $('section').hidden=true
 $('#list').replaceChildren();$('#grid').replaceChildren()
 $('#choices').replaceChildren();select.hidden=false
 for(const id of ['#am','#pm','#manual'])$(id).setAttribute('aria-pressed','false')
}
function draw(){
 plan=plans[select.selectedIndex]
 if(!plan)return
 const cells=new Map(),weekends=new Set()
 $('#list').replaceChildren()
 for(const [i,r] of plan.entries()){
  const days=new Map()
  for(const key of r.slots){
   const d=Math.floor(key/32),day=weekday(d),p=key%32
   cells.set(key,i)
   if(day===6)weekends.add(d)
   if(!days.has(day))days.set(day,new Set())
   days.get(day).add(p)
  }
  const row=document.createElement('div')
  row.className='row'
  row.innerHTML='<b></b><strong></strong><span></span><small></small><button>Tìm</button>'
  const [code,group,name,time,btn]=row.children
  code.style.setProperty('--dot',colors[i%colors.length]);code.textContent=r.code
  group.dataset.group=rowKey(r);group.textContent=groupLabel(r)
  name.textContent=r.name
  time.textContent=[...days].sort(([a],[b])=>a-b).map(([day,set])=>{
   const ps=[...set].sort((a,b)=>a-b)
   return label(day)+' · '+(ps.length>1&&ps.at(-1)-ps[0]===ps.length-1?ps[0]+'–'+ps.at(-1):ps.join(','))
  }).join(' / ')
  btn.dataset.find=r.code;btn.onclick=()=>run(r)
  $('#list').append(row)
 }
 const dates=[...cells.keys()].map(k=>Math.floor(k/32))
 const first=Math.min(...dates),base=first-weekday(first),n=Math.floor((Math.max(...dates)-base)/7)+1
 $('summary').textContent=n+' tuần · '+plan.reduce((sum,r)=>sum+r.tc,0)+' tín chỉ'
 $('#extra').textContent=weekends.size?'Chủ nhật có học ngày '+[...weekends].sort((a,b)=>a-b).map(fmt).join(', '):'Không có buổi Chủ nhật.'
 $('#apply').textContent='Tích '+plan.length+' nhóm'
 const from=start||1,to=start?start+5:Math.max(12,...[...cells.keys()].map(k=>k%32))
 const height=37+(to-from+1)*15
 let svg='<svg viewBox="0 0 720 '+Math.ceil(n/9)*height+'" font-size="11" text-anchor="middle" aria-label="Lịch từng tuần">'
 for(let w=0;w<n;w++){
  const x=22+w%9*77,y=28+Math.floor(w/9)*height
  const date=fmt(base+w*7)
  svg+=`<text x="${x+35}" y="${y-17}">${date}</text><rect x="${x}" y="${y-14}" width="70" height="14" fill="#ae1520"/>`
  for(let d=0;d<7;d++)svg+=`<text x="${x+d*10+5}" y="${y-3}" fill="white">${d+2}</text>`
  for(let p=from;p<=to;p++){
   if(w%9===0)svg+=`<text x="10" y="${y+(p-from)*15+12}">${p}</text>`
   for(let d=0;d<7;d++){
    const day=base+w*7+d,i=cells.get(day*32+p),row=plan[i]
    svg+=`<rect x="${x+d*10}" y="${y+(p-from)*15}" width="10" height="15" stroke="#95b7a4" stroke-width=".55" fill="${row?colors[i%colors.length]:'#fff'}" ${row?'data-slot=""':''}><title>${row?row.code+' · '+groupLabel(row):'Trống'} · ${label(d)} ${fmt(day)} · Tiết ${p}</title></rect>`
   }
  }
 }
 $('#grid').innerHTML=svg+'</svg>'
 $('section').hidden=false
}
function remember(){
 const t=syncTermHeader()
 if(t)storagePrefix='ptit-'+t.id+'-'
 const snapshot=structuredClone({...current,index:select.selectedIndex,termId:current.termId||t?.id||'',termLabel:current.termLabel||t?.label||''})
 saved.set(start,snapshot)
 $('#saved').hidden=false;$('#saved'+start).hidden=false
 try{
  chrome.storage.local.set({[storagePrefix+start]:snapshot,[storagePrefix+'last']:start}).catch(storageError)
 }catch{storageError()}
}
function storageError(){say('Không lưu được trên máy. Giữ trang mở và kiểm tra tiện ích.',true)}
function showAuto(){
 plans=current.indices.map(ids=>ids.map((id,i)=>current.lists[i][id]))
 plans.forEach((_,i)=>select.add(new Option('Lịch '+(i+1),i+1)))
 select.selectedIndex=current.index
 $('#total').textContent=plans.length+' lịch '+(start===1?'sáng':'chiều')+(current.limited?' (đã giới hạn)':'')
 draw()
}
function manualPreview(){
 const used=new Map(),rows=[]
 plan=[];plans=[];$('section').hidden=true
 for(const [i,list] of current.lists.entries()){
  const row=list.find(r=>rowKey(r)===current.groups[i])
  if(!row)continue
  for(const k of row.slots){
   const other=used.get(k)
   if(other)return say('Trùng lịch '+other.code+' '+groupLabel(other)+' và '+row.code+' '+groupLabel(row)+' ngày '+fmt(Math.floor(k/32))+', tiết '+k%32+'. Hãy đổi nhóm.',true)
   used.set(k,row)
  }
  rows.push(row)
 }
 if(rows.length!==current.lists.length)return say('Đã chọn '+rows.length+'/'+current.lists.length+' môn. Chọn đủ nhóm để xem lịch.')
 plans=[rows];select.replaceChildren(new Option('Tự tạo'));select.hidden=true
 $('#total').textContent='Lịch tự tạo'
 draw();say('Đủ '+rows.length+' môn, không trùng tiết. Chưa tích ô nào.')
}
function showManual(){
 current.lists.forEach((list,i)=>{
  const labelEl=document.createElement('label'),pick=document.createElement('select')
  labelEl.textContent=list[0].code
  pick.add(new Option('Chọn nhóm · '+list[0].name,''))
  for(const r of list){
   const times=new Map()
   for(const k of r.slots){
    const day=label(weekday(Math.floor(k/32)))
    if(!times.has(day))times.set(day,new Set())
    times.get(day).add(k%32)
   }
   const when=[...times].map(([day,ps])=>day+' tiết '+[...ps].sort((a,b)=>a-b).join(',')).join(' / ')
   pick.add(new Option(groupLabel(r)+' · '+when,rowKey(r)))
  }
  pick.value=current.groups[i]
  pick.onchange=()=>{
   current.groups[i]=pick.value
   manualPreview()
   if(current.groups.every(Boolean)&&!plan.length)return
   if(plan.length||!saved.get(0)?.groups.every(Boolean))remember()
   else say($('#status').textContent+' Vẫn giữ lịch đủ môn đã lưu.')
  }
  labelEl.append(pick);$('#choices').append(labelEl)
 })
 manualPreview()
}
function syncDetectedChips(){
 const chosen=new Set(parseCodes($('#codes').value))
 for(const chip of $('#detected').querySelectorAll('.chip')){
  const box=chip.querySelector('input')
  box.checked=chosen.has(box.value)
  chip.toggleAttribute('data-picked',box.checked)
 }
}
function renderDetected(){
 const box=$('#detected')
 box.replaceChildren()
 if(!detectedCourses.length){box.hidden=true;return}
 const chosen=new Set(parseCodes($('#codes').value))
 for(const c of detectedCourses){
  const el=document.createElement('label')
  el.className='chip'
  el.title=c.code+' · '+c.name+(Number.isFinite(c.tc)?' ('+c.tc+' TC)':'')
  const cb=document.createElement('input')
  cb.type='checkbox';cb.value=c.code;cb.checked=chosen.has(c.code)
  el.toggleAttribute('data-picked',cb.checked)
  cb.onchange=()=>{
   const next=new Set(parseCodes($('#codes').value))
   if(cb.checked){
    if(next.size>=12){cb.checked=false;return say('Tối đa 12 mã môn cho mỗi lần ghép lịch.',true)}
    next.add(c.code)
   }else next.delete(c.code)
   $('#codes').value=[...next].join(' ')
   clear()
   syncDetectedChips()
   say(next.size?'Đã chọn '+next.size+' môn. Chọn buổi để ghép lịch.':'Chọn 1–12 môn rồi bấm Chỉ sáng, Chỉ chiều hoặc Tự tạo.')
  }
  const b=document.createElement('b');b.textContent=c.code
  const sp=document.createElement('span');sp.textContent=c.name+(c.checked?' · đã tích':'')
  el.append(cb,b,sp)
  box.append(el)
 }
 box.hidden=false
}
function restore(mode){
 clear();start=mode;current=structuredClone(saved.get(mode))
 $('#codes').value=current.lists.map(list=>list[0].code).join(' ')
 syncDetectedChips()
 $(modes[start]).setAttribute('aria-pressed','true')
 if(start)showAuto();else showManual()
 say('Đã mở bản lưu. Số chỗ có thể thay đổi. '+(start?'Chưa tích ô nào.':$('#status').textContent))
}
for(const mode of [0,1,7])$('#saved'+mode).onclick=()=>{if(!busy){restore(mode);remember()}}
async function loadSavedForTerm(){
 const t=syncTermHeader()
 const nextPrefix=t?'ptit-'+t.id+'-':'ptit-current-'
 if(nextPrefix===storagePrefix&&saved.size)return
 storagePrefix=nextPrefix
 saved.clear()
 $('#saved').hidden=true
 for(const mode of [0,1,7])$('#saved'+mode).hidden=true
 const data=await chrome.storage.local.get([0,1,7,'last'].map(id=>storagePrefix+id))
 for(const mode of [0,1,7])if(data[storagePrefix+mode]){
  saved.set(mode,data[storagePrefix+mode]);$('#saved'+mode).hidden=false;$('#saved').hidden=false
 }
 if(saved.has(data[storagePrefix+'last']))restore(data[storagePrefix+'last'])
}
async function init(){
 $('#open').disabled=true;host.dataset.loading='true'
 try{
  await loadSavedForTerm()
 }catch{clear();say('Không đọc được bản lưu. Bạn vẫn có thể tạo lịch mới.',true)}
 finally{$('#open').disabled=false;delete host.dataset.loading}
}
init()
select.onchange=()=>{draw();say('Đang xem '+select.selectedOptions[0].text+' · Chưa thay đổi ô chọn.');remember()}
$('#manual').onclick=()=>generate(0)
$('#open').onclick=async()=>{
 $('article').hidden=false;$('#open').hidden=true
 await loadSavedForTerm().catch(()=>{})
 if(!busy&&!autoDetectedOnce&&!$('#codes').value.trim()&&!saved.size){
  const found=await detectCourses(true)
  if(found.length)autoDetectedOnce=true
 }
}
$('#codes').oninput=()=>{clear();syncDetectedChips();say('Chọn buổi để tạo lịch mới.')}
$('#detect').onclick=()=>detectCourses(false)
$('#am').onclick=()=>generate(1)
$('#pm').onclick=()=>generate(7)
$('#close').onclick=()=>{$('article').hidden=true;$('#open').hidden=false}
$('#update').onclick=async()=>{
 const btn=$('#update'),bar=$('#updateBar')
 btn.disabled=true;bar.hidden=false;bar.removeAttribute('data-new')
 bar.textContent='Đang kiểm tra cập nhật trên GitHub (v'+VERSION+')…'
 try{
  const res=await chrome.runtime.sendMessage({type:'ptit-check-update'})
  bar.replaceChildren()
  const span=document.createElement('span')
  const links=document.createElement('span')
  const makeLink=(href,text)=>{
   const a=document.createElement('a')
   a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text
   return a
  }
  if(!res?.ok){
   span.textContent='Không kiểm tra được bản mới ('+(res?.error||'lỗi mạng')+').'
   links.append(makeLink(res?.releaseUrl||'https://github.com/Section0167/ptit-auto-scheduler/releases/latest','Mở GitHub Releases'))
  }else if(res.hasUpdate){
   bar.setAttribute('data-new','')
   span.textContent='Có bản mới v'+res.latest+' (hiện tại v'+res.current+').'
   if(res.downloadUrl){
    links.append(makeLink(res.downloadUrl,'Tải ZIP'),' · ')
   }
   links.append(makeLink(res.releaseUrl,'Xem Release'))
  }else{
   span.textContent='Đang dùng bản mới nhất (v'+res.current+').'
   links.append(makeLink(res.releaseUrl,'GitHub'))
  }
  bar.append(span,links)
 }catch(e){
  bar.textContent='Không kiểm tra được cập nhật: '+(e?.message||'lỗi tiện ích')
 }finally{btn.disabled=false}
}
$('#stop').onclick=()=>{cancel=true}
$('#apply').onclick=()=>run()

const wait=ms=>new Promise(r=>setTimeout(r,ms))
function check(ok,msg){if(!ok)throw Error(msg)}
function guard(apply){
 check(!cancel&&here()&&host.isConnected,'Đã dừng.')
 if(!apply)return
 check(!locked(),'Cổng đang khóa, ngoài thời gian đăng ký.')
 const liveTerm=syncTermHeader()
 check(liveTerm,'Không nhận diện được học kỳ trên cổng.')
 if(current?.termId){
  check(liveTerm.id===current.termId,'Sai học kỳ ('+liveTerm.label+' khác bản đã xếp '+(current.termLabel||current.termId)+'). Hãy tạo lại lịch.')
 }
 check(!document.querySelector('[role=dialog]:not([aria-hidden=true]),dialog[open]'),'Kiểm tra hộp thoại của cổng.')
}
const visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'
function table(){
 const heads=['MÃ MH','NHÓM','CÒN LẠI','THỜI KHÓA BIỂU']
 const matches=[]
 for(const t of document.querySelectorAll('table')){
  if(!visible(t))continue
  for(const tr of [...t.rows].slice(0,4)){
   const labels=[...tr.cells].map(c=>norm(c.innerText))
   const ids=heads.map(h=>labels.findIndex(l=>l.startsWith(h)))
   if(ids.includes(-1))continue
   const filter=[...t.rows].slice(0,5).map(r=>r.cells[ids[0]]?.querySelector('input:not([type=checkbox])')).find(visible)
   if(filter){
    const subIdx=labels.findIndex(l=>l==='TỔ'||l.startsWith('TỔ '))
    matches.push({t,filter,ids,subIdx,labels})
   }
  }
 }
 if(!matches.length){
  // Một số giao diện tách phần tiêu đề và các hàng thành các khối riêng.
  const controls=[...document.querySelectorAll('button,[role=button],th,[role=columnheader]')]
    .filter(el=>visible(el)&&norm(el.innerText).startsWith('MÃ MH'))
  for(const control of controls){
   let scope=control.parentElement
   while(scope&&scope!==document.body){
    const inputs=[...scope.querySelectorAll('input:not([type=checkbox]):not([type=hidden])')].filter(visible)
    if(inputs.length>=10&&heads.every(h=>norm(scope.innerText).includes(h))){
     let grid=scope
     while(grid.parentElement&&grid.parentElement!==document.body&&!grid.querySelector('input[type=checkbox]')&&
      grid.parentElement.querySelectorAll('input:not([type=checkbox]):not([type=hidden])').length===inputs.length)grid=grid.parentElement
     matches.push({scope:grid,filter:inputs[0],colCount:inputs.length+1})
     break
    }
    scope=scope.parentElement
   }
  }
 }
 check(matches.length===1,'Không nhận diện được bảng. Mở Chọn môn và hiển thị các cột mặc định.')
 return matches[0]
}
function gridRows(scope,colCount){
 const expected=colCount||12
 const out=[]
 for(const box of scope.querySelectorAll('input[type=checkbox]')){
  let tr=box.parentElement
  while(tr&&tr!==scope){
   const cells=[...tr.children].filter(visible)
   if(cells.length===expected&&cells[0].contains(box)){
    out.push({tr,box,cells})
    break
   }
   tr=tr.parentElement
  }
 }
 return out
}
function gridRow(source,r){
 const rows=[]
 for(const {tr,box,cells} of gridRows(source.scope,source.colCount)){
  if(norm(cells[1].innerText)!==r.code)continue
  rows.push({tr,box,group:normGroup(cells[3].innerText),sub:normSub(cells[4]?.innerText||''),
   seats:cells[8].innerText.trim(),time:norm(cells[11].innerText)})
 }
 const targetKey=rowKey(r)
 const found=rows.filter(x=>rowKey(x)===targetKey)
 check(found.length<2,'Trùng dòng mã và nhóm.')
 return found.length?{...found[0],other:rows.some(x=>rowKey(x)!==targetKey&&x.box.checked)}:null
}
function locate(r){
 const source=table()
 if(source.scope)return gridRow(source,r)
 const {t,ids:[m,g,left,time],subIdx}=source
 const rows=[...t.rows].filter(tr=>visible(tr)&&norm(tr.cells[m]?.innerText||'')===r.code)
 const targetKey=rowKey(r)
 const found=rows.filter(tr=>{
  const gp=normGroup(tr.cells[g]?.innerText||'')
  const sb=subIdx>=0?normSub(tr.cells[subIdx]?.innerText||''):''
  return (sb?gp+'/'+sb:gp)===targetKey
 })
 check(found.length<2,'Trùng dòng mã và nhóm.')
 if(!found.length)return null
 const tr=found[0],box=tr.querySelector('input[type=checkbox]')
 const other=rows.some(x=>x!==tr&&x.querySelector('input[type=checkbox]:checked'))
 return {tr,box,other,seats:tr.cells[left]?.innerText.trim(),time:norm(tr.cells[time]?.innerText||'')}
}
function validate(r,item){
 check(item,'Không tìm thấy nhóm.')
 const {box,other,seats,time}=item
 check(!other,'Đã chọn nhóm khác của môn này.')
 check(box,'Thiếu ô chọn.')
 let fresh
 try{fresh=parse(time)}catch{throw Error('Không đọc được ngày hoặc tiết.')}
 check(fresh.join()===r.slots.join(),'Lệch ngày hoặc tiết. Tạo lại lịch.')
 if(box.checked)return
 check(/^\d+$/.test(seats)&&Number(seats)>0,'Hết chỗ hoặc thiếu số chỗ.')
 check(!box.matches(':disabled')&&!box.closest('[aria-disabled=true], [inert]')&&visible(box),'Ô chọn bị khóa.')
}
function readAllRows(){
 const source=table()
 const {t,ids,scope,subIdx,labels,colCount}=source
 const [m,g,left,time]=ids||[1,3,8,11]
 const name=labels?labels.findIndex(x=>x.startsWith('TÊN MÔN')):2
 const credit=labels?labels.findIndex(x=>x.startsWith('SỐ TC')):5
 const subCol=t?subIdx:4
 check(name>=0&&credit>=0,'Cần hiển thị tên môn và số TC.')
 const rows=t?[...t.rows].filter(visible).map(tr=>tr.cells):gridRows(scope,colCount).map(x=>x.cells)
 return rows.map(c=>{
  const code=norm(c[m]?.innerText||'')
  if(!/^[A-Z0-9_-]{2,20}$/.test(code)||code==='MÃ MH')return null
  return {
   code,
   group:normGroup(c[g]?.innerText||''),
   sub:subCol>=0?normSub(c[subCol]?.innerText||''):'',
   name:c[name]?.innerText.trim()||'',
   tc:Number(String(c[credit]?.innerText||'').trim().replace(',','.')),
   time:norm(c[time]?.innerText||''),
   seats:c[left]?.innerText.trim()||'',
   checked:[...c].some(cell=>cell.querySelector('input[type=checkbox]:checked'))
  }
 }).filter(Boolean)
}
function readRows(code){
 return readAllRows().filter(r=>r.code===code)
}
function setFilter(f,value){
 check(!f.readOnly&&!f.disabled,'Bộ lọc bị khóa.')
 Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(f,value)
 f.dispatchEvent(new Event('input',{bubbles:true}))
 f.dispatchEvent(new Event('change',{bubbles:true}))
}
function collectCoursesFromRows(rows){
 const byCode=new Map()
 for(const r of rows){
  if(!r.name)continue
  const prev=byCode.get(r.code)
  if(!prev)byCode.set(r.code,{code:r.code,name:r.name,tc:r.tc,checked:r.checked})
  else if(r.checked)prev.checked=true
 }
 return [...byCode.values()]
}
async function detectCourses(silent=false){
 if(busy)return []
 busy=true;cancel=false
 const controls=root.querySelectorAll('#am,#pm,#manual,#detect,#saved button,#codes,select')
 controls.forEach(c=>c.disabled=true)
 if(!silent)$('#stop').hidden=false
 let original,cleared=false
 try{
  syncTermHeader()
  const src=table()
  original=src.filter.value
  let rows=readAllRows()
  if(original){
   if(!silent)say('Đang đọc danh sách môn trên cổng…')
   setFilter(src.filter,'')
   cleared=true
   await wait(350)
   let prevKey=''
   for(let i=0;i<12;i++){
    guard(false)
    const cur=readAllRows()
    const k=cur.map(r=>r.code).join(',')
    if(cur.length&&k===prevKey){rows=cur;break}
    if(cur.length)rows=cur
    prevKey=k;await wait(80)
   }
  }
  const found=collectCoursesFromRows(rows)
  detectedCourses=found
  if(!found.length){
   renderDetected()
   if(!silent)say('Chưa thấy môn nào trong bảng. Mở tab Chọn môn hoặc tự nhập mã môn.',true)
   return []
  }
  const existingCodes=parseCodes($('#codes').value)
  if(!existingCodes.length){
   if(found.length<=12){
    $('#codes').value=found.map(c=>c.code).join(' ')
   }else{
    const picked=found.filter(c=>c.checked).slice(0,12)
    if(picked.length)$('#codes').value=picked.map(c=>c.code).join(' ')
   }
  }
  autoDetectedOnce=true
  renderDetected()
  const activeCount=parseCodes($('#codes').value).length
  if(found.length<=12){
   say('Đã nhận diện '+found.length+' môn trên cổng'+(activeTerm?' ('+activeTerm.label+')':'')+'. Chọn buổi để ghép lịch.')
  }else if(activeCount){
   say('Phát hiện '+found.length+' môn trên cổng, đang chọn '+activeCount+' môn. Có thể tích chọn lại tối đa 12 môn bên dưới.')
  }else{
   say('Phát hiện '+found.length+' môn trên cổng. Tích chọn 1–12 môn ở danh sách trên rồi bấm Chỉ sáng, Chỉ chiều hoặc Tự tạo.')
  }
  return found
 }catch(e){
  if(!silent)say(e.message,true)
  return []
 }finally{
  try{
   if(cleared&&here()&&table().filter.value===''){
    setFilter(table().filter,original);await wait(250)
   }
  }catch{}
  busy=false;$('#stop').hidden=true
  controls.forEach(c=>c.disabled=false)
 }
}
async function generate(period){
 if(busy)return
 if(!$('#codes').value.trim()){
  await detectCourses(false)
  if(!$('#codes').value.trim())return
 }
 busy=true;cancel=false;clear();start=period
 const controls=root.querySelectorAll('#am,#pm,#manual,#detect,#saved button,#codes,select')
 controls.forEach(c=>c.disabled=true)
 $('#stop').hidden=false
 $(modes[period]).setAttribute('aria-pressed','true')
 let original,last
 try{
  const term=syncTermHeader()
  const codes=parseCodes($('#codes').value)
  check(codes.length&&codes.length<=12&&codes.every(s=>/^[A-Z0-9_-]{2,20}$/.test(s)),'Nhập 1–12 mã môn, cách nhau bằng dấu cách.')
  const lists=[],reasons=[],skipped=[]
  original=last=table().filter.value
  for(const code of codes){
   guard(false)
   say('Đang đọc '+code+' · '+(lists.length+1)+'/'+codes.length)
   const f=table().filter
   check(f.value===last,'Bộ lọc đã thay đổi.')
   if(f.value!==code){last=code;setFilter(f,code);await wait(350)}
   let rows=[],previous=''
   for(let i=0;i<25;i++){
    guard(false)
    check(table().filter.value===last,'Bộ lọc đã thay đổi.')
    rows=readRows(code)
    const key=JSON.stringify(rows)
    if(rows.length&&key===previous)break
    previous=key;await wait(90)
   }
   const valid=[]
   for(const row of rows){
    const rk=rowKey(row)
    if(!/^[A-Z0-9_-]{1,10}$/.test(row.group)||!row.name||!Number.isFinite(row.tc)||row.tc<0||
     rows.filter(x=>rowKey(x)===rk).length!==1){skipped.push(code+'/'+rk);continue}
    try{valid.push({...row,slots:parse(row.time)})}catch{skipped.push(code+'/'+rk)}
   }
   lists.push(valid)
   const inPeriod=valid.filter(r=>r.slots.every(k=>k%32>=start&&k%32<start+6))
   reasons.push(!rows.length?'không thấy môn, kiểm tra bộ lọc':!valid.length?'không đọc được nhóm':
    !inPeriod.length?'có tiết ngoài buổi':'hết chỗ hoặc thiếu số chỗ')
  }
  guard(false)
  if(!start){
   const options=lists.map(list=>list.filter(r=>r.checked||(/^\d+$/.test(r.seats)&&Number(r.seats)>0)))
   const missing=options.flatMap((list,i)=>list.length?[]:[codes[i]])
   check(!missing.length,'Không có nhóm hợp lệ còn chỗ cho '+missing.join(', ')+'.')
   const previous=saved.get(0)
   const groups=options.map(list=>{
    const i=previous?.lists.findIndex(old=>old[0].code===list[0].code)
    const prevKey=previous?.groups[i]
    return list.find(r=>rowKey(r)===prevKey)?prevKey:''
   })
   current={lists:options,groups,termId:term?.id||'',termLabel:term?.label||''}
   showManual()
   if(plan.length)remember()
   return
  }
  const result=solve(lists,start)
  plans=result.plans
  // Ưu tiên mã đầu tiên, sau đó xếp theo thứ học của các môn còn lại.
  const order=codes.map((_,i)=>i)
  const day=i=>lists[i].length?weekday(Math.floor(lists[i][0].slots[0]/32)):7
  order.sort((a,b)=>a===0||b===0?a-b:day(a)-day(b)||a-b)
  plans.sort((a,b)=>{
   for(const i of order){
    const diff=rowKey(a[i]).localeCompare(rowKey(b[i]),'vi',{numeric:true})
    if(diff)return diff
   }
   return 0
  })
  const note=skipped.length?' Bỏ qua nhóm trùng hoặc thiếu dữ liệu: '+skipped.join(', ')+'.':''
  if(!plans.length){
   const why=result.missing.map(i=>codes[i]+' ('+reasons[i]+')').join(', ')
   say('Không có lịch đủ '+codes.length+' môn. '+(why||(result.limited?'Đã chạm giới hạn tìm kiếm.':'Các nhóm trùng ngày và tiết.'))+note)
   return
  }
  current={lists,indices:plans.map(rows=>rows.map((r,i)=>lists[i].indexOf(r))),limited:result.limited,index:0,termId:term?.id||'',termLabel:term?.label||''}
  showAuto()
  remember()
  say((locked()?'Cổng đang khóa. ':'')+'Đã ghép đủ '+codes.length+' môn. Chưa tích ô nào.'+note)
 }catch(e){clear();say(e.message)}
 finally{
  try{if(here()&&original!==undefined&&original!==last&&table().filter.value===last){
   setFilter(table().filter,original);await wait(350)
  }}catch{say($('#status').textContent+' Kiểm tra lại ô lọc mã.')}
  busy=false;$('#stop').hidden=true
  controls.forEach(c=>c.disabled=false)
 }
}
async function find(r,apply){
 guard(apply)
 const {filter}=table()
 if(filter.value!==r.code){
  setFilter(filter,r.code)
  await wait(300)
 }
 for(let n=0;n<25;n++){
  guard(apply)
  check(table().filter.value===r.code,'Bộ lọc đã thay đổi.')
  const item=locate(r)
  if(item)return item
  await wait(100)
 }
 throw Error('Không tìm thấy nhóm. Kiểm tra bộ lọc khác.')
}
let mark
function highlight(tr){
 mark?.cancel()
 tr.scrollIntoView({block:'center',inline:'nearest'})
 mark=tr.animate([{outline:'3px solid #ec9600'},{outline:'3px solid #ec9600'}],15000)
}
async function run(single){
 if(busy||!plan.length)return
 busy=true;cancel=false
 const controls=root.querySelectorAll('#am,#pm,#manual,#detect,#saved button,#codes,select,[data-find],#apply')
 controls.forEach(el=>el.disabled=true)
 $('#stop').hidden=false
 let curLabel='',count=0
 try{
  if(single){
   curLabel=single.code+' · '+groupLabel(single)
   const item=await find(single,false)
   highlight(item.tr)
   say(curLabel+' · '+(item.box?.checked?'Đã tích':locked()||item.box?.disabled?'Khóa':item.seats==='0'?'Hết chỗ':'Còn '+item.seats)+' · Dòng viền cam trên cổng.')
   return
  }
  guard(true)
  for(const phase of ['Kiểm tra','Tích','Đối chiếu']){
   for(const r of plan){
    curLabel=r.code+' · '+groupLabel(r)
    say(phase+' '+curLabel+'…')
    const item=await find(r,true)
    validate(r,item)
    if(phase==='Kiểm tra')continue
    if(phase==='Tích'&&!item.box.checked){
     guard(true)
     item.box.click()
     await wait(350)
     guard(true)
    }
    check(locate(r)?.box?.checked,'Cổng chưa ghi nhận. Kiểm tra trực tiếp.')
    if(phase==='Tích')count++
   }
  }
  say('Đã đối chiếu '+plan.length+'/'+plan.length+' ô tích. Chưa gửi đăng ký. Kiểm tra lại trên cổng.')
 }catch(e){say([curLabel,e.message,count?'Đã thấy tích '+count+'/'+plan.length+' ở lượt chọn. Kiểm tra lại trên cổng.':''].filter(Boolean).join(' · '))}
 finally{busy=false;$('#stop').hidden=true;controls.forEach(el=>el.disabled=false)}
}
})()
