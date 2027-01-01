// Device-local access history. Never included in UniEase data or Drive sync.
const recent=(()=>{
 const span=30*86400000, max=100
 let db,rows=[],filter=0,active=null,failed=false,review=null
 const date=new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'})
 const time=new Intl.DateTimeFormat('vi-VN',{hour:'2-digit',minute:'2-digit',hour12:false})
 const day=t=>date.format(t)===date.format(Date.now())?'Hôm nay':date.format(t)
 const allowed=i=>all.includes(i)
 const clinical=i=>medical.includes(i)
 const valid=r=>allowed(r.i)&&/^[a-f0-9-]{36}$/.test(r.id)&&Number.isFinite(r.at)
 const clock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4v5h5M3.7 8A9 9 0 1 1 3 15M12 7v5l3 2"/></svg>'
 function transaction(mode,run){
  return new Promise((ok,no)=>{
   const tx=db.transaction(['log','views'],mode)
   const req=run(tx.objectStore('log'),tx.objectStore('views'))
   tx.oncomplete=()=>ok(req?.result)
   tx.onabort=()=>no(tx.error)
  })
 }
 function refresh(){
   const area=$('#recents')
   if(area)area.innerHTML=home()
   if(page===3)$('#content').innerHTML=historyPage()
 }
 function erase(ids){
   rows=rows.filter(r=>!ids.includes(r.id))
   refresh()
   if(db)return transaction('readwrite',(log,views)=>{for(const id of ids){log.delete(id);views.delete(id)}}).catch(()=>{failed=true;refresh()})
 }
 function trim(){
   const old=rows.filter((r,n)=>n>=max||r.at<Date.now()-span)
   if(old.length)erase(old.map(r=>r.id))
 }
 async function init(){if(window.tempBook6)return
   try{
     db=await new Promise((ok,no)=>{
       const open=indexedDB.open('UniEaseRecents',1)
       open.onupgradeneeded=()=>{open.result.createObjectStore('log',{keyPath:'id'});open.result.createObjectStore('views')}
       open.onsuccess=()=>ok(open.result)
       open.onerror=no
     })
     const saved=await transaction('readonly',log=>log.getAll())
     rows=rows.concat(saved.filter(r=>valid(r)&&!rows.some(x=>x.id===r.id))).sort((a,b)=>b.at-a.at)
     trim()
   }catch{failed=true}
   refresh()
 }
 const ready=init()
 function put(r,html,result){
   if(!db||!rows.includes(r))return
   const updated={...r}
   if(html){updated.saved=Date.now();updated.result=result}
   transaction('readwrite',(log,views)=>{
     if(html)views.put(new Blob([html],{type:'text/html'}),r.id)
     log.put(updated)
   }).then(()=>{if(html){r.saved=updated.saved;r.result=result;refresh()}}).catch(()=>{failed=true;refresh()})
 }
 function record(i){
   const r={id:crypto.randomUUID(),i,at:Date.now()}
   rows.unshift(r);trim();refresh()
   if(db)put(r);else ready.then(()=>put(r))
   return r
 }
 function entry(r,mini){
   const label=r.result?'Xem kết quả':r.saved?'Xem lại':'Mở lại'
   return `<div class="visit"><button class="visitMain" onclick="recent.open('${r.id}')">${toolIcon(r.i)}<span class="visitText">${names[r.i]}<small>${mini&&day(r.at)!=='Hôm nay'?day(r.at).slice(0,5)+' · ':''}${time.format(r.saved||r.at)} · ${label}</small></span>${mini?'':ic(6)}</button>${mini?'':'<button class="forgetVisit" aria-label="Xóa lượt mở '+names[r.i]+'" onclick="recent.forget(\''+r.id+'\')">'+ic(5)+'</button>'}</div>`
 }
 function home(){
   const seen=new Set(),list=[]
   for(const r of rows){
     if(!clinical(r.i)||seen.has(r.i))continue
     seen.add(r.i)
     list.push(r)
     if(list.length===3)break
   }
   if(!list.length)return ''
   return `<section class="recentBlock"><div class="row between"><h2>Truy cập gần đây</h2><button class="link" onclick="recent.show(2)">Xem tất cả ${ic(6)}</button></div><div class="recentRail">${list.map(r=>entry(r,true)).join('')}</div></section>`
 }
 function historyPage(){
   let last='',result=''
   for(const r of rows){
     if(filter&&filter!==group[r.i])continue
     if(day(r.at)!==last){last=day(r.at);result+='<h2 class="visitDay">'+last+'</h2>'}
     result+=entry(r,false)
   }
   return `<div class="row between historyHead"><h1>Lịch sử</h1>${result?'<button class="link" onclick="recent.clear()">Xóa lịch sử</button>':''}</div><div class="row filters">${cats.map((name,n)=>'<button class="'+(n===filter?'active':'')+'" onclick="recent.show('+n+')">'+name+'</button>').join('')}</div>
   <p class="historyHint">${failed?'Bộ nhớ trình duyệt không khả dụng hoặc đã đầy. Một số lượt mở có thể chưa lưu.':'Lưu tối đa 100 lượt mở trong 30 ngày trên trình duyệt này. Bản xem lại có thể chứa dữ liệu lâm sàng. Hãy xóa sau khi dùng chung máy.'}</p>
   <div class="visitLog">${result||'<section class="visitEmpty">'+clock+'<h2>Chưa có lịch sử</h2><p>Các tiện ích bạn mở sẽ xuất hiện ở đây.</p></section>'}</div>`
 }
 function show(n=0){filter=n;go(3)}
 function forget(id){erase([id])}
 function clear(){
   const ids=rows.filter(r=>!filter||group[r.i]===filter).map(r=>r.id)
   showDialogForClear(ids)
 }
 function showDialogForClear(ids){
   const d=document.createElement('dialog')
   d.innerHTML='<h2>Xóa lịch sử'+(filter?' · '+cats[filter]:'')+'?</h2><p>Xóa '+ids.length+' lượt mở và bản xem lại tương ứng trên trình duyệt này. Ghi chú, công việc và dữ liệu riêng trong từng tiện ích vẫn được giữ.</p><div class="row"><button class="soft">Hủy</button><button class="primary">Xóa lịch sử</button></div>'
   document.body.append(d);d.onclose=()=>d.remove()
   d.querySelector('.soft').onclick=()=>d.close()
   d.querySelector('.primary').onclick=()=>{erase(ids);d.close()}
   d.showModal()
 }
 // A read-only copy of the rendered controls, never a replay of clinical actions.
 function resultArea(doc){
   return [...doc.querySelectorAll('#result-area,#result-capture,#calcOut,#resultCard,#res,#doseCard,#hResultCard,#uResultCard')].find(el=>{
     if(!el.getClientRects().length)return false
     if(el.querySelector('#preview-frame[aria-busy="false"]'))return true
     if(!el.textContent.trim())return false
     const value=el.querySelector('#heroNum,.kpi-val')
     return !value||/\d/.test(value._reviewNumber||value.textContent)
   })
 }
 const scrolled=new WeakMap()
 function snapshot(doc,nested=false){
   const root=doc.documentElement.cloneNode(true)
   const from=doc.querySelectorAll('input,textarea,select'),to=root.querySelectorAll('input,textarea,select')
   from.forEach((a,n)=>{
     const b=to[n]
     if(a.matches('input[type=password],input[type=file],input[type=hidden],input[type=email],input[name*=token i]')){b.setAttribute("value","");return}
     if(a.tagName==='SELECT')Array.from(b.options).forEach((o,j)=>o.toggleAttribute('selected',a.options[j].selected))
     else if(a.tagName==='TEXTAREA')b.textContent=a.value
     else{b.setAttribute('value',a.value);b.toggleAttribute('checked',a.checked)}
     b.setAttribute('readonly','')
   })
   for(const el of scrolled.get(doc)||[]){
     if(!doc.body.contains(el)||(!el.scrollTop&&!el.scrollLeft))continue
     const path=[]
     for(let a=el;a!==doc.body;a=a.parentElement)path.push(Array.prototype.indexOf.call(a.parentElement.children,a))
     let copy=root.querySelector('body')
     for(const i of path.reverse())copy=copy?.children[i]
     copy?.setAttribute('data-ue-scroll',el.scrollTop+','+el.scrollLeft)
   }
   root.querySelectorAll('script,link,meta,base,#ueSkin56,iframe,#stockMenu,input[type=password],input[type=file],input[type=hidden],input[type=email],input[name*=token i],#btnHub,object,embed,video,audio,canvas,template,noscript,#authBtn,#history-section,#history-panel,#hist,#floatingTimer,#timerCard,#introScreen,#intro-screen,[id^=vdp],.vdp-migrate,.vdp-install-banner,[id*=login i],#resetFab,dialog').forEach(x=>x.remove())
   root.querySelectorAll('*').forEach(el=>{
     for(const a of [...el.attributes]){
       if(/^(on|autofocus|href|xlink:href|srcdoc|srcset|action|formaction|contenteditable|target|ping|poster|data-ue-target)/i.test(a.name)||a.name==='src'&&!/^data:image\/(png|jpeg|webp|gif);/i.test(a.value))el.removeAttribute(a.name)
     }
     if(el.matches('input,select,textarea,button,a,summary'))el.tabIndex=-1
   })
   const finalNumber=doc.getElementById('heroNum')?._reviewNumber
   if(finalNumber&&root.querySelector('#heroNum'))root.querySelector('#heroNum').textContent=finalNumber
   const preview=!nested&&doc.querySelector('#preview-frame[aria-busy="false"]')
   if(preview?.contentDocument?.body){
     const frame=doc.createElement('iframe')
     frame.className='preview-frame preview-ready'
     frame.title='Kết quả tra liều đã lưu'
     frame.setAttribute('sandbox','allow-same-origin')
     frame.srcdoc=snapshot(preview.contentDocument,true)
     root.querySelector('.preview-shell')?.append(frame)
   }
   const head=root.querySelector('head')
   const css=doc.createElement('style')
   css.textContent='*{animation:none!important;transition:none!important;scroll-behavior:auto!important}button,a,input,select,summary,textarea,[role=button]{pointer-events:none!important}html,body{overflow-y:auto!important}body{padding-bottom:50px!important}'
   head.append(css)
   const csp=doc.createElement('meta')
   csp.httpEquiv='Content-Security-Policy'
   csp.content="default-src 'none'; img-src data:; frame-src 'self'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'"
   head.prepend(csp)
   root.setAttribute('data-ue-y',String(doc.defaultView.scrollY))
   return '<!doctype html>'+root.outerHTML
 }
 function watch(i){
   const row=record(i),frame=$('#frame')
   const ctx=active={row,dirty:false}
   frame.onload=()=>{
     if(active!==ctx)return
     const doc=frame.contentDocument
     if(!doc)return
     const path=toolPath67(doc).replace(/\/$/,'').replace(/\.html$/i,'')
     if(!path.endsWith('/tools/'+medItems[i-8][0].replace(/\.html$/i,'')))return
     if(i===21)return
     if(i===20){
       const initial=Number(doc.documentElement.dataset.drug)
       if(Number.isInteger(initial)&&initial>0&&initial<=106){row.drug=initial;if(db)put(row)}
       doc.addEventListener('emed-select',e=>{
         if(active!==ctx||!Number.isInteger(e.detail)||e.detail<1||e.detail>106)return
         row.drug=e.detail
         if(db)put(row)
       })
       return
     }
     ctx.doc=doc
     const moved=new Set()
     scrolled.set(doc,moved)
     doc.addEventListener('scroll',e=>{
       if(e.target.nodeType!==1)return
       if(e.target.scrollTop||e.target.scrollLeft)moved.add(e.target)
       else moved.delete(e.target)
       if(moved.size>80)for(const item of moved)if(!item.isConnected)moved.delete(item)
     },{capture:true,passive:true})
     doc.addEventListener('click',e=>{
       if(active===ctx&&e.target.closest?.('#btnHub')){e.preventDefault();e.stopImmediatePropagation();goHome()}
     },true)
     function changed(e){
       if(active!==ctx||e.target.closest?.('#authBtn,[id^=vdp],#introScreen,#intro-screen,[id*=login i],a[href*="index.html"],[data-home],input[type=password]'))return
       if(e.type==='click'&&!e.target.closest?.('button,input,select,label,summary,[onclick],[role=button],a[href^="#"],.nav-item'))return
       ctx.dirty=true
       clearTimeout(ctx.timer)
       ctx.timer=setTimeout(()=>capture(ctx),700)
     }
     for(const ev of ['click','input','change'])doc.addEventListener(ev,changed,true)
     doc.defaultView.addEventListener('vdoctor:calc-done',()=>{
       if(active!==ctx)return
       ctx.dirty=true
       clearTimeout(ctx.timer)
       ctx.timer=setTimeout(()=>capture(ctx),520)
     })
     doc.defaultView.addEventListener('pagehide',()=>capture(ctx))
   }
 }
 function capture(ctx){
   if(!ctx||ctx!==active||!ctx.dirty||!ctx.doc?.body)return
   try{
     if(ctx.doc.querySelector('#preview-frame[aria-busy="true"]'))return
     const result=!!resultArea(ctx.doc)
     if(ctx.hasResult&&!result)return
     ctx.hasResult=result
     const html=snapshot(ctx.doc)
     if(db)put(ctx.row,html,result);else ready.then(()=>put(ctx.row,html,result))
     ctx.dirty=false
   }catch{failed=true;refresh()}
 }
 function finish(){
   if(!active)return
   clearTimeout(active.timer);capture(active);active=null;$('#frame').onload=null
 }
 window.addEventListener('pagehide',()=>capture(active))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)capture(active)})
 async function open(id){
   const r=rows.find(x=>x.id===id)
   if(!r)return
   if(r.i===20&&Number.isInteger(r.drug))return launch(20,r.drug)
   if(!r.saved)return openTool(r.i)
   let html
   try{html=await (await transaction('readonly',(_,v)=>v.get(id))).text()}catch{alert('Bản xem lại không còn trên thiết bị. Hãy mở công cụ từ danh sách tiện ích.');return}
   if(!rows.includes(r)||review)return
   const d=review=document.createElement('dialog')
   d.id='reviewVisit'
   d.innerHTML=`<div class="row"><div><strong>${names[r.i]}</strong><small>Chỉ xem · ${time.format(r.saved)} · ${date.format(r.saved)}</small></div><button class="quick54" title="Ghi chú nhanh" aria-label="Ghi chú nhanh" aria-haspopup="dialog" onclick="launchBook()">${ic(8)}</button><button class="link">Mở mới</button><button aria-label="Đóng bản xem lại" class="endVisit">${ic(5)}</button></div><iframe title="Bản xem lại" sandbox="allow-same-origin"></iframe>`
   document.body.append(d)
   d.onclose=()=>{d.remove();review=null}
   d.querySelector('.endVisit').onclick=()=>d.close()
   d.querySelector('.link').onclick=()=>{d.close();openTool(r.i)}
   const f=d.querySelector('iframe')
   f.onload=()=>{
     const doc=f.contentDocument
     if(!doc?.documentElement.hasAttribute('data-ue-y'))return
     if(data.dark&&!data.vintage)skinTool56(doc)
     doc.querySelectorAll('[data-ue-scroll]').forEach(el=>{const [y,x]=el.dataset.ueScroll.split(',');el.scrollTop=Number(y);el.scrollLeft=Number(x)})
     f.contentWindow.scrollTo(0,Number(doc.documentElement.dataset.ueY))
     const target=r.result&&resultArea(doc)
     if(target)target.scrollIntoView({block:'start'})
   }
   d.showModal();f.srcdoc=html
 }
 return {resultArea,record,watch,finish,open,home,show,forget,clear,historyPage,clock}
})()
