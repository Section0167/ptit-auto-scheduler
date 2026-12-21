// Mỗi khóa chứa ngày UTC và số tiết. Không ghép theo thứ đơn thuần.
globalThis.ptitEngine = (() => {
 function date(value){
  let [d,m,y]=value.split('/').map(Number)
  if(y<100)y+=2000
  const t=new Date(Date.UTC(y,m-1,d))
  if(t.getUTCDate()!==d||t.getUTCMonth()+1!==m||t.getUTCFullYear()!==y)throw Error('Ngày sai')
  return t.getTime()/86400000
 }
 function parse(text){
  const parts=text.toUpperCase().replace(/\s+/g,' ').trim().split(/(?=THỨ\s*[2-7]\s*,|CHỦ NHẬT\s*,)/)
  const slots=new Set()
  for(const part of parts){
   const m=part.match(/^(THỨ\s*([2-7])|CHỦ NHẬT)\s*,\s*TIẾT\s*(\d+)\s*(?:→|->|–|-)\s*(\d+)[^0-9]*.*?(\d{1,2}\/\d{1,2}\/\d{2,4})(?:\s*ĐẾN\s*(\d{1,2}\/\d{1,2}\/\d{2,4}))?\s*$/)
   if(!m||part.split('TIẾT').length!==2)throw Error('Không đọc được thứ, tiết hoặc ngày')
   const day=+m[2]||8,from=+m[3],to=+m[4],a=date(m[5]),b=date(m[6]||m[5])
   if(from<1||to>16||from>to||b<a||b-a>366||(a+3)%7+2!==day||(b-a)%7)throw Error('Ngày hoặc tiết không khớp')
   for(let d=a;d<=b;d+=7)for(let p=from;p<=to;p++)slots.add(d*32+p)
  }
  return [...slots].sort((a,b)=>a-b)
 }
 function solve(lists,start){
  const options=lists.map(rows=>rows.filter(r=>
   (r.checked||(/^\d+$/.test(r.seats)&&Number(r.seats)>0))&&
   r.slots.length&&r.slots.every(k=>k%32>=start&&k%32<start+6)))
  const plans=[],used=new Set(),stack=[]
  const missing=options.flatMap((a,i)=>a.length?[]:[i])
  let steps=0,limited=false
  function visit(i){
   if(i===options.length){plans.push(stack.slice());return}
   for(const r of options[i]){
    if(++steps>100000||plans.length>=500){limited=true;return}
    if(r.slots.some(k=>used.has(k)))continue
    stack.push(r)
    for(const k of r.slots)used.add(k)
    visit(i+1)
    stack.pop()
    for(const k of r.slots)used.delete(k)
    if(limited)return
   }
  }
  if(!missing.length&&options.length)visit(0)
  return {plans,missing,limited}
 }
 return {parse,solve}
})()
if(typeof module!=='undefined')module.exports=globalThis.ptitEngine
