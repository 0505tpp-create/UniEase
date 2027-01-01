'use strict'
const fold48=s=>String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
const day48=d=>{const t=new Date(d);return new Date(+t-t.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const searchCache=new WeakMap()
function entry48(n){
 let old=searchCache.get(n)
 if(old&&old.body===n.body&&old.title===n.title&&old.photos===n.photos)return old
 const doc=el('div');doc.innerHTML=n.body
 const text=plain(n.body),full=fold48(n.title+' '+text)
 const cards=[...doc.querySelectorAll('details[data-card]')].map(d=>({
  id:n.id+':'+d.dataset.card,front:d.querySelector('summary')?.textContent,back:[...d.children].slice(1).map(e=>e.innerText||e.textContent).join('\n'),n
 })).filter(c=>c.front&&c.back)
 const links=[...doc.querySelectorAll('a[data-ref]')];const targets=links.map(a=>a.dataset.ref);links.forEach(a=>a.remove())
 const data={body:n.body,title:n.title,photos:n.photos,text,full,cards,
  table:!!doc.querySelector('table'),todo:!!doc.querySelector('ul.checklist'),
  pending:!!doc.querySelector('ul.checklist>li:not([data-done=true])'),
  pdf:!!doc.querySelector('span[data-file]:not([data-kind])'),
  audio:!!doc.querySelector('[data-kind=audio]'),photo:n.photos.some(id=>![...doc.querySelectorAll('span[data-file]')].some(s=>s.dataset.file===id)),
  tags:[...new Set((n.title+' '+doc.textContent).match(/#[\p{L}\p{M}\p{N}_-]+/gu)||[])],
  links:targets}
 searchCache.set(n,data);return data
}
const smart48=new Map([['today','Hôm nay'],['pending','Việc chưa xong'],['unsynced','Chưa đồng bộ'],['photo','Có hình ảnh'],['pdf','Có PDF'],['audio','Có ghi âm'],['review','Cần ôn tập'],['important','Quan trọng']])
function smartTest(key,n){
 if(key==='today')return day48(n.updatedAt)===day48(Date.now())||day48(n.createdAt)===day48(Date.now())
 if(key==='unsynced')return !n.anchor
 if(key==='review')return entry48(n).cards.some(due48)||entry48(n).tags.some(t=>fold48(t)==='#ontap')
 if(key==='important')return entry48(n).tags.some(t=>fold48(t)==='#quantrong')
 return !!entry48(n)[key]
}
function tidyFolders(fs){
 const map=new Map(fs.map(f=>[f.id,f]))
 for(const f of fs){
  const seen=new Set([f.id]);let p=f.parent
  while(p){if(seen.has(p)||!map.has(p)){f.parent=null;break}seen.add(p);p=map.get(p).parent}
 }
}
function orderedFolders(fs){
 const map=new Map(),out=[]
 for(const f of fs){const key=f.parent||null;if(!map.has(key))map.set(key,[]);map.get(key).push(f)}
 const stack=[...(map.get(null)||[])].reverse()
 while(stack.length){const row=stack.pop();out.push(row);for(const c of [...(map.get(row.id)||[])].reverse())stack.push(c)}
 return out
}
function branch(id){
 const result=[],seen=new Set()
 for(let f=folder(id);f&&!seen.has(f.id);f=folder(f.parent)){seen.add(f.id);result.unshift(f)}
 return result
}
const under=(id,root)=>branch(id).some(f=>f.id===root)
const folderPath=id=>branch(id).map(f=>f.name).join(' › ')
function moveFolder(f){
 const rows=[{id:null},...orderedFolders(state.folders).filter(x=>!under(x.id,f.id))]
 choices('Di chuyển đến',rows.map(x=>({label:x.id?folderPath(x.id):'Cấp ngoài cùng',selected:(f.parent||null)===x.id,action:()=>{
  if(state.folders.some(y=>y!==f&&(y.parent||null)===x.id&&fold48(y.name)===fold48(f.name)))return toast('Đã có thư mục cùng tên tại đây.')
  f.parent=x.id;prefs.collapsed=[];savePref();persist();renderAll()
 }})))
}
function tree48(nav,active){
 const hidden=new Set(prefs.collapsed||[]),parents=new Set(state.folders.map(f=>f.parent)),counts=new Map()
 for(const n of active)for(const f of branch(n.folderId))counts.set(f.id,(counts.get(f.id)||0)+1)
 for(const f of orderedFolders(state.folders)){
  const chain=branch(f.parent)
  if(chain.some(p=>hidden.has(p.id)))continue
  const row=navRow(f.id,f.name,'▱',counts.get(f.id)||0,true)
  row.style.paddingLeft=Math.min(48,chain.length*13)+'px'
  const style=prefs.icons49?.[f.id],symbol=row.querySelector('.nav-icon')
  if(style){symbol.textContent=style.icon;symbol.style.color=style.color}
  if(parents.has(f.id)){
   if(!style)symbol.remove()
   const b=cmd((hidden.has(f.id)?'Mở rộng ':'Thu gọn ')+f.name,()=>{
    hidden.has(f.id)?hidden.delete(f.id):hidden.add(f.id);prefs.collapsed=[...hidden];savePref();renderNav()
   },hidden.has(f.id)?'▸':'▾');b.className='treeToggle';row.prepend(b)
  }
  nav.append(row)
 }
 const study=navRow('study','Ôn Flashcard','◇',active.flatMap(n=>entry48(n).cards).filter(due48).length)
 study.querySelector('button').onclick=()=>cards48()
 nav.insertBefore(study,nav.children[4])
 nav.append(el('div','nav-heading','THƯ MỤC THÔNG MINH'))
 for(const [key,label] of smart48)nav.append(navRow(key,label,'◈',active.filter(n=>smartTest(key,n)).length))
 const tags=new Map()
 for(const n of active)for(const t of entry48(n).tags)tags.set(t,(tags.get(t)||0)+1)
 if(tags.size)nav.append(el('div','nav-heading','THẺ'))
 for(const [tag,count] of tags)nav.append(navRow(tag,tag,'',count))
}
function notesForView(){
 return visible49().filter(n=>view==='trash'?n.deletedAt:!n.deletedAt&&(
 view==='all'||view==='recent'&&recentIds.includes(n.id)||view==='pinned'&&n.pinned||view==='unfiled'&&!n.folderId||
 (folder(view)?under(n.folderId,view):smart48.has(view)?smartTest(view,n):view.startsWith('#')&&entry48(n).tags.includes(view))))
}
function viewName(){return folder(view)?.name||smart48.get(view)||(view.startsWith('#')?view:null)||({recent:'Đã xem gần đây',all:'Tất cả ghi chú',pinned:'Đã ghim',trash:'Thùng rác',unfiled:'Chưa phân loại'})[view]||'Tất cả ghi chú'}
let filters48={}
const kinds48={photo:'Ảnh',pdf:'PDF',audio:'Ghi âm',table:'Bảng',todo:'Checklist',cards:'Flashcard'}
function matches48(n,query,f){
 const q=fold48(query.trim()),d=entry48(n)
 if(q&&!d.full.includes(q)&&!fold48(folderPath(n.folderId)).includes(q))return false
 if(f.folder&&!under(n.folderId,f.folder))return false
 if(f.from||f.to){const date=day48(n[f.date||'updatedAt']);if(date<f.from||f.to&&date>f.to)return false}
 return !f.types||f.types.every(key=>key==='cards'?d.cards.length:d[key])
}
function highlight48(b,n){
 const q=fold48(query.trim());if(!q)return
 for(const x of b.querySelectorAll('.note-card-title span,.note-card-preview,.note-card-meta span:last-child')){
  let str=x.textContent
  if(x.matches('.note-card-preview')&&!fold48(displayName(n)).includes(q)&&!fold48(str).includes(q)&&fold48(entry48(n).text).includes(q))str=entry48(n).text
  if(!fold48(str).includes(q))continue
  const foldEnd=fold48(str).indexOf(q)+q.length,map=[];let off=0
  for(const c of str){for(let i=0;i<fold48(c).length;i++)map.push(off);off+=c.length;if(map.length>foldEnd)break}
  const i=fold48(str).indexOf(q);if(i<0)continue
  const start=map[i],end=map[i+q.length]??str.length
  x.replaceChildren((start>25?'…':'')+str.slice(Math.max(0,start-25),start),el('mark','',str.slice(start,end)),str.slice(end))
 }
}
function storeQuery(){
 const s=query.trim();if(!s)return
 prefs.queries=[s.slice(0,120),...(prefs.queries||[]).filter(x=>x!==s)].slice(0,10);savePref()
}
function filterStatus(){
 const on=!!(filters48.folder||filters48.from||filters48.to||filters48.types?.length)
 $('reset48').hidden=!on;$('reset48').textContent='Bỏ bộ lọc ×';$('filter48').classList.toggle('filtered',on)
}
function filterMenu(){
 const box=showDialog('Tìm kiếm nâng cao'),q=field47(box,'Từ khóa hoặc #thẻ',query,'search'),f=filters48
 function select(label,rows,val){
  const row=el('label','editField',label),s=el('select','dialog-input')
  for(const [v,t] of rows)s.add(new Option(t,v,false,v===val))
  row.append(s);box.append(row);return s
 }
 const scope=select('Phạm vi',[[view,viewName()],...(view!=='all'?[['all','Tất cả ghi chú']]:[]),...orderedFolders(state.folders).filter(x=>x.id!==view).map(x=>[x.id,folderPath(x.id)])],f.folder||view)
 const types=el('div','chips48'),checks=[]
 box.append(types)
 for(const [k,t] of Object.entries(kinds48)){
  const b=cmd(t,()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true')))
  b.dataset.type=k;b.setAttribute('aria-pressed',String(!!f.types?.includes(k)));checks.push(b);types.append(b)
 }
 const date=select('Thời gian',[['updatedAt','Ngày chỉnh sửa'],['createdAt','Ngày tạo']],f.date)
 const range=el('div','editGrid'),from=field47(range,'Từ ngày',f.from,'date'),to=field47(range,'Đến ngày',f.to,'date')
 box.append(range);const error=el('small','dialog-error');box.append(error)
 function submit(){
  if(from.value&&to.value&&from.value>to.value){error.textContent='Ngày kết thúc phải từ ngày bắt đầu trở đi.';return}
  if(!canSwitch())return
  closeDialog();if(view!==scope.value)selectView(scope.value)
  query=$('search').value=q.value.trim();storeQuery()
  filters48={date:date.value,from:from.value,to:to.value,types:checks.filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.type)}
  renderList()
 }
 action47(box,'Tìm ghi chú',submit);q.onkeydown=e=>{if(e.key==='Enter')submit()}
 if(!pin49.locked&&prefs.queries?.length){
  const history=el('div','chips48');box.append(el('h4','','Tìm gần đây'),history)
  for(const term of prefs.queries)history.append(cmd(term,()=>{q.value=term;q.focus()}))
  const clear=cmd('Xóa lịch sử tìm kiếm',()=>{prefs.queries=[];savePref();history.previousSibling.remove();history.remove();clear.remove()});clear.className='small-link';box.append(clear)
 }
}
function refTargets(q){return visible49().filter(n=>n.id!==selected&&!n.deletedAt&&fold48(displayName(n)).includes(fold48(q)))}
function putLink(n,r){
 if(!canEdit()||!live(n.id))return
 if(r)selectionRange=r
 const a=el('a','','[['+displayName(n)+']]');a.dataset.ref=n.id;a.href='#note'
 insertRich(a.outerHTML+'&nbsp;');$('suggest48').hidden=true
}
function link48(){
 const box=showDialog('Liên kết ghi chú'),q=field47(box,'Nhập tên ghi chú','','search'),list=el('div','choice-list')
 box.append(list)
 function draw(){list.replaceChildren()
  for(const n of refTargets(q.value))action(list,displayName(n)+' · '+folderName(n.folderId),()=>{closeDialog();putLink(n)},'choice')
  if(!list.children.length)list.append(el('p','','Chưa có ghi chú khác phù hợp.'))
 }
 q.oninput=draw;draw();q.focus()
}
function backlinks48(){
 const box=showDialog('Liên kết đến ghi chú này'),list=el('div','choice-list');box.append(list)
 for(const n of visible49())if(!n.deletedAt&&entry48(n).links.includes(selected))action(list,displayName(n),()=>{closeDialog();openNote(n.id)},'choice')
 if(!list.children.length)box.append(el('p','','Chưa có ghi chú nào liên kết đến đây.'))
}
function suggest48(){
 const strip=$('suggest48');strip.hidden=true;strip.replaceChildren()
 const s=getSelection(),node=s.anchorNode
 if(!canEdit()||!s.isCollapsed||node?.nodeType!==3||!page47.contains(node)||node.parentElement.closest('a'))return
 const m=node.data.slice(0,s.anchorOffset).match(/\[\[([^\[\]\n]*?)(\]\])?$/)
 if(!m)return
 const r=s.getRangeAt(0).cloneRange();r.setStart(node,s.anchorOffset-m[0].length)
 const targets=refTargets(m[1]),exact=targets.filter(n=>fold48(displayName(n))===fold48(m[1]))
 if(m[2]&&exact.length===1){putLink(exact[0],r);return}
 for(const n of targets.slice(0,6)){
  const b=cmd(displayName(n)+' · '+folderName(n.folderId),()=>putLink(n,r));b.onmousedown=e=>e.preventDefault();strip.append(b)
 }
 strip.hidden=!strip.children.length
}
function tag48(){
 const box=showDialog('Thêm thẻ'),input=field47(box,'Tên thẻ',''),tags=el('div','chips48')
 const all=new Set(['#ontap','#quantrong',...visible49().filter(n=>!n.deletedAt).flatMap(n=>entry48(n).tags)])
 for(const t of all)tags.append(cmd(t,()=>{input.value=t}))
 box.append(tags);action47(box,'Chèn thẻ',()=>{const tag=input.value.replace(/[^\p{L}\p{M}\p{N}_-]+/gu,'');if(!tag)return;closeDialog();insertRich(' #'+tag+'&nbsp;')})
}
function insertDetails48(d){
 if(!canEdit())return
 restoreSelection()
 const r=getSelection().getRangeAt(0).cloneRange();r.collapse(false)
 const p=el('div');p.append(el('br'))
 const node=r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentElement
 const block=node.closest('p,h1,h2,h3,details,table,ul,ol,blockquote')
 if(block&&page47.contains(block))block.after(d,p)
 else {const frag=document.createDocumentFragment();frag.append(d,p);r.insertNode(frag)}
 place47(p);changed()
}
function makeCard(){
 const box=showDialog('Tạo Flashcard'),q=field47(box,'Câu hỏi'),a=el('textarea','dialog-input'),label=el('label','editField','Đáp án')
 a.value=selectionRange?.toString()||'';a.rows=5;label.append(a);box.append(label)
 action47(box,'Thêm vào ghi chú',()=>{
  if(!q.value.trim()||!a.value.trim()){(!q.value.trim()?q:a).focus();return}
  const d=el('details');d.dataset.card=uid();d.append(el('summary','',q.value.trim()),el('p','',a.value.trim()))
  closeDialog();insertDetails48(d);toast('Đã thêm thẻ ôn tập')
 });q.focus()
}
const due48=c=>!(prefs.reviews?.[c.id]?.next>Date.now())
function cards48(n){
 const all=(n?[n]:visible49().filter(r=>!r.deletedAt)).flatMap(x=>entry48(x).cards)
 const box=showDialog('Ôn Flashcard'),due=all.filter(due48)
 box.append(el('p','',all.length?due.length+' thẻ đến hạn · '+all.length+' thẻ '+(n?'trong ghi chú':'trong thư viện'):'Khi chỉnh sửa, chọn ＋ rồi chọn Tạo Flashcard.'))
 if(due.length)action47(box,'Ôn thẻ đến hạn',()=>study48(due))
 if(all.length)action(box,'Ôn tất cả',()=>study48(all))
 if(n&&canEdit()){
  action(box,'Tạo Flashcard',makeCard)
  if(all.length)action(box,'Quản lý thẻ',()=>choices('Chọn thẻ để sửa',all.map(c=>({label:c.front,action:()=>editCard48(c)}))))
 }
}
function editCard48(c){
 const d=[...page47.querySelectorAll('details[data-card]')].find(x=>selected+':'+x.dataset.card===c.id)
 if(!d||!canEdit())return
 const box=showDialog('Sửa Flashcard'),q=field47(box,'Câu hỏi',c.front),a=el('textarea','dialog-input')
 a.rows=5;a.value=c.back;a.setAttribute('aria-label','Đáp án');box.append(a)
 function finish(){delete prefs.reviews?.[c.id];savePref();closeDialog();changed()}
 action47(box,'Lưu thẻ',()=>{
  if(!q.value.trim()||!a.value.trim()||!canEdit()||!page47.contains(d))return
  d.replaceChildren(el('summary','',q.value.trim()),el('p','',a.value.trim()));finish()
 })
 action(box,'Xóa thẻ',()=>confirmAction('Xóa thẻ?',c.front,()=>{if(canEdit()&&page47.contains(d)){d.remove();finish()}},'Xóa thẻ',true),'danger')
}
function study48(cards){
 let i=0;const repeat=[]
 function draw(){
  if(i===cards.length){
   const box=showDialog('Đã ôn '+i+' thẻ')
   box.append(el('p','',repeat.length?repeat.length+' thẻ cần luyện thêm.':'Bạn đã nhớ tất cả thẻ trong lượt này.'))
   if(repeat.length)action47(box,'Ôn lại thẻ chưa thuộc',()=>study48(repeat))
   action(box,'Hoàn tất',closeDialog);renderNav();renderList();return
  }
  const c=cards[i],box=showDialog('Ôn tập · '+(i+1)+' / '+cards.length),front=el('div','face48',c.front)
  box.append(el('small','',displayName(c.n)),front)
  const show=action47(box,'Hiển thị đáp án',()=>{
   show.remove();const row=el('div','grades48')
   box.append(el('div','answer48',c.back),row)
   const interval=Math.min(90,Math.max(3,(prefs.reviews?.[c.id]?.days||0)*2))
   for(const [name,days,time] of [['Chưa nhớ',0,'10 phút'],['Khó',1,'1 ngày'],['Đã nhớ',interval,interval+' ngày']]){
    const b=cmd(name,()=>{
     prefs.reviews??={};prefs.reviews[c.id]={days,next:Date.now()+(days?days*86400000:600000)}
     if(days<2)repeat.push(c);savePref();i++;draw()
    });b.append(el('small','',time));row.append(b)
   }
  })
 }
 draw()
}
function init48(){
 $('filter48').onclick=filterMenu;$('reset48').onclick=()=>{filters48={};renderList()}
 $('search').onkeydown=e=>{if(e.key==='Enter'){storeQuery();e.target.blur()}}
 window.addEventListener('pagehide',stopMedia48)
 page47.addEventListener('input',e=>{if(!e.isComposing)queueMicrotask(suggest48)})
 page47.addEventListener('compositionend',()=>queueMicrotask(suggest48))
 page47.addEventListener('click',()=>$('suggest48').hidden=true)
 for(const root of [page47,$('sideBody')])root.addEventListener('click',e=>{
  const a=e.target.closest('a[data-ref]');if(!a)return
  e.preventDefault();if(live(a.dataset.ref))openNote(a.dataset.ref);else toast('Ghi chú đã bị xóa hoặc chưa đồng bộ.')
 })
 $('dialog').addEventListener('close',()=>{if(!$('dialog').open)stopMedia48()})
}
const audio48=src=>/^data:audio\/(webm|ogg|mp4);base64,/.test(src)
let cancel48=null
function stopMedia48(){
 const cancel=cancel48;cancel48=null;cancel?.()
 for(const audio of $('dialog').querySelectorAll('audio'))audio.pause()
}
function player48(box,src){
 const audio=el('audio');audio.controls=true;audio.src=src;audio.preload='metadata'
 const speeds=el('div','chips48')
 for(const v of [.75,1,1.25,1.5,2]){
  const b=cmd(v+'×',()=>{audio.playbackRate=v;for(const x of speeds.children)x.setAttribute('aria-pressed',String(x===b))})
  b.setAttribute('aria-pressed',String(v===1));speeds.append(b)
 }
 box.append(audio,speeds)
}
function play48(n,id,src,label){
 const box=showDialog(label);player48(box,src)
 const save=el('a','secondary','Tải về');save.href=src;save.download=label+'.'+src.split(';')[0].split('/')[1]
 const bar=el('div','dialog-actions');bar.append(save)
 if(canEdit()&&note()===n)bar.append(cmd('Gỡ tệp',()=>{stopMedia48();removeFile(n,id)}));box.append(bar)
}
function asData48(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)})}
function record48(){
 stopMedia48()
 const n=note(),box=showDialog('Ghi âm'),status=el('p','','Chỉ bật micro khi bạn nhấn bắt đầu.'),picker=el('input')
 picker.type='file';picker.accept='audio/webm,audio/mp4,audio/ogg,.m4a';picker.hidden=true
 box.append(status,picker)
 async function preview(blob){
  if(!box.isConnected||!$('dialog').open)return
  if(!blob.size||!['audio/webm','audio/mp4','audio/ogg'].includes(blob.type)){status.textContent='Hãy chọn tệp WebM, M4A hoặc Ogg.';return}
  const src=await asData48(blob)
  box.replaceChildren(box.firstChild);player48(box,src)
  const title=field47(box,'Tên bản ghi','Ghi âm '+new Date().toLocaleString('vi-VN'))
  action47(box,'Đính kèm bản ghi',async()=>{
   if(!canEdit()||n!==note()||!canSwitch())return
   $('addPhoto').disabled=true
   try{
    const id=await digest(src);await photoTxn('readwrite',s=>s.put(src,id))
    if(!box.isConnected||!$('dialog').open||n!==note()||!canEdit())return
    const span=el('span','',title.value.trim().slice(0,150)||'Ghi âm');span.contentEditable='false';span.dataset.kind='audio';span.dataset.file=id
    stopMedia48();closeDialog();includeFiles(n,[id],span.outerHTML+'&nbsp;')
   }catch(e){photoError(e)}finally{$('addPhoto').disabled=false}
  })
  action(box,'Ghi lại',()=>{stopMedia48();record48()})
 }
 picker.onchange=()=>{const f=picker.files[0];if(f)preview(f.slice(0,f.size,/\.m4a$/i.test(f.name)?'audio/mp4':f.type))}
 const upload=action(box,'Chọn tệp âm thanh',()=>picker.click())
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status.textContent='Thiết bị chưa hỗ trợ ghi trực tiếp. Có thể đính kèm WebM, M4A hoặc Ogg.';return}
 const start=action47(box,'Bắt đầu ghi âm',async()=>{
  start.disabled=upload.disabled=true;let stream,rec,timer,discard=false
  const release=()=>{clearInterval(timer);stream?.getTracks().forEach(t=>t.stop())}
  cancel48=()=>{discard=true;if(rec?.state==='recording')rec.stop();release()}
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(discard||!box.isConnected||!$('dialog').open){release();return}
   const type=['audio/webm','audio/mp4','audio/ogg'].find(t=>MediaRecorder.isTypeSupported(t))
   if(!type)throw Error()
   rec=new MediaRecorder(stream,{mimeType:type});const parts=[],since=Date.now()
   rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
   rec.onstop=()=>{release();if(!discard){cancel48=null;preview(new Blob(parts,{type})).catch(photoError)}}
   rec.onerror=()=>{discard=true;release();status.textContent='Ghi âm bị gián đoạn.';upload.disabled=false}
   rec.start(1000);status.textContent='● Đang ghi · 0 giây'
   timer=setInterval(()=>status.textContent='● Đang ghi · '+Math.floor((Date.now()-since)/1000)+' giây',1000)
   start.textContent='Dừng và nghe lại';start.disabled=false;start.onclick=()=>{start.disabled=true;rec.stop()}
  }catch{release();status.textContent='Không bật được micro. Kiểm tra quyền truy cập hoặc chọn tệp âm thanh.';start.disabled=upload.disabled=false}
 })
}
function dictate48(){
 const box=showDialog('Đọc thành chữ'),engine=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!engine){box.append(el('p','','Trình duyệt chưa hỗ trợ. Bạn có thể dùng nút micro trên bàn phím điện thoại.'));return}
 const status=el('p','','Trình duyệt có thể gửi âm thanh đến dịch vụ nhận dạng. Tránh đọc thông tin nhận diện bệnh nhân.'),text=el('textarea','dialog-input')
 text.rows=5;box.append(status,text)
 const b=action47(box,'Bắt đầu đọc tiếng Việt',()=>{
  const rec=new engine();rec.lang='vi-VN';rec.continuous=true
  cancel48=()=>rec.abort();rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)text.value+=e.results[i][0].transcript+' '}
  rec.onend=()=>{b.disabled=false;stop.hidden=true}
  rec.onerror=()=>status.textContent='Không nhận được giọng nói. Kiểm tra micro và kết nối.'
  rec.start();b.disabled=true;stop.hidden=false
 })
 const stop=action(box,'Dừng đọc',()=>stopMedia48());stop.hidden=true
 action(box,'Chèn văn bản',()=>{if(text.value.trim()){stopMedia48();closeDialog();format('insertText',text.value.trim())}})
}
function pickOCR(){
 const box=showDialog('Đọc chữ từ ảnh'),picker=el('input');picker.type='file';picker.accept='image/*';picker.hidden=true
 box.append(picker);action47(box,'Chọn ảnh trên thiết bị',()=>picker.click())
 picker.onchange=async()=>{const file=picker.files[0];if(file&&file.type!=='image/svg+xml')ocr48(await asData48(file))}
 const grid=el('div','editGrid');box.append(grid)
 for(const id of note().photos)photoData(id).then(src=>{
  if(!src.startsWith('data:image/jpeg;'))return
  const img=el('img','ocrThumb');img.src=src;img.alt='Chọn ảnh trong ghi chú'
  const b=cmd('Nhận dạng ảnh',()=>ocr48(src),'');b.append(img);grid.append(b)
 }).catch(()=>{})
}
function ocr48(src){
 stopMedia48()
 const box=showDialog('Nhận dạng chữ tiếng Việt'),status=el('p','','Đang tải bộ nhận dạng. Lần đầu cần kết nối mạng.'),text=el('textarea','dialog-input'),frame=el('iframe')
 text.rows=7;text.placeholder='Kiểm tra lại nội dung trước khi chèn';text.hidden=true
 box.append(status,text);const n=note(),apply=action47(box,'Chèn văn bản',()=>{
  if(!text.value.trim()||note()!==n||!canEdit())return
  closeDialog();format('insertText','\n'+text.value.trim()+'\n')
 });apply.hidden=true
 // Run the OCR package in a separate opaque origin without access to the notebook.
 frame.hidden=true;frame.sandbox='allow-scripts'
 const timeout=setTimeout(()=>finish(''),120000)
 function cleanup(){clearTimeout(timeout);window.removeEventListener('message',receive);frame.remove()}
 cancel48=cleanup
 function finish(str){
  cleanup();if(!box.isConnected)return
  status.textContent=str?'Kiểm tra lại tên, số và đơn vị trước khi lưu.':'Không đọc được chữ hoặc không tải được bộ nhận dạng. Thử ảnh rõ hơn và kiểm tra mạng.'
  text.hidden=apply.hidden=false;text.value=str
  if(!str)action(box,'Thử lại',()=>ocr48(src))
 }
 function receive(e){
  if(!frame.contentWindow||e.source!==frame.contentWindow)return
  if(e.data?.ready)frame.contentWindow.postMessage({src},'*')
  if(typeof e.data?.result==='string')finish(e.data.result)
  if(typeof e.data?.progress==='number')status.textContent='Đang nhận dạng · '+Math.round(100*e.data.progress)+'%'
 }
 window.addEventListener('message',receive)
 frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net; worker-src blob:; connect-src https://cdn.jsdelivr.net blob: data:; img-src data: blob:"><script src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js"></script><script>
 onmessage=async e=>{
  if(e.source!==parent||!e.data.src)return
  try{
   const worker=await Tesseract.createWorker('vie',1,{cacheMethod:'none',workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',langPath:'https://cdn.jsdelivr.net/npm/@tesseract.js-data/vie@1.0.0/4.0.0_best_int',logger:m=>{if(m.status==='recognizing text')parent.postMessage({progress:m.progress},'*')},errorHandler:()=>parent.postMessage({result:''},'*')})
   const out=await worker.recognize(e.data.src);parent.postMessage({result:out.data.text.trim()},'*');worker.terminate()
  }catch{parent.postMessage({result:''},'*')}
 };parent.postMessage({ready:true},'*')</script>`
 box.append(frame)
}
