'use strict'
;(()=>{
 const bar=bookShell.querySelector('.row'),head=bar.querySelector('strong')
 const toggle=Guide.add(bar,'button','◱')
 toggle.title='Cửa sổ nổi';toggle.setAttribute('aria-label',toggle.title)
 const css=document.createElement('style')
 css.textContent='#bookShell.float6[open]{position:fixed;inset:8vh 4vw auto auto;width:min(640px,94vw);height:77dvh;max-width:98vw;max-height:96dvh;min-width:min(320px,95vw);min-height:260px;margin:0;border:1px solid var(--line);border-radius:15px;resize:both;box-shadow:0 12px 50px #0003}#bookShell.float6::backdrop{background:#0001;backdrop-filter:none}#bookShell.float6 strong{cursor:move;touch-action:none}#bookShell .row strong{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bookShell .row{gap:4px}#bookShell .row button{white-space:nowrap}#bookShell #capture6{font-size:13px;color:var(--blue)}@media(max-width:530px){#bookShell .row strong{font-size:12px}#bookShell .row button{padding-inline:4px;font-size:13px}}'
 document.head.append(css)
 toggle.onclick=()=>{bookShell.classList.toggle('float6');bookShell.removeAttribute('style')}
 head.onpointerdown=e=>{
 if(!bookShell.classList.contains('float6'))return
 const rect=bookShell.getBoundingClientRect()
 head.setPointerCapture(e.pointerId)
 head.onpointermove=m=>{bookShell.style.left=Math.max(0,Math.min(innerWidth-rect.width,rect.left+m.clientX-e.clientX))+'px';bookShell.style.top=Math.max(0,Math.min(innerHeight-rect.height,rect.top+m.clientY-e.clientY))+'px'}
 head.onlostpointercapture=()=>head.onpointermove=null
 }
 const take=Guide.add(bar,'button','↓ Kết quả');take.id='capture6';take.hidden=true
 const current=()=>viewer.open?window.tool6:null
 new MutationObserver(()=>{take.hidden=!current()}).observe(bookShell,{attributes:true,attributeFilter:['open']})
 take.onclick=()=>{
 const doc=$('#frame').contentDocument,i=current()
 if(!doc||!i)return
 const area=recent.resultArea(doc),inputs=[...doc.querySelectorAll('input:not([type=hidden],[type=password],[type=file]),select')].filter(x=>x.getClientRects().length&&x.value&&(!/radio|checkbox/.test(x.type)||x.checked)).map(x=>[x.labels?.[0]?.innerText?.trim()||x.placeholder||x.id||x.name,x.selectedOptions?.[0]?.textContent||x.value])
 const result=area?.querySelector('iframe')?.contentDocument?.body?.innerText||area?.innerText||doc.getSelection()?.toString()
 const fields=[...doc.querySelectorAll('input[type=number][id],input[inputmode=decimal][id],input[inputmode=numeric][id]')].filter(x=>x.getClientRects().length&&/^-?\d+([,.]\d+)?$/.test(x.value)).map(x=>[x.id,x.value])
 for(const x of doc.querySelectorAll('select[id],input[type=radio][id],input[type=checkbox][id]')){
  if(!x.getClientRects().length||x.disabled||x.value.length>100||x.type==='radio'&&!x.checked)continue
  fields.push([x.id,x.tagName==='SELECT'?x.value:String(x.checked),x.tagName==='SELECT'?'select':x.type])
 }
 if(i===19){
  const factor=doc.querySelector('.factors button[aria-pressed=true]')?.textContent
  const unit=doc.getElementById('speedUnit')?.textContent
  const timed=doc.getElementById('timeMode')?.getAttribute('aria-pressed')==='true'
  if(factor&&unit){fields.unshift(['rate',JSON.stringify([factor,unit,timed]),'mode']);inputs.unshift(['Dây truyền',factor+' giọt/mL'],['Chế độ',timed?'Theo thời gian':unit])}
 }
 bookFrame.contentWindow.capture6({i,title:names[i],inputs,fields,result:result||''})
 }
 window.bridge6={visible:()=>bookShell.open,current,
 tools:medical.map(i=>({i,label:names[i]})),
 drugs:()=>Hospital.wiki.map((label,k)=>({label,id:k+1,brands:Guide.active('w'+(k+1)).map(g=>Guide.brandName(g,label))})),
 launch:(key,raw)=>{
 if(raw){
  let vals;try{vals=JSON.parse(raw)}catch{}
  if(Array.isArray(vals)&&vals.length&&vals.length<=160&&vals.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string')&&confirm('Điền lại các thông số đã lưu? Đối chiếu đơn vị, chế độ và kết quả với ghi chú trước khi sử dụng.')){
   if(!medical.includes(Number(key))||!canLeaveBook())return
   const frame=$('#frame')
   const fill=()=>{const doc=frame.contentDocument
    if(current()!==Number(key)||!doc)return
    let missed=0
    for(const [id,v,type] of [...vals].sort((a,b)=>Number(!!b[2])-Number(!!a[2]))){
     if(type==='mode'&&Number(key)===19){
      try{
       const [factor,unit,timed]=JSON.parse(v)
       const f=[...doc.querySelectorAll('.factors button')].find(x=>x.textContent===factor)
       if(!f)throw Error()
       f.click()
       if(unit!==doc.getElementById('speedUnit').textContent)doc.getElementById('swap').click()
       doc.getElementById(timed?'timeMode':'rateMode').click()
      }catch{missed++}
      continue
     }
     const x=doc.getElementById(id)
     if(!x||!x.getClientRects().length||x.disabled||x.readOnly){missed++;continue}
     if(type==='select'&&x.tagName==='SELECT'&&[...x.options].some(o=>o.value===v&&!o.disabled)){x.value=v}
     else if(['radio','checkbox'].includes(type)&&x.type===type){x.checked=v==='true'}
     else if(!type&&x.matches('input[type=number],input[inputmode=decimal],input[inputmode=numeric]')&&x.type!=='password'&&/^-?\d+([,.]\d+)?$/.test(v)){x.value=v}
     else {missed++;continue}
     for(const ev of ['input','change'])x.dispatchEvent(new Event(ev,{bubbles:true}))
    }
    if(missed)alert('Có '+missed+' trường chưa điền được. Kiểm tra lại các lựa chọn và nhập lại trường còn thiếu.')
   }
   frame.addEventListener('load',fill,{once:true})
  }
 }
 return window.bridge6.openKey(key)
 },openKey:key=>{const [i,id]=key.split(':').map(Number);if(!medical.includes(i)||!canLeaveBook())return;bookShell.close();launch(i,id||0)}}
 const old=homeResults
 homeResults=value=>{
 old(value)
 let b=$('#lookup6')
 if(!b){b=Guide.add($('#list').parentElement,'button','');b.id='lookup6';b.className='link';$('#list').after(b)}
 b.hidden=!value.trim();b.textContent='Tìm trong Ghi chú và thuốc · '+value
 b.onclick=async()=>{await launchBook();if(bookShell.open)bookFrame.contentWindow.lookup6(value)}
 }
 window.notesSession6=notes.hasSession6;
 if(window.tempBook6){
 head.textContent='Phiên tạm'
 $('#leaveBook').textContent='Drive'
 $('#leaveBook').onclick=()=>{if(canLeaveBook())notes.drive(true)}
 bookShell.addEventListener('cancel',e=>e.preventDefault())
 notes.drive(true)
 }
})()
;(()=>{
 const refresh=()=>{
  const root=$('#recents');if(!root)return
  $('#short6')?.remove()
  let ids
  try{ids=JSON.parse(localStorage.getItem('so-tay:preferences:v1')||'{}').home6||[]}catch{return}
  if(!ids.length||window.tempBook6)return
  const row=document.createElement('section');row.id='short6'
  const book=JSON.parse(localStorage.getItem('uniease1')||'{}').book
  const cfg=pin49.read()
  if(cfg&&pin49.locked)return
  for(const n of book?.notes||[])if(!n.deletedAt&&ids.includes(n.id)){
   const b=Guide.add(row,'button','◆ '+(n.title||'Ghi chú').slice(0,55));b.className='link'
   b.onclick=async()=>{await launchBook();if(bookShell.open)bookFrame.contentWindow.openNote(n.id)}
  }
  root.before(row)
 }
 bookShell.addEventListener('close',refresh);pin49.subscribe(refresh)
 new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(x=>x.id==='recents')))refresh()}).observe($('#content'),{childList:true})
 refresh()
})()
;(()=>{
 const style=document.createElement('style')
 style.textContent='#viewer.pair6[open]{position:fixed;inset:0;z-index:9000;margin:0}#bookShell.float6[open]{z-index:9010}#bookShell.float6 #bookFrame{min-height:0}#bookShell.float6 .row strong{min-width:38px}'
 document.head.append(style)
 const toggle=bookShell.querySelector('button[title="Cửa sổ nổi"]')
 function pair(){
  if(!viewer.open||!bookShell.open||!bookShell.classList.contains('float6'))return
  if(viewer.matches(':modal')){viewer.close();viewer.show();viewer.classList.add('pair6')}
  if(bookShell.matches(':modal')){bookShell.close();bookShell.show()}
 }
 function reset(){
  if(!viewer.classList.contains('pair6'))return
  viewer.classList.remove('pair6')
  if(viewer.open){viewer.close();viewer.showModal()}
  if(bookShell.open&&!bookShell.matches(':modal')){bookShell.close();bookShell.showModal()}
 }
 toggle.addEventListener('click',()=>bookShell.classList.contains('float6')?pair():reset())
 bookShell.addEventListener('close',()=>{if(!bookShell.open)reset()})
 viewer.addEventListener('close',()=>{if(!viewer.open)reset()})
 new MutationObserver(pair).observe(bookShell,{attributes:true,attributeFilter:['open']})
})()
window.bridge6.details7=id=>Guide.active('w'+id).map(g=>{
 const text=[]
 for(const k of ['why','audience','route','contra','caution'])if(g[k])text.push(Guide.labels[k]+' · '+g[k])
 for(const band of Guide.ordered(g.bands||[])){text.push(Guide.range(band,g));for(const k of ['start','maintain'])if(band[k])text.push(Guide.labels[k]+' · '+band[k])}
 for(const section of Guide.sections(g))text.push([section.title,section.body].filter(Boolean).join(' · '))
 for(const k of ['monitor','source','date'])if(g[k])text.push(Guide.labels[k]+' · '+g[k])
 return {name:Guide.brandName(g,Hospital.wiki[id-1]),text:text.join('\n')}
})
;(()=>{
 const bubble=Guide.add(viewer,'button','✎')
 bubble.hidden=true;bubble.title='Mở lại Sổ Tay';bubble.style='position:absolute;right:16px;bottom:22px;background:var(--paper);color:var(--blue);border-radius:50%;width:50px;height:50px;z-index:8;box-shadow:0 4px 16px #0003;touch-action:none;font-size:24px'
 let moved=false
 bubble.onpointerdown=e=>{moved=false;bubble.setPointerCapture(e.pointerId);bubble.onpointermove=m=>{if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<5)return;moved=true;bubble.style.left=Math.min(innerWidth-52,Math.max(0,m.clientX-25))+'px';bubble.style.top=Math.min(innerHeight-52,Math.max(0,m.clientY-25))+'px'}}
 bubble.onlostpointercapture=()=>bubble.onpointermove=null
 bubble.onclick=()=>{if(!moved)launchBook()}
 bookShell.addEventListener('close',()=>{bubble.hidden=bookShell.open||!viewer.open})
 viewer.addEventListener('close',()=>{if(!viewer.open)bubble.hidden=true})
 new MutationObserver(()=>{if(bookShell.open)bubble.hidden=true}).observe(bookShell,{attributes:true,attributeFilter:['open']})
})()

// The keyboard can pan the visual viewport without resizing the layout viewport.
// Resize the notebook host, since a child iframe cannot see that offset itself.
;(() => {
 const vv = window.visualViewport
 if (!vv) return
 const css = document.createElement('style')
 css.textContent = `
 #bookShell[open][data-fit72] {
   position:fixed!important;top:var(--book-top72)!important;bottom:auto!important;
   margin-block:0!important;min-height:0!important;max-height:var(--book-h72)!important;
   height:var(--book-h72)!important;overflow:clip
 }
 #bookShell[open][data-fit72].float6 {left:0!important;right:auto!important;width:100%!important;max-width:100%!important}
 #bookShell[open][data-short72]>.row{padding-block:0}
 #bookShell[open][data-short72]>.row button{min-height:32px;padding-block:2px}
 #bookShell[open][data-tiny72]>.row{display:none}
 `
 document.head.append(css)
 let frame = 0
 function align(){
   frame = 0
   const h = Math.floor(vv.height)
   const top = Math.max(0,Math.round(vv.offsetTop))
   const fit = bookShell.open && Math.abs(vv.scale - 1)<.02 && h>0 &&
     (top>0 || h<window.innerHeight-1)
   if(fit){
     bookShell.style.setProperty('--book-top72',top+'px')
     bookShell.style.setProperty('--book-h72',h+'px')
   }
   bookShell.toggleAttribute('data-fit72',fit)
   bookShell.toggleAttribute('data-short72',bookShell.open && h<440)
   bookShell.toggleAttribute('data-tiny72',bookShell.open && h<225 && fit)
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(align)}
 for(const event of ['resize','scroll'])vv.addEventListener(event,schedule,{passive:true})
 window.addEventListener('resize',schedule)
 new MutationObserver(schedule).observe(bookShell,{attributes:true,attributeFilter:['open','class']})
})()
