'use strict';
const KEY='uniease1', PREF='so-tay:preferences:v1', APP='so-tay', VERSION=1;
const $=id=>document.getElementById(id), uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const now=()=>new Date().toISOString();
const validDate=v=>typeof v==='string'&&!isNaN(Date.parse(v))?new Date(v).toISOString():now();
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
const allowedTags=new Set(['P','DIV','BR','B','STRONG','I','EM','U','S','STRIKE','H1','H2','H3','H4','UL','OL','LI','BLOCKQUOTE','SPAN','HR','PRE','CODE','TABLE','CAPTION','THEAD','TBODY','TFOOT','TR','TH','TD','SUB','SUP','A','MARK','FONT','IMG','DETAILS','SUMMARY']);
function cleanHTML(value){
  const source=document.createElement('template');source.innerHTML=String(value??'');
  const fragment=document.createElement('div');
  function copy(n,dst){
    if(n.nodeType===3){dst.append(document.createTextNode(n.data));return}
    if(n.nodeType!==1)return;
    if(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','TEMPLATE','LINK','META','BASE'].includes(n.tagName))return;
    if(!allowedTags.has(n.tagName)){for(const c of n.childNodes)copy(c,dst);return}
    const p=document.createElement(n.tagName.toLowerCase());
    if(n.tagName==='A'&&/^([89]|1[0-9]|2[01])(:\d{1,3})?$/.test(n.dataset.tool||'')){p.dataset.tool=n.dataset.tool;if(n.dataset.inputs?.length<8000)p.dataset.inputs=n.dataset.inputs;p.href='#tool';p.textContent=n.textContent;dst.append(p);return}
    if(n.tagName==='SPAN'&&['cloze','columns','three','bookmark'].includes(n.dataset.kind))p.dataset.kind=n.dataset.kind
    if(n.tagName==='A'&&n.dataset.ref&&n.dataset.ref.length<=500){p.dataset.ref=n.dataset.ref;p.href='#note';p.textContent=n.textContent;dst.append(p);return}
    if(n.tagName==='DETAILS'&&/^[a-zA-Z0-9-]{1,100}$/.test(n.dataset.card||''))p.dataset.card=n.dataset.card
    if(n.tagName==='IMG'||n.tagName==='SPAN'&&n.hasAttribute('data-file')){
      if(!/^[a-f0-9]{64}$/.test(n.dataset.file))return
      p.dataset.file=n.dataset.file
      if(n.tagName==='IMG'){
        if(/^(?:[1-9][0-9]|100)$/.test(n.dataset.width||'')){p.dataset.width=n.dataset.width;p.style.width=n.dataset.width+'%'}
        p.alt=(n.alt||'Ảnh').slice(0,160)
        p.dataset.size=['s','m','l','full'].includes(n.dataset.size)?n.dataset.size:'full'
      }else{
        if(n.dataset.kind==='audio')p.dataset.kind='audio';p.contentEditable='false';p.textContent=n.textContent.slice(0,180)
      }
      dst.append(p);return
    }
    if(n.tagName==='A'&&/^https?:\/\//i.test(n.getAttribute('href')||'')){p.href=n.href;p.target='_blank';p.rel='noopener noreferrer'}
    if(n.tagName==='BLOCKQUOTE'&&n.classList.contains('notice'))p.className='notice'
    if(n.tagName==='CODE'&&n.classList.contains('math'))p.className='math'
    if(['TD','TH'].includes(n.tagName))for(const a of ['colSpan','rowSpan'])if(n[a]>1&&n[a]<=100)p[a]=n[a]
    if(['TD','TH'].includes(n.tagName)&&/^[1-9]\d?$/.test(n.dataset.col||'')){p.dataset.col=n.dataset.col;p.style.width=n.dataset.col+'%'}
    if(n.tagName==='FONT'&&n.color&&/^[a-z0-9#]+$/i.test(n.color))p.style.color=n.color
    for(const key of ['color','backgroundColor','fontWeight','fontStyle','textDecorationLine','textAlign']){
      const v=n.style?.[key]
      if(v&&/^[a-z0-9#(),.% -]+$/i.test(v)&&!v.includes('var('))p.style[key]=v
    }
    if(n.tagName==='UL' &&n.classList.contains('checklist'))p.className='checklist';
    if(n.tagName==='LI'&&n.getAttribute('data-done')==='true')p.dataset.done='true';
    for(const c of n.childNodes)copy(c,p);
    dst.append(p);
  }
  for(const n of source.content.childNodes)copy(n,fragment);
  return fragment.innerHTML;
}
const textCacheUE=new WeakMap()
function notePlain(n){
 const prev=textCacheUE.get(n)
 if(prev&&prev.body===n.body)return prev.value
 const value=plain(n.body)
 textCacheUE.set(n,{body:n.body,value})
 return value
}
function plain(html){const d=new DOMParser().parseFromString(String(html||'').replace(/<\/?(?:div|p|li|h[1-6]|blockquote)\b[^>]*>|<br\s*\/?\s*>/gi,' '),'text/html');return (d.body.textContent||'').replace(/\s+/g,' ').trim()}
function synced6(n){return !!n&&!!n.anchor&&(!prefs.drive6||prefs.drive6[n.id]===n.rev)}
const current=()=>JSON.parse(localStorage.getItem(KEY)||'null')||{tasks:[],pins:[1],notes:[]}
const bookRaw=()=>{const book=current().book;return book?JSON.stringify(book):null}
function texts(s){
 return s.notes.filter(n=>!n.deletedAt).map(n=>[n.title,notePlain(n)].filter(Boolean).join('\n'))
}
function stripped(d){const x={...d};delete x.book;return x}
function writeBook(s,d=current()){
 localStorage.setItem(KEY,JSON.stringify({...d,notes:texts(s),book:s}))
}
function legacy(lines){
 const t=now(),folders=[{id:'personal',name:'Cá nhân'},{id:'work',name:'Công việc'}]
 const notes=lines.map((v,i)=>{
  const parts=v.split('\n'),title=parts.shift().slice(0,250)
  const rest=v.slice(title.length).replace(/^\n/,'')
  const body=rest.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\n','<br>')
  return {id:uid(),title,body,createdAt:t,updatedAt:t,folderId:null,pinned:false,deletedAt:null,photos:[]}
 })
 return {folders,notes,graves:[],lastExport:null}
}
function initial(){return legacy(current().notes||[])}
function normalize(raw){
  if(!raw||typeof raw!=='object'||!Array.isArray(raw.folders)||!Array.isArray(raw.notes))throw Error('Dữ liệu không có danh sách thư mục và ghi chú.');
  if(raw.folders.length>10000||raw.notes.length>100000)throw Error('Tệp chứa quá nhiều mục.');
  const fids=new Set(),nids=new Set();
  const folders=raw.folders.map(f=>{
    if(!f||typeof f.id!=='string'||!f.id||['all','pinned','trash','unfiled'].includes(f.id)||fids.has(f.id)||typeof f.name!=='string'||!f.name.trim())throw Error('Thư mục không hợp lệ hoặc trùng mã.');
    fids.add(f.id);return {id:f.id,name:f.name.trim().slice(0,100),parent:typeof f.parent==='string'?f.parent:null};
  });
  tidyFolders(folders);const notes=raw.notes.map(n=>{
    if(!n||typeof n.id!=='string'||!n.id||nids.has(n.id)||typeof n.title!=='string'||typeof n.body!=='string')throw Error('Ghi chú không hợp lệ hoặc trùng mã.');
    nids.add(n.id);
    return {rev:n.rev,owner:n.owner,past:n.past||[],bases:n.bases||[],anchor:!!n.anchor,conflict:!!n.conflict,id:n.id,photos:Array.isArray(n.photos)?n.photos.filter(x=>typeof x==='string'):[],folderId:fids.has(n.folderId)?n.folderId:null,title:n.title.slice(0,250),body:cleanHTML(n.body),createdAt:validDate(n.createdAt),updatedAt:validDate(n.updatedAt),pinned:n.pinned===true,deletedAt:n.deletedAt?validDate(n.deletedAt):null};
  });
  return {folders,notes,graves:raw.graves||[],lastExport:typeof raw.lastExport==='string'?validDate(raw.lastExport):null};
}
let state, prefs={}, storageOk=true, readBlocked=false, unsaved=false, lastWritten=null;
try{const raw=bookRaw();lastWritten=raw;state=raw?normalize(JSON.parse(raw)):initial()}catch(e){state={folders:[],notes:[],lastExport:null};storageOk=false;readBlocked=true;unsaved=true}
try{const p=JSON.parse(localStorage.getItem(PREF)||'{}');prefs=p&&typeof p==='object'&&!Array.isArray(p)?p:{}}catch{}
let view='all',selected=state.notes.find(n=>!n.deletedAt)?.id||null,sort=['updated','created','title'].includes(prefs.sort)?prefs.sort:'updated',query='',focusMode=false,toastTimer,selectionRange=null;
function warn(message){$('warning').textContent=message;$('warning').hidden=!message}
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2800)}
function persist(exact=false){
  if(readBlocked){storageOk=false;unsaved=true;warn('Không đọc được dữ liệu cũ. Dữ liệu gốc vẫn được giữ.');updateStatus();return false}
  try{
    const stored=current(),prior=stored.book||null;
    if((prior?JSON.stringify(prior):null)!==lastWritten){throw new Error('Kho dữ liệu đã thay đổi ở thẻ khác.')}
    if(!exact)stampChanges(state,prior);const raw=JSON.stringify(state);
    writeBook(state,stored);track49(prior,state);lastWritten=raw;storageOk=true;unsaved=false;warn('');updateStatus();return true;
  }catch(e){window.backupDraft7?.();storageOk=false;unsaved=true;warn(e.message.includes('thẻ khác')?'Dữ liệu thay đổi ở thẻ khác. Sao chép nội dung vừa sửa trước khi tải lại.':'Không thể lưu cục bộ (bộ nhớ có thể đầy). Hãy sao chép nội dung vừa sửa trước khi đóng.');updateStatus();return false}
}
function savePref(){try{localStorage.setItem(PREF,JSON.stringify(prefs));return true}catch{warn('Thiếu dung lượng lưu tùy chọn và lịch học. Hãy xuất bản sao.');return false}}
function updateStatus(){
  $('savedStatus').textContent=storageOk&&!unsaved?(navigator.onLine?'✓ Đã lưu tự động':'Ngoại tuyến · Đã lưu trên máy'):'⚠ Chưa lưu được';
  $('savedStatus').classList.toggle('error',!storageOk||unsaved);
  $('localStatus').textContent=storageOk&&!unsaved?state.notes.filter(n=>!n.deletedAt).length+(window.tempBook6?' ghi chú tạm trong tab':' ghi chú trên thiết bị'):'Chưa lưu được dữ liệu';
}
function applyTheme(dark,vintage,night,soft){
 if(dark===undefined){
  const saved=readBlocked?{}:current()
  dark=!!saved.dark
  vintage=saved.vintage===undefined?saved.dark===undefined:!!saved.vintage
  night=!!saved.night55
  soft=!!saved.softUI
 }
 theme49(dark,vintage,night,soft)
}
function setScreen(s){if(s==='editor'&&!canvas.clientHeight)canvas.docId=null;if(s!=='editor'){remember();if(focusMode)toggleFocus();closePane()}if(s!=='editor'&&editing)setEditMode(false);$('app').dataset.screen=s}
function note(){return byId(selected)||null}
function folder(id){return state.folders.find(f=>f.id===id)}
function folderName(id){return folder(id)?.name||'Chưa phân loại'}
function navRow(id,label,icon,count,custom=false){
  const row=el('div','nav-row'+(view===id?' active':''));
  const btn=el('button','nav-main');btn.type='button';btn.append(el('span','nav-icon',icon),el('span','nav-name',label),el('span','nav-count',String(count)));btn.title=label;btn.onclick=()=>selectView(id);row.append(btn);
  if(custom){const more=el('button','folder-menu','⋯');more.title='Quản lý thư mục '+label;more.setAttribute('aria-label',more.title);more.onclick=()=>folderMenu(id);row.append(more)}
  return row;
}
function renderNav(){
  const nav=$('nav');nav.replaceChildren();
  const active=visible49().filter(n=>!n.deletedAt);
  nav.append(el('div','nav-heading','THƯ VIỆN'),navRow('all','Tất cả ghi chú','▤',active.length),navRow('pinned','Đã ghim','◆',active.filter(n=>n.pinned).length),navRow('recent','Đã xem gần đây','◷',active.filter(n=>recentIds.includes(n.id)).length),navRow('trash','Thùng rác','▧',visible49().length-active.length));
  const h=el('div','nav-heading','THƯ MỤC'),btn=el('button','add-folder','＋');btn.title='Thêm thư mục';btn.setAttribute('aria-label','Thêm thư mục');btn.onclick=()=>folderForm();h.append(btn);nav.append(h);
  nav.append(navRow('unfiled','Chưa phân loại','▱',active.filter(n=>!n.folderId).length));
  tree48(nav,active);window.archiveRow7?.(nav);pinNav49(nav)
}
const dateFmt=new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'});
const fullDate=new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
function cardDate(s){const d=new Date(s);return d.toDateString()===new Date().toDateString()?d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}):dateFmt.format(d)}
function filtered(){
  const rows=notesForView().filter(n=>matches48(n,query,filters48));
  if(view==='recent')return rows.sort((a,b)=>recentIds.indexOf(a.id)-recentIds.indexOf(b.id));return rows.sort((a,b)=>sort==='title'?displayName(a).localeCompare(displayName(b),'vi'):sort==='created'?b.createdAt.localeCompare(a.createdAt):view==='trash'?b.deletedAt.localeCompare(a.deletedAt):b.updatedAt.localeCompare(a.updatedAt));
}
let listTimerUE
function renderList(){
  clearTimeout(listTimerUE)
  $('sectionTitle').textContent=viewName();filterStatus();const rows=filtered();$('count').textContent=rows.length+' ghi chú';
  $('sortText').hidden=view==='recent';$('sortText').textContent=({updated:'Mới nhất',created:'Ngày tạo',title:'Tên A–Z'})[sort]+' ▾';
  const list=$('noteList');list.replaceChildren();
  if(!rows.length){
    const empty=el('div','empty-list');empty.append(el('div','empty-symbol',query?'⌕':'▤'),el('strong','',query||!$('reset48').hidden?'Không tìm thấy ghi chú':view==='trash'?'Thùng rác trống':'Chưa có ghi chú'),el('span','',query||!$('reset48').hidden?'Thử từ khóa khác hoặc bỏ bộ lọc.':view==='trash'?'Ghi chú đã xóa sẽ xuất hiện ở đây.':'Nhấn Ghi chú mới để bắt đầu.'));
    list.append(empty);return;
  }
  function add(n){const b=el('button','note-card'+(selected===n.id?' selected':''));b.type='button';b.dataset.id=n.id;b.onclick=()=>{openNote(n.id);window.jump6?.(query)};if(!n.deletedAt)swipe(b,n);
    const title=el('div','note-card-title');title.append(el('span','',(n.conflict?'⚠ ':'')+displayName(n)));
    const tile=el('span','note-tile'+(n.pinned?' pinned':''));tile.setAttribute('aria-hidden','true')
    tile.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(n.pinned?'M8 3h8l-1 8 4 4H5l4-4zM12 15v6':'M5 3h14v12l-6 6H5zM13 21v-6h6M9 8h6M9 12h3')+'"/></svg>'
    const look=prefs.look6?.[n.id];if(look?.icon)tile.textContent=look.icon;if(look?.color)tile.style.borderBottom='3px solid '+look.color
    b.append(tile,title,el('span','note-card-preview',(n.photos?.length?'▧ '+n.photos.length+' tệp  ·  ':'')+(previewText(n)|| (n.photos?.length||notePlain(n)?'':'Chưa có nội dung'))));const meta=el('span','note-card-meta');meta.append(el('span','',(synced6(n)?'':'○ ')+cardDate(n.deletedAt||n.updatedAt)),el('span','',folderName(n.folderId)));b.append(meta);highlight48(b,n);list.append(b)}
  const pinned=rows.filter(n=>n.pinned),rest=rows.filter(n=>!n.pinned);
  if(view!=='recent'&&view!=='trash'&&view!=='pinned'&&pinned.length){list.append(el('div','group-label','Đã ghim'));pinned.forEach(add);if(rest.length){list.append(el('div','group-label','Ghi chú khác'));rest.forEach(add)}}else rows.forEach(add);
}
function selectView(id){if(!canSwitch())return;if(editing)last49.delete(editing.id);filters48={};remember();editing=null;view=id;query='';$('search').value='';const rows=filtered();selected=rows.find(n=>n.id===selected)?.id||rows[0]?.id||null;setScreen('list');renderAll()}
function keepVisibleTab(){
 if(canvas.clientHeight&&canvas.docId===selected&&live(selected)&&!tabs.includes(selected))visit(note())
}
function openNote(id,closing=false){
 speech49();storeQuery();
 if(!canSwitch())return
 const target=byId(id);if(!target)return
 if(editing)last49.delete(editing.id);if(!closing)keepVisibleTab()
 remember();if(focusMode)toggleFocus()
 if(sideId===id)sideId=selected
 if(target.deletedAt)closePane()
 editing=null;selected=id;visit(target);setScreen('editor');renderAll()
}
function updateWordCount(){const n=note();const text=n?notePlain(n):'';$('wordCount').textContent=(text?text.split(/\s+/).length:0)+' từ'+(text?' · '+Math.ceil(text.split(/\s+/).length/220)+' phút':'')}
let editing=null;
function canEdit(){return !!editing&&editing===note()&&!editing.deletedAt}
function setEditMode(enabled){
 if(editing)last49.delete(editing.id);
 $('suggest48').hidden=true;
 const n=note();editing=enabled&&n&&!n.deletedAt?n:null;

 const on=canEdit();selectionRange=null;
 $('editSwitch').hidden=!n||!!n.deletedAt;
 $('editSwitch').textContent=on?'Xong':'Chỉnh sửa';
 $('editSwitch').className=on?'primary':'secondary';
 $('toolbar').hidden=$('editorActions').hidden=!on;
 $('listen73').hidden=$('noteMore').hidden=$('reading').hidden=!n||!!n.deletedAt
 $('primary').classList.toggle('writing',on)
 $('primary').classList.toggle('autoTitle',!!n&&!n.title.trim())
 $('noteTitle').readOnly=$('noteTitle').hidden=!on;
 $('viewTitle').hidden=on||!!(n&&!n.title.trim()&&notePlain(n));$('viewTitle').textContent=n?displayName(n):'';
 $('noteBody').contentEditable=String(on);
 $('noteBody').setAttribute('aria-readonly',String(!on));
 $('savedStatus').hidden=!on&&storageOk;
}
$('listen73').onclick=()=>listen73()
$('editSwitch').onclick=()=>{if(canEdit()){if($('addPhoto').disabled){toast('Đang lưu tệp, vui lòng đợi.');return}changed();if(unsaved){toast('Chưa lưu được. Hãy sao chép nội dung vừa sửa.');return}setEditMode(false)}else setEditMode(true)};
function renderEditor(){CSS.highlights?.delete('find6');
  selectionRange=null;const n=note();renderPhotos(n);
  $('emptyEditor').hidden=!!n;$('editor').hidden=!n;setEditMode(canEdit());$('trashBar').hidden=!n?.deletedAt;
  $('crumb').textContent='';$('crumb').append(el('span','folder-dot'),document.createTextNode(n?folderName(n.folderId):viewName()));
  if(!n){$('noteBody').replaceChildren();$('noteTitle').value='';updateWordCount();return}
  $('noteTitle').value=n.title;$('noteBody').innerHTML=n.body;hydrate($('noteBody'),n);
  $('noteDate').textContent='Cập nhật '+fullDate.format(new Date(n.updatedAt));$('pinnedLabel').hidden=!n.pinned;
  $('pinBtn').classList.toggle('active',n.pinned);$('pinBtn').textContent=n.pinned?'◆':'♢';$('pinBtn').title=n.pinned?'Bỏ ghim':'Ghim ghi chú';$('pinBtn').setAttribute('aria-label',$('pinBtn').title);updateWordCount();updateStatus();
}
function renderAll(){remember();renderNav();renderList();renderEditor();updateStatus();workspace()}
function changed(){if(!canEdit())return;const n=note();if(!n||n.deletedAt)return;const t=$('noteTitle').value,b=cleanHTML($('noteBody').innerHTML);if(n.title===t&&n.body===b)return;const was=n.body;n.title=t;n.body=b;n.updatedAt=now();persist();if(was.includes('data-file=')&&was.split('data-file=').length!==b.split('data-file=').length)renderPhotos(n);refreshName(n);$('noteDate').textContent='Cập nhật '+fullDate.format(new Date(n.updatedAt));updateWordCount();clearTimeout(listTimerUE);listTimerUE=setTimeout(()=>{renderList();renderNav()},200)}
async function newNote(){
  if(pin49.locked&&(folderBlocked49(view)||pin49.read().book||pin49.read().app)&&!await pin49.ask())return;
  if(!canSwitch())return;keepVisibleTab();remember();if(focusMode)toggleFocus()
  const id=uid(),t=now(),folderId=folder(view)?view:null;
  state.notes.unshift({id,photos:[],folderId,title:'',body:'',createdAt:t,updatedAt:t,pinned:view==='pinned',deletedAt:null});
  if(view==='trash'||smart48.has(view)||view.startsWith('#'))view='all';filters48={};query='';$('search').value='';selected=id;visit(note());persist();setScreen('editor');renderAll();setEditMode(true);$('noteBody').focus();
}
function confirmAction(title,message,action,button='Xác nhận',danger=false){
  const box=showDialog(title);box.append(el('p','',message));const actions=el('div','dialog-actions'),cancel=el('button','secondary','Hủy'),ok=el('button',danger?'danger':'primary',button);cancel.onclick=closeDialog;ok.onclick=()=>{closeDialog();action()};actions.append(cancel,ok);box.append(actions)
}
function showDialog(title){
  $('dialog').classList.remove('viewer');const box=el('div','dialog-inner'),head=el('div','dialog-head'),close=el('button','icon','×');close.setAttribute('aria-label','Đóng');close.onclick=closeDialog;head.append(el('h2','',title),close);box.append(head);$('dialogContent').replaceChildren(box);if(!$('dialog').open)$('dialog').showModal();return box;
}
function closeDialog(){if($('dialog').open)$('dialog').close()}
function choices(title,items){const box=showDialog(title),list=el('div','choice-list');for(const item of items){const b=el('button','choice'+(item.selected?' selected':'')+(item.danger?' danger-color':''),item.label);b.onclick=()=>{closeDialog();item.action()};list.append(b)}box.append(list);return box}
function folderForm(id,parent=null){
  const existing=folder(id),box=showDialog(existing?'Đổi tên thư mục':'Thư mục mới'),form=el('form'),label=el('label','','Tên thư mục'),input=el('input','dialog-input');input.value=existing?.name||'';input.placeholder='Ví dụ: Công việc';input.required=true;input.maxLength=100;label.htmlFor='folderName';input.id='folderName';
  const msg=el('p','dialog-error');const actions=el('div','dialog-actions'),cancel=el('button','secondary','Hủy'),submit=el('button','primary',existing?'Lưu':'Tạo thư mục');cancel.type='button';cancel.onclick=closeDialog;submit.type='submit';actions.append(cancel,submit);form.append(label,input,msg,actions);box.append(form);
  form.onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!name)return;if(state.folders.some(f=>f.id!==id&&(f.parent||null)===(existing?.parent||parent)&&f.name.toLocaleLowerCase('vi')===name.toLocaleLowerCase('vi'))){msg.textContent='Tên thư mục đã tồn tại.';return}if(existing){existing.name=name;persist();renderAll()}else{const f={id:uid(),name,parent};prefs.collapsed=(prefs.collapsed||[]).filter(k=>k!==parent);state.folders.push(f);persist();selectView(f.id)}closeDialog();toast(existing?'Đã đổi tên thư mục':'Đã tạo thư mục')};input.focus();
}
async function folderMenu(id){if(pin49.locked&&!await pin49.ask())return;const f=folder(id);if(!f)return;choices(folderPath(id),[{label:pinLabel49('folders',id),action:()=>toggle49('folders',id)},{label:'Biểu tượng và màu',action:()=>folderStyle49(id)},{label:'Xuất thư mục',action:()=>export49(null,id)},{label:'Thêm thư mục con',action:()=>folderForm(null,id)},{label:'Di chuyển thư mục',action:()=>moveFolder(f)},{label:'Đổi tên',action:()=>folderForm(id)},{label:'Xóa thư mục',danger:true,action:()=>confirmAction('Xóa thư mục','Các ghi chú trong thư mục sẽ được chuyển sang Chưa phân loại, không bị xóa. Thư mục con sẽ chuyển lên một cấp.',()=>{state.folders=state.folders.filter(x=>x.id!==id);for(const child of state.folders)if(child.parent===id)child.parent=f.parent||null;for(const n of state.notes)if(n.folderId===id)n.folderId=null;persist();if(view===id)selectView('unfiled');else renderAll();toast('Đã xóa thư mục')},'Xóa thư mục',true)}])}
function removeNote(){chooseRemoval57(note())}
function chooseRemoval57(n){
 if(!n||n.deletedAt||byId(n.id)!==n||!canSwitch())return
 const box=choices('Xóa ghi chú?',[
  {label:'Chuyển vào thùng rác',action:()=>commitRemoval57(n,false)},
  {label:'Xóa vĩnh viễn',danger:true,action:()=>confirmRemoval57(n)},
  {label:'Hủy',action:()=>{}}
 ])
 const label=el('p','',displayName(n).slice(0,100))
 label.style.overflowWrap='anywhere'
 box.querySelector('.choice-list').before(label)
}
function confirmRemoval57(n){
 if(!n||byId(n.id)!==n||!canSwitch())return
 confirmAction('Xóa vĩnh viễn?', '“'+displayName(n).slice(0,100)+'” sẽ bị xóa cùng lịch sử phiên bản. Không thể hoàn tác.',()=>commitRemoval57(n,true),'Xóa vĩnh viễn',true)
}
function commitRemoval57(n,permanent){
 if(byId(n.id)!==n||(!permanent&&n.deletedAt)){toast('Ghi chú đã thay đổi hoặc bị khóa. Hãy mở lại.');return}
 if(!canSwitch())return
 const previous=state
 // Stage the change separately so a failed write cannot leave a pending deletion.
 state={...previous,graves:[...(previous.graves||[])],notes:permanent?
  previous.notes.filter(x=>x.id!==n.id):
  previous.notes.map(x=>x===n?{...x,deletedAt:now()}:x)}
 if(!persist()){
  state=previous;updateStatus();toast('Chưa xóa được ghi chú.');return
 }
 if(permanent)discardPhotos(n.photos)
 if(selected===n.id){selected=filtered()[0]?.id||null;setScreen('list')}
 renderAll()
 toast(permanent?'Đã xóa vĩnh viễn':'Đã chuyển vào thùng rác')
}
function restoreNote(){const n=note();if(!n)return;n.deletedAt=null;persist();selectView('all');openNote(n.id);toast('Đã khôi phục ghi chú')}
function permanentlyDelete(){confirmRemoval57(note())}
function togglePin(){const n=note();if(!n)return;n.pinned=!n.pinned;persist();if(view==='pinned'&&!n.pinned){selected=filtered()[0]?.id||null;setScreen('list')}renderAll();toast(n.pinned?'Đã ghim ghi chú':'Đã bỏ ghim')}
async function moveNote(){if(pin49.locked&&!await pin49.ask())return;const n=note();if(!n)return;const choicesList=[{id:null,name:'Chưa phân loại'},...state.folders];choices('Chuyển thư mục',choicesList.map(f=>({label:f.id?folderPath(f.id):f.name,selected:f.id===n.folderId,action:()=>{n.folderId=f.id;n.updatedAt=now();persist();if(!notesForView().some(x=>x.id===n.id)){view=f.id||'unfiled'}renderAll();toast('Đã chuyển ghi chú')}})))}
function duplicateNote(){const n=note();if(!n)return;const t=now(),copy={...n,id:uid(),title:displayName(n).slice(0,239)+' (bản sao)',createdAt:t,updatedAt:t,pinned:false,deletedAt:null};state.notes.unshift(copy);persist();if(view==='pinned')view='all';filters48={};query='';$('search').value='';openNote(copy.id);toast('Đã tạo bản sao')}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function settings(){
  const box=showDialog('Tùy chọn ghi chú'),stat=el('div','settings-stat');for(const [v,l] of [[state.notes.filter(n=>!n.deletedAt).length,'Ghi chú'],[state.folders.length,'Thư mục'],[(new Blob([JSON.stringify(state)]).size/1024).toFixed(1)+' KB','Văn bản']]){const d=el('div');d.append(el('strong','',String(v)),el('span','',l));stat.append(d)}box.append(stat);
  const add=(title,description,label,action,danger=false)=>{const c=el('div','setting-card'),content=el('div'),b=el('button',danger?'danger':'secondary',label);content.append(el('h3','',title),el('p','',description));b.onclick=action;c.append(content,b);box.append(c)};
  add('Giọng AI ngoại tuyến','VieNeu Turbo · Đọc tiếng Việt và tiếng Anh cùng một giọng.','Quản lý',()=>pack77(showDialog('Giọng AI ngoại tuyến'),undefined,true))
  tools49(box);const count=visible49().filter(n=>n.conflict).length;if(count)add('Cần đối chiếu',count+' ghi chú có nhiều phiên bản.','Xem',conflicts)
  if(parent!==window)add('Sao lưu ZIP','Tải về hoặc khôi phục ghi chú và ảnh trên máy.','Mở',()=>{closeDialog();parent.noteZip()})
  add('Thùng rác',state.notes.filter(n=>n.deletedAt).length+' ghi chú đã xóa.','Dọn thùng rác',async()=>{if(pin49.locked&&!await pin49.ask())return;if(!state.notes.some(n=>n.deletedAt)){toast('Thùng rác đang trống');return}confirmAction('Dọn sạch thùng rác?','Tất cả ghi chú trong thùng rác sẽ bị xóa vĩnh viễn.',()=>{const removed=state.notes.filter(n=>n.deletedAt).flatMap(n=>n.photos||[]);state.notes=state.notes.filter(n=>!n.deletedAt);if(persist())discardPhotos(removed);if(!note())selected=filtered()[0]?.id||null;renderAll();toast('Đã dọn thùng rác')},'Xóa vĩnh viễn',true)},true);
  box.append(el('p','','Ghi chú tự lưu trên máy. Mở Drive để tải về hoặc lưu bản mới.'))
}
function sortMenu(){choices('Sắp xếp ghi chú',[['updated','Lần cập nhật mới nhất'],['created','Ngày tạo mới nhất'],['title','Tên A–Z']].map(([id,label])=>({label,selected:id===sort,action:()=>{sort=id;prefs.sort=sort;savePref();renderList()}})))}
function noteMenu(){choices('Thao tác ghi chú',[{label:'Lịch sử phiên bản',action:()=>history49(note())},{label:'Xuất và chia sẻ',action:()=>export49(note())},{label:'Đọc tài liệu',action:reader49},{label:pinLabel49('notes',selected),action:()=>toggle49('notes',selected)},{label:'Flashcard · Ôn tập',action:()=>cards48(note())},{label:'Liên kết đến ghi chú này',action:backlinks48},{label:'Mục lục',action:outline},{label:'Tìm trong ghi chú',action:findNote},{label:'Mở thêm tab',action:()=>chooseNote('tab')},{label:'Ghi chú nổi',action:()=>chooseNote('float')},{label:'Chia đôi màn hình',action:()=>chooseNote('split')},{label:'Chế độ tập trung',action:toggleFocus},{label:'Cỡ chữ và màu nền',action:readingOptions},...(note()?.conflict?[{label:'Đã đối chiếu',action:()=>{note().conflict=false;persist();renderAll()}}]:[]),{label:'Tạo bản sao',action:duplicateNote},{label:'Chuyển thư mục',action:moveNote},{label:'Xóa ghi chú',danger:true,action:removeNote}])}
function toggleFocus(){focusMode=!focusMode;$('endFocus').hidden=!focusMode;$('app').classList.toggle('focus',focusMode);$('focusBtn').textContent=focusMode?'⛶ Thoát tập trung':'⛶ Tập trung'}
function preserveSelection(){const sel=getSelection();if(sel?.rangeCount&&$('noteBody').contains(sel.anchorNode))selectionRange=sel.getRangeAt(0).cloneRange()}
function restoreSelection(){const body=$('noteBody');body.focus();const sel=getSelection();if(selectionRange&&body.contains(selectionRange.commonAncestorContainer)){sel.removeAllRanges();sel.addRange(selectionRange)}else if(!body.contains(sel.anchorNode)){const r=document.createRange();r.selectNodeContents(body);r.collapse(false);sel.removeAllRanges();sel.addRange(r)}}
function format(command,value){if(!canEdit())return;if(!note()||note().deletedAt)return;restoreSelection();if(command==='checklist'){document.execCommand('insertHTML',false,'<ul class="checklist"><li><br></li></ul><p><br></p>')}else document.execCommand(command,false,value||null);changed();preserveSelection()}
$('noteBody').addEventListener('input',changed);$('noteTitle').addEventListener('input',changed);
$('noteBody').addEventListener('paste',e=>{if(!canEdit()){e.preventDefault();return}const files=[...e.clipboardData.files].filter(f=>f.type.startsWith('image/'));if(files.length){e.preventDefault();attach(files);return}const html=e.clipboardData.getData('text/html');if(html&&!prefs.pastePlain){e.preventDefault();insertRich(cleanPaste(html));return}const text=e.clipboardData?.getData('text/plain');if(text!==undefined){e.preventDefault();document.execCommand('insertText',false,text);changed()}});
$('noteBody').addEventListener('drop',e=>{if(!canEdit()){e.preventDefault();return}e.preventDefault();const files=[...e.dataTransfer.files].filter(f=>f.type.startsWith('image/'));if(files.length){attach(files);return}const text=e.dataTransfer?.getData('text/plain');if(text){restoreSelection();document.execCommand('insertText',false,text);changed()}});
$('noteBody').addEventListener('click',e=>{if(e.target.closest('a[href]')&&!canEdit())return;if(e.target.closest('summary'))return;if(!canEdit()){e.preventDefault();return}const li=e.target.closest?.('ul.checklist > li');if(li&&!note()?.deletedAt&&e.clientX-li.getBoundingClientRect().left<26){e.preventDefault();li.dataset.done=li.dataset.done==='true'?'false':'true';changed()}});
document.addEventListener('selectionchange',preserveSelection);
document.querySelectorAll('.tool[data-command]').forEach(b=>{b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=()=>format(b.dataset.command,b.dataset.value)});
$('newNote').onclick=$('mobileNew').onclick=$('emptyNew').onclick=newNote;
$('openFolders').onclick=()=>setScreen('folders');$('backList').onclick=()=>{if(!canSwitch())return;setEditMode(false);if(focusMode)toggleFocus();setScreen('list')};
$('pinBtn').onclick=togglePin;$('moveBtn').onclick=moveNote;$('deleteBtn').onclick=removeNote;$('noteMore').onclick=noteMenu;$('restoreBtn').onclick=restoreNote;$('permanentBtn').onclick=permanentlyDelete;$('focusBtn').onclick=toggleFocus;
$('settings').onclick=settings;$('listMore').onclick=$('sortText').onclick=sortMenu;
$('search').oninput=e=>{query=e.target.value;renderList()};
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog')){const r=$('dialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}});
document.addEventListener('keydown',e=>{if($('dialog').open)return;if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&['n','k'].includes(e.key.toLowerCase())){e.preventDefault();if(e.key.toLowerCase()==='n')newNote();else{setScreen('list');$('search').focus()}}if(e.key==='Escape'&&focusMode&&!$('dialog').open)toggleFocus()});
window.addEventListener('storage',e=>{if(window.tempBook6)return;if(e.key!==KEY||bookRaw()===lastWritten)return;if(unsaved){warn('Dữ liệu thay đổi ở thẻ khác. Sao chép nội dung vừa sửa trước khi tải lại.');return}try{state=bookRaw()?normalize(JSON.parse(bookRaw())):initial();lastWritten=bookRaw();editing=null;readBlocked=false;storageOk=true;if(!note())selected=filtered()[0]?.id||null;renderAll();toast('Đã cập nhật dữ liệu từ thẻ khác')}catch{warn('Không đọc được thay đổi từ thẻ khác.')}});
window.addEventListener('beforeunload',e=>{if(unsaved){e.preventDefault();e.returnValue=''}});
let dbPromise;
const volatile6=new Map()
if(window.tempBook6)for(const ev of ['keydown','pointerdown','wheel'])addEventListener(ev,()=>parent.touch6(),true)
function photoDB(){
  return dbPromise ||= new Promise((resolve,reject)=>{
    const req=indexedDB.open('so-tay-photos',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('images');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
async function photoTxn(mode,fn){
  if(window.tempBook6)return fn({get:k=>({result:structuredClone(volatile6.get(k))}),getAllKeys:()=>({result:[...volatile6.keys()]}),put:(v,k)=>volatile6.set(k,structuredClone(v)),delete:k=>volatile6.delete(k)})?.result
  const db=await photoDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('images',mode),req=fn(tx.objectStore('images'));
    tx.oncomplete=()=>resolve(req?.result);tx.onabort=()=>reject(tx.error);
  });
}
async function photoData(id){
  const src=await photoTxn('readonly',s=>s.get(id));
  if(!src)throw Error('Thiếu tệp trên thiết bị. Hãy thử đồng bộ trên máy có tệp.');
  return src;
}
async function discardPhotos(ids=[]){
  if(!ids.length)return;try{await queue49;const protectedIds=new Set((await versions49()).flatMap(v=>v.photos));ids=ids.filter(id=>!protectedIds.has(id))}catch{return}
  const used=new Set(state.notes.flatMap(n=>n.photos||[]));
  const gone=ids.filter(id=>!used.has(id));
  if(gone.length)photoTxn('readwrite',s=>{for(const id of gone){s.delete(id);s.delete('text7:'+id);textIndex6.delete(id)}}).catch(()=>toast('Chưa dọn được bộ nhớ ảnh.'));
}
function decodePicture(src){
  return new Promise((resolve,reject)=>{
    const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Không đọc được ảnh. Hãy thử JPEG hoặc PNG.'));im.src=src;
  });
}
function photoError(e){
  const box=showDialog('Không thể hoàn tất');box.append(el('p','dialog-error',e.name==='QuotaExceededError'?'Bộ nhớ đã đầy. Hãy giải phóng dung lượng trên thiết bị.':e.message));
}
async function attach(files){
  const n=note();if(!canEdit()||!files.length||$('addPhoto').disabled)return;
  $('addPhoto').disabled=true;
  try{
    const batch=[];
    for(const file of files){
      if(file.type==='image/svg+xml')throw Error('Vui lòng chọn ảnh chụp hoặc ảnh PNG.');
      const url=URL.createObjectURL(file);
      try{
        if(prefs.photo6==='original'&&file.type==='image/jpeg'){const src=await asData48(file);await decodePicture(src);batch.push({id:await digest(src),src});continue}
        const img=await decodePicture(url),scale=Math.min(1,(prefs.photo6==='small'?1280:2560)/Math.max(img.width,img.height)),c=el('canvas');
        c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
        const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
        let src=c.toDataURL('image/jpeg',prefs.photo6==='small'?.78:.94);
        for(const quality of [.91,.88]){if(src.length<2100000)break;src=c.toDataURL('image/jpeg',quality)}
        if(!src.startsWith('data:image/jpeg;base64,'))throw Error('Ảnh quá lớn.');
        batch.push({id:await digest(src),src});
      }finally{URL.revokeObjectURL(url)}
    }
    await photoTxn('readwrite',s=>{for(const item of batch)s.put(item.src,item.id)});
    const ids=batch.map(x=>x.id);if(prefs.auto7)setTimeout(()=>indexFiles7(ids),500);
    if(!canEdit()||editing!==n||!state.notes.includes(n)||n.deletedAt){discardPhotos(ids);return}
    includeFiles(n,ids,ids.map(id=>'<img data-file="'+id+'" alt="Ảnh" data-size="full">').join('<br>')+'<br>')
  }catch(e){photoError(e)}finally{$('addPhoto').disabled=false}
}
function renderPhotos(n){
  const gallery=$('photos');gallery.replaceChildren();gallery.hidden=!n?.photos?.length;
  if(gallery.hidden)return;
  gallery.hidden=true;const body=el('div');body.innerHTML=n.body;const inline=fileSet(body);n.photos.forEach((id,index)=>{if(inline.has(id))return;gallery.hidden=false;
    const b=el('button','thumb','Đang tải…');b.title='Xem ảnh '+(index+1);gallery.append(b);
    let src;
    photoData(id).then(data=>{src=data;if(audio48(data)){b.textContent='Ghi âm';return}if(isPDF(data)){b.textContent='PDF';return}const img=el('img');img.src=data;img.alt='Ảnh '+(index+1);b.replaceChildren(img)}).catch(()=>b.textContent='Thiếu ảnh');
    b.onclick=()=>{
      const box=showDialog('Ảnh '+(index+1)+' / '+n.photos.length);$('dialog').classList.add('viewer');
      if(audio48(src)){play48(n,id,src,'Ghi âm');return}if(isPDF(src)){showPDF(n,id,src,'Tài liệu.pdf');return}if(src){const img=el('img','large-photo');img.src=src;img.alt=b.title;box.append(img)}
      const actions=el('div','dialog-actions');
      if(src){const save=el('a','secondary','Lưu ảnh');save.download='So-Tay-'+(index+1)+'.jpg';save.href=src;actions.append(save)}
      if(src&&n===note()&&!n.deletedAt)actions.append(cmd('Đọc chữ',()=>ocr48(src,id)))
      if(src&&n===note()&&!n.deletedAt)actions.append(cmd('Sửa ảnh',()=>editPicture(n,id,src,null)))
      if(canEdit()&&editing===n){const remove=el('button','danger','Gỡ ảnh');remove.onclick=()=>confirmAction('Gỡ ảnh khỏi ghi chú?','Ảnh gốc trên thiết bị vẫn được giữ.',()=>{if(!canEdit()||note()!==n)return;n.photos=n.photos.filter(x=>x!==id);n.updatedAt=now();if(persist())discardPhotos([id]);renderAll()},'Gỡ ảnh',true);actions.append(remove)}
      box.append(actions);
    };
  });
}
$('addPhoto').onclick=()=>{preserveSelection();$('photoInput').click()};
$('photoInput').onchange=e=>{const files=Array.from(e.target.files);e.target.value='';attach(files)};

const fields=['title','body','folderId','pinned','photos','deletedAt'];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const unique=a=>[...new Set(a)];
async function digest(text){
 const data=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(data),b=>b.toString(16).padStart(2,'0')).join('');
}
function check(ok,msg='Cấu trúc dữ liệu không hợp lệ. Không thay đổi dữ liệu.'){if(!ok)throw Error(msg)}
function stampChanges(s,old){
 const prior=new Map((old?.notes||[]).map(n=>[n.id,n]));
 s.graves=s.graves||[];
 for(const n of s.notes){
  const p=prior.get(n.id);prior.delete(n.id);
  if(!p){if(!n.rev||n.id!==n.owner){n.anchor=false;n.conflict=false;n.rev=uid();n.owner=n.id;n.past=[];n.bases=[]}continue}
  if(!n.rev){n.rev=uid();n.owner=n.id;n.past=[];n.bases=[]}
  else if(n.rev===p.rev&&fields.some(k=>!equal(n[k],p[k]))){
   if(n.anchor)n.past=unique([...(n.past||[]),n.rev]);
   n.rev=uid();n.anchor=false;
  }
 }
 for(const p of prior.values())s.graves.push({id:p.id,rev:uid(),past:unique([...(p.past||[]),p.rev].filter(Boolean)),removed:now()});
}
async function mark(n){
 const hashes=await Promise.all(fields.map(k=>digest(JSON.stringify(n[k]))));
 n.bases=[...(n.bases||[]).filter(b=>b.rev!==n.rev),{rev:n.rev,hashes}].slice(-5);
 n.anchor=true;n.owner=n.id;return n;
}
async function prepare(raw){
 check(raw.app===APP&&[1,2,3].includes(raw.version),'Phiên bản ghi chú không tương thích.');
 check(Array.isArray(raw.notes)&&Array.isArray(raw.folders));
 check(raw.folders.every(f=>typeof f?.name==='string'&&f.name.trim().length<=100));const s=normalize(raw),photos=new Map(),keys=new Map();
 for(const im of raw.images||[]){
  check(im&&typeof im.id==='string'&&!keys.has(im.id)&&typeof im.src==='string'&&/^data:(?:image\/jpeg|application\/pdf|audio\/(?:webm|mp4|ogg));base64,[A-Za-z0-9+/]+=*$/.test(im.src),'Dữ liệu tệp không hợp lệ.');
  const key=await digest(im.src);if(raw.version===3)check(key===im.id,'Tệp trong bản sao lưu đã bị thay đổi.');
  if(isPDF(im.src))check(im.src.split(',')[1].startsWith('JVBERi0'),'PDF không hợp lệ.');else if(!audio48(im.src)&&!photos.has(key))await decodePicture(im.src);keys.set(im.id,key);photos.set(key,im.src);
 }
 const ids=new Set();
 for(const [i,n] of s.notes.entries()){
  const r=raw.notes[i];ids.add(n.id);
  check(typeof r.createdAt==='string'&&!isNaN(Date.parse(r.createdAt))&&typeof r.updatedAt==='string'&&!isNaN(Date.parse(r.updatedAt))&&(!r.deletedAt||!isNaN(Date.parse(r.deletedAt)))&&r.title.length<=250&&(!r.folderId||s.folders.some(f=>f.id===r.folderId))&&(!r.photos||Array.isArray(r.photos)&&r.photos.length===n.photos.length));
  n.photos=unique(n.photos.map(id=>{check(keys.has(id),'Tệp thiếu ảnh đính kèm.');return keys.get(id)}));
  if(raw.version===3){
   check(typeof r.rev==='string'&&r.rev&&Array.isArray(r.past)&&r.past.every(v=>typeof v==='string')&&Array.isArray(r.bases)&&r.bases.every(b=>typeof b.rev==='string'&&Array.isArray(b.hashes)&&b.hashes.length===fields.length));
   n.rev=r.rev;n.past=r.past;n.bases=r.bases;n.conflict=r.conflict===true;
   const hash=r.bases.find(b=>b.rev===r.rev);check(hash,'Thiếu phiên bản ghi chú.');
   await mark(n);check(equal(hash.hashes,n.bases.at(-1).hashes),'Nội dung đã thay đổi ngoài Sổ Tay. Hãy kiểm tra bản trên Drive.');
  }else{
   n.rev=await digest(JSON.stringify([n.id,...fields.map(k=>n[k])]));n.past=[];n.bases=[];await mark(n);
  }
 }
 s.graves=raw.version===3?raw.graves||[]:[];
 check(Array.isArray(s.graves));
 for(const g of s.graves){check(g&&typeof g==='object'&&!('body' in g)&&typeof g.id==='string'&&!ids.has(g.id)&&typeof g.rev==='string'&&Array.isArray(g.past)&&g.past.every(x=>typeof x==='string'));ids.add(g.id)}
 return {s,photos};
}
async function snapshot(source=state){
 const s=structuredClone(source),photos=new Map(),keys=new Map();
 for(const n of s.notes){
  for(const id of n.photos){if(!keys.has(id)){const src=await photoData(id),key=await digest(src);keys.set(id,key);photos.set(key,src)}}
  n.photos=unique(n.photos.map(id=>keys.get(id)));await mark(n);
 }
 return {s,photos};
}
function bundle({s,photos}){
 const ids=unique(s.notes.flatMap(n=>n.photos));
 return {app:APP,version:3,exportedAt:now(),folders:s.folders,notes:s.notes,graves:s.graves||[],images:ids.map(id=>{check(photos.has(id),'Thiếu ảnh.');return {id,src:photos.get(id)}})};
}
async function combine(A,B){
 const s=structuredClone(A.s),photos=new Map([...A.photos,...B.photos]),stats={added:0,updated:0,same:0,conflicts:0,removed:0},issues=[];
 const folders=new Map(s.folders.map(f=>[f.id,f])),redirect=new Map();
 for(const f of orderedFolders(B.s.folders)){
  let id=f.id;
  if(folders.has(id)&&(folders.get(id).name!==f.name||(folders.get(id).parent||null)!==(redirect.get(f.parent)||f.parent||null))){
   id='folder-'+await digest(JSON.stringify([id,f.name,f.parent]));redirect.set(f.id,id);
   issues.push('Thư mục khác tên • giữ cả hai tên');
  }
  if(!folders.has(id)){const next={...f,id,parent:redirect.get(f.parent)||f.parent||null};folders.set(id,next);s.folders.push(next)}
 }
 tidyFolders(s.folders);const records=new Map([...s.notes,...s.graves].map(n=>[n.id,n]));
 const input=structuredClone([...B.s.notes,...B.s.graves]);
 for(const b of input){
  if(redirect.has(b.folderId)){b.folderId=redirect.get(b.folderId);b.past=unique([...b.past,b.rev]);b.rev=await digest(b.rev+b.folderId);await mark(b)}
  const a=records.get(b.id),gone=x=>!('body' in x);
  if(!a){records.set(b.id,b);stats[gone(b)?'removed':'added']++;continue}
  if(a.rev===b.rev){check(gone(a)===gone(b)&&(gone(a)||fields.every(k=>equal(a[k],b[k]))),'Hai bản trùng mã phiên bản nhưng khác nội dung.');stats.same++;continue}
  if(a.past.includes(b.rev)){stats.same++;continue}
  if(b.past.includes(a.rev)){records.set(b.id,b);stats[gone(b)?'removed':'updated']++;continue}
  const past=unique([...a.past,...b.past,a.rev,b.rev]),rev=await digest(JSON.stringify([a.rev,b.rev].sort()));
  if(gone(a)&&gone(b)){records.set(b.id,{...a,past,rev});stats.same++;continue}
  const live=gone(a)?b:gone(b)?a:a.deletedAt&&!b.deletedAt?b:b.deletedAt&&!a.deletedAt?a:a.rev<b.rev?a:b;
  let out={...live,rev,past},bad=gone(a)||gone(b);
  if(!bad){
   const base=[...a.bases].reverse().find(x=>b.bases.some(y=>x.rev===y.rev&&equal(x.hashes,y.hashes)));
   const ha=a.bases.at(-1).hashes,hb=b.bases.at(-1).hashes;
   for(const [i,k] of fields.entries()){
    if(equal(a[k],b[k]))continue;
    if(!base||k==='deletedAt'){bad=true;break}
    if(ha[i]===base.hashes[i])out[k]=b[k];
    else if(hb[i]===base.hashes[i])out[k]=a[k];
    else{bad=true;break}
   }
  }
  if(bad){
   stats.conflicts++;issues.push((live.title||'Không tiêu đề')+' • '+(gone(a)||gone(b)?'giữ bản còn nội dung':'giữ hai bản'));
   out={...live,past,rev,conflict:true};
   if(!gone(a)&&!gone(b)){
    const other=live===a?b:a,id='copy-'+rev;
    if(!records.has(id)){const copy={...other,id,rev:await digest(id),past:[],bases:[],conflict:true};records.set(id,await mark(copy))}
   }
  }else stats[fields.every(k=>equal(a[k],b[k]))?'same':'updated']++;
  out.updatedAt=[a.updatedAt,b.updatedAt].filter(Boolean).sort().at(-1);
  records.set(out.id,await mark(out));
 }
 s.notes=[...records.values()].filter(n=>'body' in n);s.graves=[...records.values()].filter(n=>!('body' in n));
 return {s,photos,stats,issues};
}
function action(box,label,fn,style='secondary'){
 const b=el('button',style,label);
 b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){photoError(e)}finally{b.disabled=false}};box.append(b);return b;
}
function ensureFresh(token){check(token===lastWritten&&bookRaw()===token&&!unsaved&&!readBlocked,'Dữ liệu đã đổi hoặc chưa lưu được. Kiểm tra ghi chú trước khi đồng bộ lại.')}
function conflicts(){
 const box=showDialog('Ghi chú cần đối chiếu');
 for(const n of visible49().filter(n=>n.conflict)){
  action(box,(n.deletedAt?'Thùng rác · ':'')+(n.title||'Không tiêu đề')+' — '+(notePlain(n).slice(0,80)||'Không có chữ')+' · '+n.photos.length+' tệp',()=>{closeDialog();selectView(n.deletedAt?'trash':'all');openNote(n.id)},'choice');
 }
 box.append(el('p','','Mở từng bản để đối chiếu. Khi đã xử lý, chọn Chỉnh sửa rồi chọn ⋯ trong ghi chú rồi chọn Đã đối chiếu.'));
}
$('mobileData').onclick=settings
// Workspace preferences refer to note IDs only. The book and Drive payload stay unchanged.
const canvas=document.querySelector('.canvas'),sideScroll=$('sideScroll'),byId=id=>state.notes.find(n=>n.id===id&&!blocked49(n))
const live=id=>{const n=byId(id);return n&&!n.deletedAt}
const storedIds=k=>Array.isArray(prefs[k])?[...new Set(prefs[k].filter(live))]:[]
let tabs=storedIds('tabs'),recentIds=storedIds('recent'),sideId=null,sideWriting=false,layout='',positionTimer
const positions=new Map(Array.isArray(prefs.scroll)?prefs.scroll.filter(Array.isArray):[])
const papers=new Map(Array.isArray(prefs.papers)?prefs.papers.filter(Array.isArray):[])
const palette=[['auto','Theo ứng dụng'],['white','Trắng'],['lemon','Vàng nhạt'],['mint','Xanh nhạt'],['paper','Giấy'],['night','Tối']]
const namesCache=new WeakMap()
function headline(n){
 const old=namesCache.get(n);if(old?.body===n.body)return old
 const parsed=new DOMParser().parseFromString(n.body.replace(/<br\s*\/?\s*>|<\/?(?:div|p|li|h[1-6]|blockquote|pre)\b[^>]*>/gi,'\n'),'text/html')
 const lines=parsed.body.textContent.split(/\r?\n/).map(l=>l.trim()).filter(Boolean)
 const result={body:n.body,first:(lines.shift()||'').slice(0,100),rest:lines.join(' ')}
 namesCache.set(n,result);return result
}
function displayName(n){return n.title.trim()||headline(n).first||(n.photos.length?'Ghi chú có tệp':'Ghi chú mới')}
function previewText(n){return n.title.trim()?notePlain(n):headline(n).rest}
function canSwitch(){
 if($('addPhoto').disabled){toast('Đang lưu tệp, vui lòng đợi.');return false}
 if(unsaved&&!persist()){toast('Chưa lưu được, hãy sao chép nội dung trước khi chuyển.');return false}
 return true
}
function saveSpace(){
 prefs.tabs=tabs;prefs.recent=recentIds;prefs.scroll=Array.from(positions).filter(([id])=>byId(id));prefs.papers=Array.from(papers).filter(([id])=>byId(id));savePref()
}
function visit(n){
 if(!n||n.deletedAt)return
 recentIds=[n.id,...recentIds.filter(id=>id!==n.id)].slice(0,60)
 if(!tabs.includes(n.id))tabs.push(n.id)
 saveSpace()
}
function remember(){
 for(const area of [canvas,sideScroll])if(area.docId&&area.clientHeight&&area.scrollHeight>area.clientHeight)positions.set(area.docId,area.scrollTop)
 clearTimeout(positionTimer);saveSpace()
}
for(const area of [canvas,sideScroll])area.addEventListener('scroll',()=>{clearTimeout(positionTimer);positionTimer=setTimeout(remember,180)},{passive:true})
window.addEventListener('pagehide',remember)
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()})
function restore(area,id){
 area.docId=id;const pos=positions.get(id)||0
 area.scrollTop=pos
 if(pos)requestAnimationFrame(()=>{if(area.docId===id)area.scrollTop=pos})
}
function cmd(label,fn,text=label){
 const b=el('button','',text);b.type='button';b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;return b
}
function drawTabs(){
 tabs=tabs.filter(live);recentIds=recentIds.filter(live)
 const strip=$('strip');strip.replaceChildren()
 $('tabs').hidden=!live(selected)||tabs.length<2
 for(const id of tabs){
  const n=byId(id),title=displayName(n),wrap=el('div','docTab')
  wrap.dataset.id=id
  const pick=cmd(title,()=>{if(id!==selected)openNote(id)})
  if(id===selected)pick.setAttribute('aria-current','page')
  wrap.append(pick,cmd('Đóng tab '+title,()=>closeTab(id),'×'));strip.append(wrap)
  if(id===selected)strip.scrollLeft=wrap.offsetLeft-strip.clientWidth/2+wrap.offsetWidth/2
 }
}
function closeTab(id){
 if(!canSwitch())return
 const i=tabs.indexOf(id);tabs=tabs.filter(k=>k!==id)
 if(id===sideId)closePane()
 if(id===selected){const next=tabs[i]||tabs.at(-1);if(next===sideId)closePane();if(next)openNote(next,true)}
 drawTabs();saveSpace()
}
function refreshName(n){
 const title=displayName(n)
 for(const t of $('strip').children)if(t.dataset.id===n.id){
  const b=t.firstChild;b.title=b.textContent=title;b.setAttribute('aria-label',title);t.lastChild.setAttribute('aria-label',t.lastChild.title='Đóng tab '+title)
 }
 if(n.id===sideId)$('handle').textContent=title
}
function applyPaper(){
 document.documentElement.style.setProperty('--reading-size',(prefs.size||17)+'px')
 canvas.dataset.paper=papers.get(selected)||'auto';sideScroll.dataset.paper=papers.get(sideId)||'auto'
}
function readingOptions(){
 const box=showDialog('Hiển thị ghi chú'),r=el('div','sizeRow'),s=el('strong')
 const adjust=step=>{prefs.size=Math.max(14,Math.min(32,(prefs.size||17)+step));s.textContent=prefs.size+' px';applyPaper();saveSpace()}
 r.append(cmd('Giảm cỡ chữ',()=>adjust(-1),'A−'),s,cmd('Tăng cỡ chữ',()=>adjust(1),'A+'))
 s.textContent=(prefs.size||17)+' px'
 const grid=el('div','papers')
 for(const [id,title] of palette){
  const b=cmd(title,()=>{papers.set(selected,id);applyPaper();saveSpace();for(const item of grid.children)item.setAttribute('aria-pressed',String(item===b))})
  b.dataset.paper=id;b.setAttribute('aria-pressed',String(id===(papers.get(selected)||'auto')));grid.append(b)
 }
 box.append(el('p','','Cỡ chữ cho tất cả ghi chú'),r,el('p','','Màu nền riêng của ghi chú này'),grid)
}
$('reading').onclick=readingOptions
$('endFocus').onclick=toggleFocus
$('plusTab').onclick=()=>chooseNote('tab')
function chooseNote(mode){
 const box=showDialog(({tab:'Mở thêm tab',split:'Chia đôi màn hình',float:'Ghi chú nổi'})[mode])
 const search=el('input','dialog-input');search.placeholder='Tìm ghi chú…';search.type='search'
 const list=el('div','choice-list')
 function pick(n,create=false){
  if(!canSwitch())return
  closeDialog()
  if(mode==='tab'){if(create)newNote();else openNote(n.id);return}
  remember()
  if(create){
   const t=now();n={id:uid(),photos:[],folderId:note()?.folderId||null,title:'',body:'',createdAt:t,updatedAt:t,pinned:false,deletedAt:null}
   state.notes.unshift(n);persist()
  }
  visit(note());visit(n);sideId=n.id;layout=mode;setScreen('editor');drawTabs();renderPane();renderNav();renderList()
  if(create){sideMode(true);$('sideBody').focus()}
 }
 function show(){
  list.replaceChildren()
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
  const q=fold(search.value.trim())
  const ids=new Set([...recentIds,...visible49().filter(n=>!n.deletedAt).map(n=>n.id)])
  for(const id of ids){
   const n=byId(id)
   if(!n||n.deletedAt||id===selected||q&&!fold(n.title+' '+notePlain(n)).includes(q))continue
   const b=cmd(displayName(n),()=>pick(n));b.className='choice';list.append(b)
  }
  if(!list.children.length)list.append(el('p','','Chưa có ghi chú khác phù hợp.'))
 }
 const create=cmd('＋ Ghi chú mới',()=>pick(null,true));create.className='primary newDoc'
 search.oninput=show;box.append(create,search,list);show()
}
function sideMode(on){
 if(sideId)last49.delete(sideId);
 const n=byId(sideId);sideWriting=!!(on&&n&&!n.deletedAt)
 $('sideTitle').hidden=!sideWriting;$('sideBody').contentEditable=String(sideWriting)
 $('sideEdit').textContent=sideWriting?'Xong':'Sửa'
}
function closePane(){
 remember();sideMode(false);sideId=null;sideScroll.docId=null
 $('side').hidden=true;$('sideBody').replaceChildren();$('sideImages').replaceChildren();$('sideTitle').value=''
 $('app').removeAttribute('data-layout');layout=''
}
function renderPane(){
 if(!live(sideId)||!live(selected)||sideId===selected){if(sideId)closePane();return}
 const n=byId(sideId)
 $('side').hidden=false;$('app').dataset.layout=layout
 $('layoutSide').textContent=layout==='float'?'Chia đôi':'Nổi'
 $('handle').textContent=displayName(n);$('sideTitle').value=n.title
 $('sideBody').innerHTML=n.body;sideMode(false)
 const gallery=$('sideImages');gallery.replaceChildren()
 hydrate($('sideBody'),n)
 const inline=fileSet($('sideBody'))
 for(const id of n.photos){if(inline.has(id))continue;const img=el('img');img.alt='Ảnh ghi chú';gallery.append(img);photoData(id).then(src=>{if(audio48(src))img.replaceWith(cmd('Ghi âm',()=>play48(n,id,src,'Ghi âm')));else if(isPDF(src))img.replaceWith(cmd('PDF',()=>showPDF(n,id,src,'Tài liệu.pdf')));else img.src=src}).catch(()=>img.alt='Thiếu ảnh')}
 applyPaper();restore(sideScroll,n.id);fitPane()
}
function workspace(){
 if(sideId&&!live(sideId))closePane()
 if(live(selected)&&$('app').dataset.screen==='editor'&&!tabs.includes(selected))visit(note())
 applyPaper();drawTabs();renderPane();restore(canvas,selected)
}
function changeSide(){
 const n=byId(sideId);if(!sideWriting||!n||n.deletedAt)return
 const title=$('sideTitle').value,body=cleanHTML($('sideBody').innerHTML)
 if(n.title===title&&n.body===body)return
 n.title=title;n.body=body;n.updatedAt=now();persist();refreshName(n);renderList();renderNav()
}
$('sideTitle').oninput=$('sideBody').oninput=changeSide
$('sideBody').onpaste=e=>{e.preventDefault();if(sideWriting)document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}
$('sideBody').ondrop=e=>e.preventDefault()
$('sideEdit').onclick=()=>{if(sideWriting&&!canSwitch())return;sideMode(!sideWriting);if(sideWriting)$('sideBody').focus()}
$('closeSide').onclick=()=>{if(canSwitch())closePane()}
$('switchSide').onclick=()=>openNote(sideId)
$('layoutSide').onclick=()=>{layout=layout==='float'?'split':'float';$('app').dataset.layout=layout;$('layoutSide').textContent=layout==='float'?'Chia đôi':'Nổi';fitPane()}
function fitPane(x,y){
 if(layout!=='float')return
 const pane=$('side'),rect=pane.getBoundingClientRect()
 pane.style.left=Math.max(4,Math.min(innerWidth-rect.width-4,x??(parseFloat(pane.style.left)||innerWidth-rect.width-16)))+'px'
 pane.style.top=Math.max(4,Math.min(innerHeight-rect.height-4,y??(parseFloat(pane.style.top)||75)))+'px'
}
window.addEventListener('resize',()=>fitPane())
$('handle').onpointerdown=e=>{
 if(layout!=='float')return
 const r=$('side').getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top
 const h=$('handle');h.setPointerCapture(e.pointerId)
 h.onpointermove=m=>fitPane(m.clientX-dx,m.clientY-dy)
 h.onlostpointercapture=()=>h.onpointermove=null
}
function swipe(b,n){
 let start
 b.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 b.addEventListener('touchmove',e=>{
  if(!start||e.touches.length!==1){start=null;b.style.transform='';return}
  const dx=e.touches[0].clientX-start.clientX,dy=e.touches[0].clientY-start.clientY
  if(Math.abs(dy)>24){start=null;b.style.transform='';return}
  if(Math.abs(dx)>14)b.style.transform='translateX('+Math.max(-54,Math.min(dx,54))+'px)'
 },{passive:true})
 b.ontouchcancel=()=>{b.style.transform='';start=null}
 b.addEventListener('touchend',e=>{
  b.style.transform=''
  if(!start)return
  const t=e.changedTouches[0],dx=t.clientX-start.clientX,dy=t.clientY-start.clientY;start=null
  if(Math.abs(dx)<68||Math.abs(dy)>24)return
  if(e.cancelable)e.preventDefault()
  if(dx>0){n.pinned=!n.pinned;persist();renderList();renderNav();toast(n.pinned?'Đã ghim':'Đã bỏ ghim')}
  else chooseRemoval57(n)
 },{passive:false})
}
// Rich editing. Only the primary editing surface owns toolbar actions.
const page47=$('noteBody')
function cleanPaste(html){
 const t=document.createElement('template');t.innerHTML=html
 t.content.querySelectorAll('[data-file]').forEach(x=>x.remove())
 return cleanHTML(t.innerHTML)
}
function insertRich(html){
 if(!canEdit())return
 restoreSelection()
 document.execCommand('insertHTML',false,html)
 changed();preserveSelection()
}
function field47(box,label,value='',type='text'){
 const row=el('label','editField',label),input=el('input','dialog-input')
 input.type=type;input.value=value;row.append(input);box.append(row);return input
}
function action47(box,label,fn){
 const b=cmd(label,fn);b.className='primary action47';box.append(b);return b
}
function options47(title,items){
 const box=showDialog(title),grid=el('div','editGrid')
 for(const [name,run] of items)grid.append(cmd(name,()=>{closeDialog();run()}))
 box.append(grid);return box
}
function styleMenu(){
 options47('Kiểu đoạn',[['Văn bản',()=>format('formatBlock','p')],...['H1','H2','H3'].map(v=>['Tiêu đề '+v,()=>format('formatBlock',v.toLowerCase())]),['Trích dẫn',()=>format('formatBlock','blockquote')],['Xóa định dạng',()=>format('removeFormat')]])
}
function inkMenu(){
 const box=showDialog('Màu chữ và tô sáng')
 for(const [name,key,colors] of [['Tô sáng','hiliteColor',['#ffe889','#ffbbb5','#cfc0ff','#a6eaca','#acdfff','#ffc89b']],['Màu chữ','foreColor',['#b77906','#dc394f','#9965eb','#129e77','#3580ed','#ef7624']]]){
  const line=el('div','swatches');box.append(el('h3','',name),line)
  colors.forEach((color,i)=>{
   const b=cmd(name+' '+['vàng','đỏ','tím','xanh lá','xanh dương','cam'][i],()=>{
    closeDialog();restoreSelection()
    document.execCommand('styleWithCSS',false,true)
    format(key,color)
    document.execCommand('styleWithCSS',false,false)
   },'');b.style.backgroundColor=color;line.append(b)
  })
 }
 action47(box,'Xóa định dạng vùng chọn',()=>{closeDialog();format('removeFormat')})
}
function place47(node,end=false){
 const r=document.createRange();r.selectNodeContents(node);r.collapse(!end)
 page47.focus();const s=getSelection();s.removeAllRanges();s.addRange(r);preserveSelection();node.scrollIntoView({block:'nearest'})
}
function tableMenu(){
 const node=selectionRange?.startContainer
 const cell=(node?.nodeType===1?node:node?.parentElement)?.closest('td,th')
 const table=cell?.closest('table')
 if(table&&page47.contains(table)){
  const row=cell.parentElement,i=row.rowIndex,j=cell.cellIndex,rows=[...table.rows]
  const del=()=>confirmAction('Xóa bảng?','Toàn bộ nội dung trong bảng sẽ bị xóa.',()=>{table.remove();changed()},'Xóa bảng',true)
  if(table.querySelector('[rowspan],[colspan]')){options47('Bảng có ô gộp',[['Tách ô đã chọn',()=>split6(cell)],['Xóa bảng',del]]).append(el('p','','Không thể thêm hoặc xóa riêng hàng và cột khi có ô gộp.'));return}
  function update(next){changed();if(next)place47(next)}
  options47('Chỉnh sửa bảng',[['Di chuyển, gộp và tô màu',()=>table6(cell)],
   ['Thêm hàng dưới',()=>{const tr=table.insertRow(i+1);for(const _ of row.cells)tr.insertCell().innerHTML='<br>';update(tr.cells[j])}],
   ['Thêm cột phải',()=>{for(const tr of rows){const c=el(tr.cells[0]?.tagName==='TH'?'th':'td');c.append(el('br'));tr.insertBefore(c,tr.cells[j+1]||null)}update(row.cells[j+1])}],
   ['Xóa hàng',()=>rows.length===1?del():confirmAction('Xóa hàng?','Nội dung hàng này sẽ bị xóa.',()=>{row.remove();update(table.rows[Math.min(i,rows.length-2)]?.cells[j])},'Xóa',true)],
   ['Xóa cột',()=>row.cells.length===1?del():confirmAction('Xóa cột?','Nội dung cột này sẽ bị xóa.',()=>{for(const tr of rows)tr.cells[j]?.remove();update(row.cells[Math.max(0,j-1)])},'Xóa',true)],
   ['Xóa bảng',del],['Ra sau bảng',()=>{const p=el('p');p.append(el('br'));table.after(p);update(p)}]
  ]);return
 }
 const box=showDialog('Chèn bảng'),a=field47(box,'Số hàng','3','number'),b=field47(box,'Số cột','3','number')
 for(const f of [a,b]){f.min=1;f.max=f===a?50:12;f.required=true}
 const h=el('label','check47',' Dùng hàng đầu làm tiêu đề'),check=el('input');check.type='checkbox';check.checked=true;h.prepend(check);box.append(h)
 action47(box,'Chèn bảng',()=>{
  if(!a.reportValidity()||!b.reportValidity())return
  const t=el('table'),body=el('tbody');t.append(body)
  for(let i=0;i<+a.value;i++){const tr=el('tr');body.append(tr);for(let j=0;j<+b.value;j++){const c=el(!i&&check.checked?'th':'td');c.append(el('br'));tr.append(c)}}
  closeDialog();insertRich(t.outerHTML+'<p><br></p>');toast('Chạm vào ô rồi chọn nút bảng để sửa hàng, cột.')
 })
}
function formula(){
 const original=selectionRange?.toString()||''
 const box=showDialog('Chèn công thức'),input=field47(box,'Biểu thức',original),grid=el('div','mathKeys')
 box.append(grid)
 for(const symbol of '× ÷ ± √ ∑ Δ π ≈ ≤ ≥ ≠ → ² ³ ⁺ ⁻ ₀ ₁ ₂ ₃ ₄ ₅ ₆ ₇ ₈ ₉ μ α β °'.split(' ')){
  grid.append(cmd(symbol,()=>{input.setRangeText(symbol,input.selectionStart,input.selectionEnd,'end');input.focus()}))
 }
 action47(box,'Chèn công thức',()=>{if(!input.value.trim())return input.focus();closeDialog();insertRich(el('code','math',input.value).outerHTML+'&nbsp;')});input.focus()
}
function linkMenu(){
 const box=showDialog('Chèn liên kết'),label=field47(box,'Văn bản hiển thị',selectionRange?.toString()||''),url=field47(box,'Đường dẫn','https://','url')
 url.required=true;url.pattern='https?://.+'
 action47(box,'Chèn liên kết',()=>{if(!url.reportValidity())return;const a=el('a','',label.value.trim()||url.value);a.href=url.value;a.rel='noopener noreferrer';a.target='_blank';closeDialog();insertRich(a.outerHTML+'&nbsp;')})
}
function outline(){
 const box=showDialog('Mục lục'),list=el('div','choice-list')
 for(const h of page47.querySelectorAll('h1,h2,h3,summary')){
  if(!h.textContent.trim())continue
  const b=cmd(h.textContent.trim(),()=>{closeDialog();for(let p=h;p&&p!==page47;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;h.scrollIntoView({block:'start'});h.animate([{backgroundColor:'#ffca5577'},{backgroundColor:'transparent'}],1200)})
  b.className='choice';b.style.paddingLeft=(14+16*(Number(h.tagName[1]||1)-1))+'px';list.append(b)
 }
 box.append(list.children.length?list:el('p','','Chọn H▾ khi chỉnh sửa để tạo tiêu đề H1, H2 hoặc H3.'))
}
function findNote(){
 const box=showDialog(canEdit()?'Tìm và thay thế':'Tìm trong ghi chú'),q=field47(box,'Tìm nội dung'),rep=canEdit()?field47(box,'Thay bằng'):null
 const list=el('div','choice-list matches47'),status=el('p'),id=selected
 let hits=[]
 function search(){
  hits=[];list.replaceChildren();const term=q.value
  if(!term){status.textContent='';return}
  const walker=document.createTreeWalker(page47,NodeFilter.SHOW_TEXT),regex=new RegExp(term.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&'),'giu')
  for(let n;n=walker.nextNode();){
   if(n.parentElement.closest('[data-file]'))continue
   for(const m of n.data.matchAll(regex)){
    const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);hits.push(r)
    if(hits.length>100)continue
    const b=cmd(n.data.slice(Math.max(0,m.index-24),m.index+term.length+42),()=>{
     closeDialog();for(let p=r.startContainer.parentElement;p&&p!==page47;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true
     page47.focus();const s=getSelection();s.removeAllRanges();s.addRange(r);preserveSelection();canvas.scrollTop+=r.getBoundingClientRect().top-canvas.getBoundingClientRect().top-canvas.clientHeight/3
    });b.className='choice';list.append(b)
   }
  }
  status.textContent=hits.length+' kết quả'+(hits.length>100?' · Hiện 100 kết quả đầu':'')
 }
 q.oninput=search;box.append(status)
 if(rep)action47(box,'Thay tất cả',()=>{if(!hits.length)return;const text=rep.value
  confirmAction('Thay '+hits.length+' kết quả?',text?'Thay “'+q.value+'” bằng “'+text+'”.':'Xóa các cụm từ đã tìm thấy.',()=>{
   if(id!==selected||!canEdit()||hits.some(r=>!page47.contains(r.startContainer)))return
   for(const r of hits.reverse())r.startContainer.replaceData(r.startOffset,r.endOffset-r.startOffset,text)
   changed();toast('Đã thay '+hits.length+' kết quả')
  },'Xác nhận')
 })
 box.append(list);q.focus()
}
function moreTools(){
 options47('Công cụ soạn thảo',[
 ['Bộ công cụ Sổ Tay',()=>hub6()],['Liên kết ghi chú',()=>link48()],['Tạo Flashcard',()=>makeCard()],['Ghi âm',record48],['Đọc thành chữ',dictate48],['Đọc chữ từ ảnh',pickOCR],['Thẻ #',tag48],
 ['Bảng',tableMenu],['Công thức',formula],['Đính kèm PDF',()=>$('pdfPicker').click()],['Chụp ảnh',()=>$('camera47').click()],
 ['Mục lục',outline],['Tìm và thay thế',findNote],['Chèn liên kết',linkMenu],['Kiểu đoạn',styleMenu],
 ['Chỉ số trên x²',()=>format('superscript')],['Chỉ số dưới x₂',()=>format('subscript')],['Gạch ngang',()=>format('strikeThrough')],['Đường phân cách',()=>format('insertHorizontalRule')],
 ['Khung lưu ý',()=>insertRich('<blockquote class="notice"><strong>Lưu ý</strong><br>Nhập nội dung</blockquote><p><br></p>')],
 ['Mục thu gọn',()=>{const d=el('details');d.open=true;d.append(el('summary','','Tiêu đề'),el('p','','Nội dung'));insertDetails48(d)}],
 ['Cách dán',()=>choices('Cách dán văn bản',['Giữ định dạng tương thích','Chỉ văn bản thuần'].map((label,i)=>({label,selected:!!prefs.pastePlain===!!i,action:()=>{prefs.pastePlain=!!i;savePref()}})))],
 ['Danh sách việc',()=>format('checklist')]
 ])
}
for(const [id,fn] of Object.entries({insertMore:moreTools,ink:inkMenu,headings:styleMenu,gridTool:tableMenu}))$(id).onclick=fn
for(const b of $('toolbar').querySelectorAll('button')){
 b.addEventListener('pointerdown',preserveSelection);b.addEventListener('mousedown',e=>e.preventDefault())
 if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.title)
}
// The note body stores only content IDs. Binary data stays in IndexedDB.
function fileSet(root){return new Set([...root.querySelectorAll('[data-file]')].map(x=>x.dataset.file))}
function isPDF(src){return src?.startsWith('data:application/pdf;base64,')}
function hydrate(root,n){
 for(const x of root.querySelectorAll('img[data-file]')){
  const id=x.dataset.file
  if(!n.photos.includes(id)||x.hasAttribute('src'))continue
  photoData(id).then(src=>{if(x.dataset.file===id&&!isPDF(src))x.src=src}).catch(()=>toast('Chưa có ảnh trên thiết bị này.'))
 }
}
function includeFiles(n,ids,html){
 n.photos=unique(n.photos.concat(ids))
 insertRich(html);hydrate(page47,n);renderPhotos(n)
 if(!ids.every(id=>fileSet(page47).has(id))){persist();toast('Tệp đã được đặt ở đầu ghi chú.')}
}
$('camera47').onchange=e=>{attach([...e.target.files]);e.target.value=''}
$('pdfPicker').onchange=async e=>{
 const file=e.target.files[0],n=note();e.target.value=''
 if(!file||!canEdit()||!canSwitch())return
 $('addPhoto').disabled=true
 try{
  if(await file.slice(0,5).text()!=='%PDF-')throw Error('Tệp chưa đúng định dạng PDF.')
  const src=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=()=>no(reader.error);reader.readAsDataURL(file.slice(0,file.size,'application/pdf'))})
  const id=await digest(src)
  await photoTxn('readwrite',s=>s.put(src,id))
  if(n!==note()||!canEdit())return
  const span=el('span','',file.name.slice(0,175));span.dataset.file=id;span.contentEditable='false'
  includeFiles(n,[id],span.outerHTML+'&nbsp;')
 }catch(err){photoError(err)}finally{$('addPhoto').disabled=false}
}
function removeFile(n,id){
 confirmAction('Gỡ tệp khỏi ghi chú?','Xóa tất cả vị trí của tệp này trong ghi chú hiện tại.',()=>{
  if(n!==note()||!canEdit()||!canSwitch())return
  page47.querySelectorAll('[data-file]').forEach(x=>{if(x.dataset.file===id)x.remove()})
  n.photos=n.photos.filter(k=>k!==id);n.body=cleanHTML(page47.innerHTML);n.updatedAt=now()
  if(persist())discardPhotos([id]);renderAll()
 },'Gỡ tệp',true)
}
function showPDF(n,id,src,name){
 const box=showDialog(name),raw=atob(src.split(',')[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0))
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),row=el('div','dialog-actions')
 const open=el('a','primary','Mở PDF'),download=el('a','secondary','Tải về')
 open.href=download.href=url;open.target='_blank';open.rel='noopener noreferrer';download.download=name.toLowerCase().endsWith('.pdf')?name:name+'.pdf'
 row.append(open,download);if(n===note()&&!n.deletedAt)row.append(cmd("Đọc chữ từ PDF",()=>ocr48(src,id)));pdf6(box,url,id,n);if(canEdit()&&note()===n)row.append(cmd('Gỡ tệp',()=>removeFile(n,id)))
 box.append(el('p','',Math.ceil(bytes.length/1024)+' KB'),row)
 $('dialog').addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true})
}
async function editPicture(n,id,src,node){
 const viewer=$('dialogContent').firstElementChild
 let original
 try{original=await decodePicture(src)}catch(err){photoError(err);return}
 if(!viewer?.isConnected||!$('dialog').open||n!==note()||n.deletedAt||blocked49(n)||!n.photos.includes(id)||!canSwitch())return
 if(!canEdit())setEditMode(true)
 if(!canEdit())return
 const box=showDialog('Chỉnh sửa ảnh'),preview=el('canvas','crop47'),ctx=preview.getContext('2d')
 $('dialog').classList.add('viewer')
 let angle=0,drawn=false;pen6(preview,ctx,box,()=>drawn=true)
 const controls=el('div','editGrid'),bounds=[]
 box.append(preview,controls)
 for(const name of ['Cắt trái','Cắt phải','Cắt trên','Cắt dưới']){
  const label=el('label','editField',name),slider=el('input');slider.type='range';slider.min=0;slider.max=49;slider.value=0;slider.oninput=draw;label.append(slider);controls.append(label);bounds.push(slider)
 }
 function draw(){
  drawn=false;const [l,r,t,b]=bounds.map(x=>+x.value/100),w=original.width,h=original.height,W=Math.max(1,Math.round(w*(1-l-r))),H=Math.max(1,Math.round(h*(1-t-b)))
  preview.width=angle%180?H:W;preview.height=angle%180?W:H
  ctx.translate(preview.width/2,preview.height/2);ctx.rotate(angle*Math.PI/180)
  ctx.drawImage(original,l*w,t*h,W,H,-W/2,-H/2,W,H)
 }
 controls.append(cmd('↻ Xoay 90°',()=>{angle=(angle+90)%360;draw()}),cmd('Đặt lại',()=>{angle=0;bounds.forEach(x=>x.value=0);draw()}));draw()
 let size=node?.dataset.size||'full',caption
 if(node){
  const line=el('div','sizes47')
  for(const [key,label] of [['s','Nhỏ'],['m','Vừa'],['l','Lớn'],['full','Đầy đủ']]){
   const b=cmd(label,()=>{size=key;for(const v of line.children)v.setAttribute('aria-pressed',String(v===b))});b.setAttribute('aria-pressed',String(size===key));line.append(b)
  }
  box.append(line);caption=field47(box,'Mô tả ảnh',node.alt==='Ảnh'?'':node.alt);caption.maxLength=160
 }
 action47(box,'Lưu thay đổi',async()=>{
  if(!canSwitch()||n!==note()||!canEdit())return
  $('addPhoto').disabled=true
  try{
   const data=drawn||angle||bounds.some(x=>+x.value)?preview.toDataURL('image/jpeg',.95):src,key=await digest(data)
   if(key!==id)await photoTxn('readwrite',s=>s.put(data,key))
   if(!canEdit()||n!==note()||!box.isConnected||node&&!page47.contains(node))return
   if(node){node.dataset.file=key;node.dataset.size=size;delete node.dataset.width;node.style.width='';node.src=data;node.alt=caption.value.trim()||'Ảnh'}
   n.photos=unique([...n.photos,key].filter(k=>k!==id||key===id||fileSet(page47).has(id)))
   n.body=cleanHTML(page47.innerHTML);n.updatedAt=now()
   if(persist()&&key!==id)discardPhotos([id])
   closeDialog();renderAll()
  }catch(e){photoError(e)}finally{$('addPhoto').disabled=false}
 })
}
for(const root of [page47,$('sideBody')])root.addEventListener('click',async e=>{
 const x=e.target.closest('[data-file]');if(!x)return
 e.preventDefault()
 const n=root===page47?note():byId(sideId),id=x.dataset.file
 if(!n?.photos.includes(id))return
 try{
  const src=await photoData(id)
  if(audio48(src))return play48(n,id,src,x.textContent);if(isPDF(src))return showPDF(n,id,src,x.textContent)
  const box=showDialog('Xem ảnh'),img=el('img','large-photo'),bar=el('div','dialog-actions')
  $('dialog').classList.add('viewer');img.src=src;img.alt=x.alt;box.append(img)
  if(x.alt&&x.alt!=='Ảnh')box.append(el('p','',x.alt))
  const save=el('a','secondary','Lưu ảnh');save.download='UniEase.jpg';save.href=src;bar.append(save)
  if(n===note()&&!n.deletedAt)bar.append(cmd('Đọc chữ',()=>ocr48(src,id)))
  if(n===note()&&!n.deletedAt&&root===page47)bar.append(cmd('Sửa ảnh',()=>editPicture(n,id,src,x)))
  if(n===note()&&canEdit())bar.append(cmd('Kích thước',()=>resize6(x)),cmd('Ngăn tạm',()=>{collect6(x);closeDialog()}),cmd('Gỡ ảnh',()=>removeFile(n,id)))
  box.append(bar)
 }catch(err){photoError(err)}
})

init49();init48();if(live(recentIds[0]))selected=recentIds[0]

applyTheme()
if(readBlocked)warn('Không đọc được ghi chú. Dữ liệu gốc vẫn được giữ.')
else if(!lastWritten&&state.notes.length)persist()
renderAll()
const undoID=':uniease-restore-v20:'
async function complete(){
 const token=lastWritten
 ensureFresh(token)
 if($('addPhoto').disabled&&canEdit())throw Error('Đang lưu tệp. Hãy thử lại sau khi lưu xong.')
 const snap=await snapshot()
 ensureFresh(token)
 return {...current(),notes:texts(snap.s),book:bundle(snap)}
}
async function unpack(d){
 if(d.book)return prepare(d.book)
 const s=legacy(d.notes)
 stampChanges(s,null)
 for(const n of s.notes)await mark(n)
 return {s,photos:new Map()}
}
async function mergeDrive(d){
 const token=lastWritten
 const a=await snapshot(),b=await unpack(d)
 if(!d.book){
   const pool=a.s.notes.filter(n=>!n.deletedAt)
   b.s.notes=b.s.notes.filter(n=>{
     const i=pool.findIndex(m=>m.title===n.title&&plain(m.body)===notePlain(n))
     if(i<0)return true
     pool.splice(i,1);return false
   })
 }
 const result=await combine(a,b)
 ensureFresh(token)
 return {stats:result.stats,data:{...stripped(d),notes:texts(result.s),book:bundle(result)}}
}
async function replaceAll(d){
 const guard=localStorage.getItem(KEY),before=await complete(),next=await unpack(d)
 const target=JSON.stringify({...stripped(d),book:next.s,notes:texts(next.s)})
 const unchanged=()=>check(guard===localStorage.getItem(KEY),'Dữ liệu trên máy đã thay đổi. Hãy thử lại.')
 unchanged()
 await photoTxn('readwrite',store=>{
   store.put(before,undoID)
   for(const [id,src] of next.photos)store.put(src,id)
 })
 unchanged()
 localStorage.setItem(KEY,target)
 const prior=state
 track49(prior,next.s,true);state=next.s;lastWritten=JSON.stringify(state);unsaved=false;storageOk=true;editing=null
 discardPhotos(prior.notes.flatMap(n=>n.photos))
 closeDialog();selectView('all');window.restoreIndex7?.()
}
window.bookAPI={recordDrive6(book){
 prefs.drive6=Object.fromEntries(book.notes.map(n=>[n.id,n.rev]));savePref();renderList();renderNav()
},files76(adding){
 if(!adding)return export49()
 const box=showDialog('Thêm dữ liệu')
 const picker=el('input');picker.type='file';picker.accept='.json,.zip';picker.onchange=()=>import49(picker.files[0])
 box.append(el('p','','Gộp ghi chú từ tệp UniEase và giữ lại ghi chú hiện tại.'),picker)
},pause(){speech49();remember();stopMedia48();if(!unsaved){setEditMode(false);sideMode(false);if(focusMode)toggleFocus()}},portable:async d=>bundle(await unpack(d)),validate:prepare,applyTheme,complete,replaceAll,mergeDrive,undo:()=>photoTxn('readonly',s=>s.get(undoID)),
 dirty:()=>unsaved||$("addPhoto").disabled,anchor:async packed=>{
  if(!packed.book)return
  const old=structuredClone(state)
  const remote=new Map(packed.book.notes.map(n=>[n.id,n]))
  for(const n of state.notes){
    const r=remote.get(n.id)
    if(r&&n.rev===r.rev){n.bases=r.bases;n.anchor=true}
  }
  if(!persist(true))state=old;renderNav();renderList()
 }}

function connectionStatus(){
 const offline=!navigator.onLine
 const status=$('savedStatus')
 if(!unsaved&&storageOk&&!editing)status.textContent=offline?'Ngoại tuyến · Trên máy':'✓ Đã lưu'
 if(offline)toast('Ngoại tuyến · Ghi chú vẫn lưu trên máy')
}
window.addEventListener('online',connectionStatus)
window.addEventListener('offline',connectionStatus)
if(!navigator.onLine)connectionStatus()
