'use strict'
const esc6=t=>el('span','',String(t)).innerHTML,active6=()=>visible49().filter(n=>!n.deletedAt)
const api6=parent!==window?parent.bridge6:null
function grid6(box,name,items){
 if(name)box.append(el('div','label6',name))
 const g=el('div','grid6')
 for(const [label,fn] of items)g.append(cmd(label,()=>{closeDialog();fn()}))
 box.append(g);return g
}
function choose6(title,rows,fn,term=''){
 const box=showDialog(title),f=field47(box,'Tìm nhanh',term),list=el('div')
 box.append(list)
 function draw(){
  list.replaceChildren()
  for(const r of rows.filter(r=>fold48(r.label).includes(fold48(f.value))).slice(0,150)){
   const b=cmd(r.label,()=>{closeDialog();fn(r)});b.className='pick6';list.append(b)
  }
  if(!list.childElementCount)list.append(el('p','','Không có kết quả.'))
 }
 f.oninput=draw;draw();f.focus()
}
function edit6(fn){
 if(!note()||note().deletedAt)return toast('Mở hoặc tạo một ghi chú trước.')
 if(!canEdit()){setEditMode(true);place47(page47,true)}
 fn()
}
const add6=t=>edit6(()=>format('insertText',t))
function hub6(){
 preserveSelection()
 const b=showDialog('Sổ Tay'),n=note()
 if(n&&!n.deletedAt)b.append(el('small','',(n.conflict?'Có xung đột':synced6(n)?'Đã ghi nhận phiên bản':'Chưa xác nhận trên Drive')+' · '+Math.max(1,Math.ceil(notePlain(n).split(/\s+/).length/220))+' phút đọc'))
 if(api6?.current()){
 const i=api6.current(),linked=active6().filter(n=>n.body.includes('data-tool="'+i+'"')||n.body.includes('data-tool="'+i+':'))
 grid6(b,'Tiện ích đang mở',[['Gắn vào ghi chú',()=>linkTool6(i)],...linked.slice(0,4).map(n=>[displayName(n),()=>openNote(n.id)])])
 }
 grid6(b,'Sổ Tay 7',[['Bản đồ kiến thức',graph7],['Thanh công cụ',toolbar7],['Lịch học FSRS',()=>calendar7()],['Tìm trong tệp',indexMenu7],[prefs.archive7?.includes(selected)?'Đưa ra khỏi lưu trữ':'Lưu trữ ghi chú',archive7],['Đồng bộ tùy chọn',profileMenu7],['Khôi phục bản nháp',recover7],['Tệp dùng chung',duplicate7]])
 grid6(b,'Viết và chèn',[['Bảng',()=>edit6(tableMenu)],['Ký tự y khoa',symbols6],['Mẫu ghi chú',templates6],['Kho đoạn văn',snips6],['Ngăn tạm',tray6],['Công cụ soạn thảo',()=>edit6(moreTools)],['Ngày giờ',()=>add6(new Date().toLocaleString('vi-VN'))]])
 grid6(b,'Tra cứu',[['Tiện ích UniEase',()=>tools6()],['Thuốc và eMed',()=>drugs6()],['Ghi chú liên quan',relations6],['Mục lục và đoạn ghim',outline6],['Tìm kiếm nâng cao',search6],['Ảnh và PDF',media6],['Album ảnh',album6],['Biểu tượng và màu',decorate6]])
 grid6(b,'Học và quản lý',[['Ôn Flashcard',()=>cards48()],['Luyện tập',()=>study6(active6().flatMap(n=>entry48(n).cards))],['Chọn nhiều',batch6],['Đặt nhắc việc',remind6],['Bố cục trang',layout6],[prefs.home6?.includes(selected)?'Bỏ ghim trang chủ':'Ghim lên trang chủ',home6],['Di chuyển khối',blocks6],['Giải quyết xung đột',conflict6],['Tùy chọn',settings]])
 findCommand7(b)
}
const opener6=cmd('Bộ công cụ Sổ Tay',hub6,'✦');opener6.className='icon menu6';$('reading').before(opener6)
const quick6=cmd('Mở bộ công cụ',hub6,'✦');quick6.className='icon menu6';$('listMore').before(quick6)
function symbols6(){
 const b=showDialog('Ký tự y khoa')
 for(const [label,line] of Object.entries({'Điện giải':'Na⁺ K⁺ Ca²⁺ Mg²⁺ Cl⁻ HCO₃⁻','Khí máu':'PaO₂ PaCO₂ SpO₂ FiO₂ SaO₂','Đơn vị':'µg mg/kg mL/h mmol/L mEq/L °C %','Ký hiệu':'≥ ≤ ± ≈ × ÷ ≠ ∞ ↑ ↓ → ← ↔ ⇒ α β γ Δ µ ✓ ✗'})){
  const g=grid6(b,label,line.split(' ').map(t=>[t,()=>add6(t)]));g.style.gridTemplateColumns='repeat(auto-fit,minmax(72px,1fr))'
 }
}
const patterns6={
 'Tóm tắt bệnh học':'Định nghĩa|Nguyên nhân|Cơ chế bệnh sinh|Triệu chứng lâm sàng|Cận lâm sàng|Chẩn đoán|Chẩn đoán phân biệt|Điều trị|Theo dõi và tiên lượng|Tài liệu tham khảo',
 'Chẩn đoán và điều trị':'Tiêu chuẩn|Phân độ|Điều trị|Theo dõi','Chẩn đoán phân biệt':'Vấn đề|Dữ kiện ủng hộ|Dữ kiện loại trừ|Cần bổ sung','Tóm tắt thuốc':'Hoạt chất|Chỉ định|Cách dùng|An toàn|Nguồn','Kháng sinh':'Hoạt chất|Phổ tác dụng|Chức năng thận|Liều và cách dùng|Nguồn','Thủ thuật':'Mục tiêu|Chuẩn bị|Các bước|Theo dõi','Điện tâm đồ':'Nhịp|Trục|Các khoảng|Nhận xét','Khí máu':'Thông số|Phân tích|Kết luận','Bài giảng':'Chủ đề|Ý chính|Câu hỏi','Nghiên cứu':'Câu hỏi|Phương pháp|Kết quả|Hạn chế|Nguồn','Cornell Notes':'Từ khóa|Ghi chép|Tóm tắt','Checklist':'Việc cần làm','Nhật ký trực':'Thời gian|Công việc|Bàn giao','Nhật ký':'Hôm nay|Điều đáng nhớ|Ngày mai'}
function templates6(){
 const b=showDialog('Mẫu ghi chú')
 grid6(b,'Chèn vào vị trí đang viết',Object.entries(patterns6).map(([title,s])=>[title,()=>edit6(()=>insertRich(s.split('|').map(x=>'<h2>'+x+'</h2>'+(title==='Checklist'?'<ul class="checklist"><li><br></li></ul>':'<p><br></p>')).join('')))]))
 grid6(b,'Mẫu riêng · dùng ghi chú gốc',[
 ['Lưu làm mẫu',()=>{if(note()){prefs.patterns6=unique([...(prefs.patterns6||[]),selected]);savePref();toast('Đã lưu mẫu trên máy')}}],
 ...active6().filter(n=>prefs.patterns6?.includes(n.id)).map(n=>[displayName(n),()=>{openNote(n.id);if(note()===n)duplicateNote()}])])
}
function snips6(){
 const b=showDialog('Kho đoạn văn'),key=field47(b,'Viết tắt sau dấu ;',''),t=el('textarea','dialog-input')
 t.rows=4;t.value=selectionRange?.toString()||'';b.append(t)
 action47(b,'Lưu trên thiết bị',()=>{if(!/^[-\p{L}\d_]+$/u.test(key.value)||!t.value.trim())return toast('Nhập tên liền và nội dung.');prefs.snips6=[...(prefs.snips6||[]).filter(r=>r.key!==key.value),{key:key.value,text:t.value}];savePref();snips6()})
 for(const s of prefs.snips6||[])grid6(b,';'+s.key+' · '+s.text.slice(0,50),[['Chèn',()=>add6(s.text)],['Xóa',()=>{prefs.snips6=prefs.snips6.filter(x=>x!==s);savePref();snips6()}]])
}
let clips6=[]
function collect6(node){
 const r=selectionRange
 if(!node&&(!r||r.collapsed))return toast('Bôi đen nội dung trước.')
 const d=el('div');d.append(node?node.cloneNode(true):r.cloneContents())
 clips6.push({id:selected,body:cleanHTML(d.innerHTML)})
 toast('Ngăn tạm · '+clips6.length+' mục')
}
function tray6(){
 clips6=clips6.filter(c=>live(c.id))
 const b=showDialog('Ngăn tạm · '+clips6.length)
 function paste(rows){
  edit6(()=>{
   const html=rows.map(c=>{
    const n=byId(c.id),d=el('div');d.innerHTML=c.body
    for(const x of d.querySelectorAll('[data-file]'))if(!n.photos.includes(x.dataset.file))x.remove()
    note().photos=unique([...note().photos,...fileSet(d)])
    return d.innerHTML+'<p><a data-ref="'+esc6(c.id).replaceAll('"','&quot;')+'" href="#note">↗ '+esc6(displayName(n))+'</a></p>'
   }).join('')
   insertRich(html);hydrate(page47,note())
  })
 }
 if(!clips6.length)b.append(el('p','','Bôi đen rồi chọn Ngăn tạm, hoặc nhấp phải vào ảnh hay bảng. Ngăn sẽ trống khi tải lại.'))
 else grid6(b,'Tổng hợp',[['Chèn tất cả',()=>paste(clips6)],['Tạo ghi chú',async()=>{const id=selected;await newNote();if(selected!==id)paste(clips6)}],['Dọn ngăn',()=>clips6=[]]])
 clips6.forEach((c,i)=>grid6(b,displayName(byId(c.id))+' · '+plain(c.body).slice(0,50),[['Chèn',()=>paste([c])],['Bỏ',()=>{clips6.splice(i,1);tray6()}]]))
}
pin49.subscribe(()=>{if(pin49.locked){clips6=[];bar6.hidden=true}})
function table6(c){
 const tr=c.parentNode,t=tr.closest('table'),i=tr.rowIndex,j=c.cellIndex
 const move=(node,dir)=>{const x=dir<0?node.previousElementSibling:node.nextElementSibling;if(x)dir<0?x.before(node):x.after(node)}
 const run=fn=>()=>{fn();changed();place47(c)}
 const b=showDialog('Bảng')
 grid6(b,'Vị trí',[[ 'Hàng lên',run(()=>move(tr,-1))],['Hàng xuống',run(()=>move(tr,1))],...[-1,1].map(k=>[k<0?'Cột trái':'Cột phải',run(()=>{for(const r of t.rows)if(r.cells[j])move(r.cells[j],k)})])])
 grid6(b,'Gộp ô',[['Gộp nhiều hàng và cột',()=>tableRange7(c)],['Gộp sang phải',run(()=>{const x=c.nextElementSibling;if(x){c.append(el('br'),...x.childNodes);x.remove();c.colSpan=2}})],['Gộp xuống',run(()=>{const x=t.rows[i+1]?.cells[j];if(x&&tr.parentNode===x.parentNode.parentNode){c.append(el('br'),...x.childNodes);x.remove();c.rowSpan=2}})]])
 grid6(b,'Màu nền',['#fae6ae','#d4eadb','#f5cfc7','#c9e2fa',''].map((color,i)=>[['Vàng','Xanh lá','Hồng','Xanh lam','Xóa màu'][i],run(()=>{c.style.backgroundColor=color;c.style.color=color?'#23302b':''})]))
}
function split6(c){return unmerge7(c)}
const bar6=el('div','bar6');bar6.hidden=true;document.body.append(bar6)
let style6=null
function wrap6(kind){
 if(!selectionRange||selectionRange.collapsed)return
 if(!selectionRange.toString().trim()||selectionRange.cloneContents().querySelector('[data-file],table,details,a'))return toast('Hãy chọn riêng phần chữ.')
 const x=el('span','',selectionRange.toString());x.dataset.kind=kind
 insertRich(x.outerHTML)
}
function markStyle6(){
 const x=selectionRange.startContainer,s=getComputedStyle(x.nodeType===1?x:x.parentElement)
 style6={fontWeight:s.fontWeight,fontStyle:s.fontStyle,color:s.color,backgroundColor:s.backgroundColor,textDecorationLine:s.textDecorationLine};toast('Chọn văn bản khác rồi bấm Dán kiểu')
}
function bubble6(){
 const s=getSelection()
 if(!s.rangeCount||s.isCollapsed||!page47.contains(s.anchorNode)||!page47.contains(s.focusNode)||$('dialog').open){bar6.hidden=true;return}
 preserveSelection()
 const r=selectionRange.getBoundingClientRect()
 if(!r.width||r.bottom<0||r.top>innerHeight){bar6.hidden=true;return}
 const selected73=s.toString();const items=[['Nghe',()=>listen73(selected73)],['Ngăn tạm',()=>collect6()]]
 if(canEdit())items.unshift(['B',()=>format('bold')],['I',()=>format('italic')],['Tô màu',inkMenu],['Che',()=>wrap6('cloze')],['Ghim',()=>wrap6('bookmark')],['Thẻ',makeCard])
 if(canEdit())items.push(['Sao kiểu',markStyle6],...(style6?[['Dán kiểu',()=>{const x=el('span','',selectionRange.toString());Object.assign(x.style,style6);insertRich(x.outerHTML)}]]:[]),['2 cột',()=>wrap6('columns')],['3 cột',()=>wrap6('three')],['Điền khuyết',cloze7])
 bar6.replaceChildren(...items.map(([name,fn])=>cmd(name,()=>{bar6.hidden=true;fn()})))
 bar6.hidden=false;bar6.style.left=Math.max(4,Math.min(innerWidth-bar6.offsetWidth-6,r.left))+'px';bar6.style.top=Math.max(4,r.top>54?r.top-51:r.bottom+4)+'px'
}
bar6.onmousedown=e=>e.preventDefault()
document.addEventListener('selectionchange',bubble6)
canvas.addEventListener('scroll',()=>bar6.hidden=true)
page47.addEventListener('contextmenu',e=>{const node=e.target.closest('img,table');if(node){e.preventDefault();options47('Đoạn đã chọn',[['Đưa vào ngăn tạm',()=>collect6(node)]])}})
page47.addEventListener('click',e=>{
 const x=e.target.closest('[data-kind=cloze]');if(x&&!canEdit())x.classList.toggle('seen6')
 const a=e.target.closest('[data-tool]');if(a){if(a.dataset.tool.startsWith('20:')&&api6)return;e.preventDefault();e.stopImmediatePropagation();api6?.launch(a.dataset.tool,a.dataset.inputs)}
},true)
page47.onpointerout=e=>{e.target.closest('a[data-ref]')?.removeAttribute('title')};page47.onpointerover=e=>{const a=e.target.closest('a[data-ref]');if(a){const n=byId(a.dataset.ref);a.title=n&&!n.deletedAt?notePlain(n).slice(0,260):'Không khả dụng'}}
const slash6={thuoc:()=>drugs6(),emed:()=>drugs6(),crcl:()=>linkTool6(13),truyendich:()=>linkTool6(19),btiemdien:()=>linkTool6(8),ghichu:()=>link48(),flashcard:makeCard,mau:templates6,bang:tableMenu,anh:()=>$('photoInput').click(),kyhieu:symbols6,h1:()=>format('formatBlock','h1'),h2:()=>format('formatBlock','h2'),viec:()=>format('checklist')}
page47.addEventListener('keydown',e=>{
 if(e.isComposing||!canEdit()||!['Enter',' ','Tab'].includes(e.key))return
 preserveSelection()
 const r=selectionRange;if(!r?.collapsed||r.startContainer.nodeType!==3)return
 const t=r.startContainer.data.slice(0,r.startOffset).split(/\s/).pop()
 let run
 if(t==='/')run=()=>options47('Lệnh nhanh',Object.entries(slash6).map(([k,f])=>['/'+k,f]))
 else if(t.startsWith('/')&&Object.hasOwn(slash6,t.slice(1)))run=slash6[t.slice(1)]
 else if(t.startsWith('@')&&t.length>1)run=()=>drugs6(t.slice(1))
 else if(t==='[]')run=slash6.viec
 else if(t.startsWith(';')){const s=prefs.snips6?.find(s=>s.key===t.slice(1));if(s)run=()=>add6(s.text)}
 else if(/^https?:\/\/[^\s]+$/i.test(t)&&!r.startContainer.parentElement.closest('a'))run=()=>{const a=el('a','',t);a.href=t;insertRich(a.outerHTML+'&nbsp;')}
 if(!run)return
 e.preventDefault();e.stopImmediatePropagation();r.setStart(r.startContainer,r.startOffset-t.length);restoreSelection();document.execCommand('delete');preserveSelection();changed();run()
},true)
function outline6(){
 const rows=[...page47.querySelectorAll('h1,h2,h3,h4,summary,[data-kind=bookmark]')].map(x=>({label:(x.dataset.kind?'◆ ':'')+x.textContent,x}))
 choose6('Mục lục và đoạn ghim',rows,({x})=>{page47.querySelectorAll('.closed6').forEach(h=>h.classList.remove('closed6'));foldSections6();x.scrollIntoView({block:'center'});x.animate([{background:'#ffda88'},{background:'transparent'}],1200)})
}
function relations6(){
 const a=note();if(!a)return toast('Chọn ghi chú trước.')
 const ad=entry48(a),list=active6().filter(n=>n!==a).map(n=>{
  const d=entry48(n),tags=d.tags.filter(t=>ad.tags.includes(t))
  const words=fold48(displayName(n)).split(/\s+/).filter(t=>t.length>3&&ad.full.includes(t))
  return {n,kind:[ad.links.includes(n.id)?'→':'',d.links.includes(a.id)?'←':'',...tags,...words.slice(0,2)].filter(Boolean).join(' ')}
 }).filter(r=>r.kind)
 const box=showDialog('Liên kết và chủ đề chung')
 box.append(el('p','',displayName(a)+' · '+list.length+' liên quan'))
 graph6(box,a,list);for(const r of list)grid6(box,r.kind,[[displayName(r.n),()=>openNote(r.n.id)]])
}
function near6(a,b){
 if(Math.abs(a.length-b.length)>1)return false
 if(a.length>b.length)return near6(b,a)
 let i=0;while(i<a.length&&a[i]===b[i])i++
 return a.slice(i+(a.length===b.length?1:0))===b.slice(i+1)
}
function match6(n,q,d){
 if(q.startsWith('in:'))return fold48(folderPath(n.folderId)).includes(q.slice(3).trim())
 if(q==='today')return smartTest('today',n)
 if(q==='is:ghim')return n.pinned
 if(q==='is:chuaxong')return d.pending
 if(q.startsWith('has:'))return !!d[({anh:'photo',pdf:'pdf',bang:'table',audio:'audio'})[q.slice(4)]]
 if(/^\d+d$/.test(q))return Date.now()-Date.parse(n.updatedAt)<=parseInt(q)*86400000
 if(n.photos.some(id=>fold48(textIndex6.get(id)||'').includes(q)))return true
 return q.length>=5&&!q.includes(':')&&d.full.split(/\s+/).some(w=>near6(q,w))
}
function jump6(q){
 CSS.highlights?.delete('find6');if(!q||!window.Highlight)return
 const w=document.createTreeWalker(page47,NodeFilter.SHOW_TEXT),hits=[]
 for(let t;t=w.nextNode();){
  const i=fold48(t.data).indexOf(fold48(q))
  if(i<0)continue
  const r=document.createRange();r.setStart(t,i);r.setEnd(t,Math.min(t.length,i+q.length));hits.push(r)
 }
 if(hits.length){CSS.highlights.set('find6',new Highlight(...hits));setTimeout(()=>hits[0].startContainer.parentElement?.scrollIntoView({block:'center'}),100)}
}
function search6(){
 const b=showDialog('Tìm trong thư viện'),f=field47(b,'Từ khóa hoặc bộ lọc',query)
 const use=(q,filters={})=>{closeDialog();selectView('all');filters48=filters;query=$('search').value=q;renderList();$('search').focus()}
 action47(b,'Tìm',()=>use(f.value,filters48))
 action(b,'Lưu bộ lọc hiện tại',()=>{prefs.queries6=[...(prefs.queries6||[]),{q:f.value,filters:structuredClone(filters48)}].slice(-20);savePref();search6()})
 grid6(b,'Lối tắt',['today','7d','has:ảnh','has:pdf','is:ghim','is:chưaxong','in:'].map(s=>[s,()=>use(s)]))
 grid6(b,'Đã lưu',(prefs.queries6||[]).map(r=>[r.q||JSON.stringify(r.filters),()=>use(r.q,r.filters)]))
}
function batch6(){
 const b=showDialog('Chọn nhiều ghi chú'),rows=filtered().filter(n=>!n.deletedAt),picks=new Set()
 grid6(b,'Thao tác',[['Chuyển thư mục',()=>choose6('Thư mục',[{id:null,label:'Chưa phân loại'},...state.folders.filter(f=>!folderBlocked49(f.id)).map(f=>({id:f.id,label:folderPath(f.id)}))],f=>{
 for(const n of picks){n.folderId=f.id;n.updatedAt=now()}persist();renderAll()
 })],['Xuất Word',async()=>{if(picks.size)download('SoTay.docx',await word49([...picks]),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}],['In / PDF',()=>picks.size&&print49([...picks])],[view==='archive7'?'Đưa ra khỏi lưu trữ':'Lưu trữ',()=>{
 if(!picks.size)return
 const ids=new Set(prefs.archive7||[])
 for(const n of picks){if(view==='archive7')ids.delete(n.id);else ids.add(n.id)}
 prefs.archive7=[...ids];savePref();selectView(view)
 }]])
 for(const n of rows){const l=el('label','pick6'),c=el('input');c.type='checkbox';c.onchange=()=>c.checked?picks.add(n):picks.delete(n);l.append(c,document.createTextNode(' '+displayName(n)));b.append(l)}
}
function remind6(){
 if(!note())return
 const b=showDialog('Nhắc khi Sổ Tay đang mở'),t=field47(b,'Ngày và giờ',prefs.rem6?.[selected]||'','datetime-local')
 action47(b,'Lưu',()=>{prefs.rem6??={};prefs.rem6[selected]=t.value;savePref();closeDialog()})
 action(b,'Bỏ nhắc',()=>{delete prefs.rem6?.[selected];savePref();closeDialog()})
}
setInterval(()=>{for(const [id,t] of Object.entries(prefs.rem6||{}))if(live(id)&&Date.parse(t)<=Date.now()&&!$('dialog').open&&(!api6||api6.visible())){delete prefs.rem6[id];savePref();options47('Đến giờ · '+displayName(byId(id)),[['Mở ghi chú',()=>openNote(id)]]);break}},15000)
function layout6(){
 const b=showDialog('Bố cục trang')
 grid6(b,'Hiển thị',[['Đọc sách',()=>{if(canEdit())setEditMode(false);canvas.classList.toggle('book6');toggleFocus()}],['Tập trung',toggleFocus],['Ẩn / hiện thư mục',()=>$('app').classList.toggle('hide6')],['Cỡ chữ và nền',readingOptions]])
 grid6(b,'Giấy',[['Trơn',''],['Kẻ ngang','ruled6'],['Chấm','dots6']].map(([s,k])=>[s,()=>{prefs.paper6=k;savePref();apply6()}]))
 grid6(b,'Ảnh mới',[['JPEG gốc','original'],['Chất lượng cao','high'],['Tiết kiệm','small']].map(([s,k])=>[(prefs.photo6===k?'✓ ':'')+s,()=>{prefs.photo6=k;savePref()}]))
}
function apply6(){
 for(const k of ['ruled6','dots6'])canvas.classList.toggle(k,prefs.paper6===k)
 for(const k of ['a','b'])if(prefs[k+'6']){$('app').classList.add('sized6');$('app').style.setProperty('--'+k+'6',prefs[k+'6']+'px')}
}
apply6()
for(const [selector,k] of [['.sidebar','a'],['.list-panel','b']]){
 const root=document.querySelector(selector),g=el('div','grip6');root.append(g)
 g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);g.onpointermove=e=>{prefs[k+'6']=Math.min(k==='a'?310:400,Math.max(k==='a'?190:245,e.clientX-root.getBoundingClientRect().left));apply6()}}
 g.onlostpointercapture=()=>{g.onpointermove=null;savePref()}
}
const progress6=el('div');progress6.id='progress6';canvas.before(progress6)
function update6(){progress6.style.width=100*Math.min(1,canvas.scrollTop/Math.max(1,canvas.scrollHeight-canvas.clientHeight))+'%'}
canvas.addEventListener('scroll',update6);update6()
document.addEventListener('keydown',e=>{
 if(!(e.ctrlKey||e.metaKey)||$('dialog').open)return
 const k=e.key.toLowerCase()
 if(!['k','s','p'].includes(k)&&!(e.shiftKey&&k==='f'))return
 e.preventDefault();e.stopImmediatePropagation()
 if(k==='k')hub6()
 if(k==='s'){changed();toast(unsaved?'Chưa lưu được':window.tempBook6?'Đã lưu tạm trong tab':'Đã lưu trên máy')}
 if(k==='p'&&note())print49([note()]).catch(e=>toast(e.message))
 if(k==='f')search6()
},true)
function toolHTML6(i,label,fields){const a=el('a','','↗ '+label);a.href='#tool';a.dataset.tool=String(i);if(fields?.length)a.dataset.inputs=JSON.stringify(fields);return a.outerHTML}
function linkTool6(i,label=api6?.tools.find(t=>t.i===i)?.label){
 if(!label)return toast('Mở Sổ Tay từ UniEase để dùng liên kết.')
 edit6(()=>insertRich(toolHTML6(i,label)+'&nbsp;'))
}
function tools6(){
 if(!api6)return toast('Mở từ UniEase để liên kết.')
 const i=api6.current(),b=showDialog('Tiện ích UniEase')
 if(i)grid6(b,'Đang sử dụng',[['Gắn tiện ích hiện tại',()=>linkTool6(i)],['Xem ghi chú đã liên kết',()=>choose6('Ghi chú liên quan',active6().filter(n=>n.body.includes('data-tool="'+i+'"')||n.body.includes('data-tool="'+i+':')).map(n=>({label:displayName(n),n})),r=>openNote(r.n.id))]])
 grid6(b,'Chèn liên kết',api6.tools.map(t=>[t.label,()=>linkTool6(t.i)]))
}
function drug6(r){return showDrug7(r)}
function drugs6(term=''){
 if(!api6)return toast('Mở từ UniEase để tra thuốc.')
 choose6('Hoạt chất · Wiki eMed',api6.drugs().map(r=>({label:[r.label,...r.brands].join(' · '),r})),x=>drug6(x.r),term)
}
function lookup6(term){
 choose6('Tìm trong UniEase',[...active6().map(n=>({label:'Ghi chú · '+displayName(n)+' — '+notePlain(n).slice(0,90)+(fold48(notePlain(n)).includes(fold48(term))?' · '+term:''),run:()=>{openNote(n.id);jump6(term)}})),...api6.drugs().map(r=>({label:'Thuốc · '+[r.label,...r.brands].join(' · '),run:()=>drug6(r)})),...api6.tools.map(t=>({label:t.label,run:()=>api6.launch(String(t.i))}))],r=>r.run(),term)
}
function capture6({i,title,inputs,result,fields}){
 const b=showDialog('Lưu kết quả'),t=el('textarea','dialog-input'),stamp=new Date().toLocaleString('vi-VN')
 b.append(el('p','',title+' · '+stamp),el('small','','Kiểm tra đơn vị và bỏ dữ liệu nhận diện trước khi lưu. Chỉ các trường đang hiển thị được lấy tự động.'))
 t.rows=8;t.value=inputs.map(r=>r.join(' · ')).join('\n')+'\n'+result;b.append(t)
 if(!result)b.append(el('p','','Chưa đọc được vùng kết quả. Nhập hoặc dán phần cần lưu bên trên.'))
 const remember=el('input');remember.type='checkbox'
 if(fields?.length){const l=el('label','pick6');l.append(remember,document.createTextNode(' Lưu ô số và lựa chọn hỗ trợ để điền lại khi mở liên kết'));b.append(l)}
 const save=()=>edit6(()=>{place47(page47,true);insertRich('<p>'+toolHTML6(i,title,remember.checked?fields:null)+'</p><p>'+stamp+' · UniEase v7</p><table>'+t.value.split('\n').filter(Boolean).map(l=>'<tr><td>'+esc6(l)+'</td></tr>').join('')+'</table><p><br></p>')})
 grid6(b,'Đích đến',[['Ghi chú mới',async()=>{const old=selected;await newNote();if(old!==selected){$('noteTitle').value=title;save()}}],...(note()&&!note().deletedAt?[['Cuối ghi chú này',save]]:[]),['Chọn ghi chú',()=>choose6('Chọn ghi chú',active6().map(n=>({label:displayName(n),n})),r=>{openNote(r.n.id);if(note()===r.n)save()})],['Sao chép',()=>navigator.clipboard.writeText(t.value).catch(()=>toast('Không có quyền sao chép.'))]])
}
const textIndex6=new Map()
function pen6(c,ctx,box,mark){
 const line=el('div','grid6'),color=el('input');color.type='color';color.value='#b63d29'
 let mode='',start,prev
 for(const [name,m] of [['Bút','pen'],['Khoanh','circle'],['Mũi tên','arrow'],['Dừng vẽ','']])line.append(cmd(name,()=>{mode=m;c.style.touchAction=m?'none':'auto';for(const b of line.querySelectorAll('button'))b.style.fontWeight=b.textContent===name?'bold':''}))
 line.append(color);box.append(line,el('small','','Cắt và xoay trước khi vẽ. Đổi vùng cắt hoặc xoay sẽ xóa nét vẽ.'))
 const point=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 c.onpointerdown=e=>{if(!mode)return;c.setPointerCapture(e.pointerId);start=point(e);prev=mode==='pen'?null:ctx.getImageData(0,0,c.width,c.height)}
 c.onpointermove=e=>{
 if(!start||!mode)return
 const [x,y]=start,[u,v]=point(e),l=Math.max(2,c.width/220)
 ctx.save();ctx.resetTransform();if(prev)ctx.putImageData(prev,0,0)
 ctx.strokeStyle=color.value;ctx.lineWidth=l;ctx.lineCap='round';ctx.beginPath()
 if(mode==='circle')ctx.ellipse((x+u)/2,(y+v)/2,Math.abs(x-u)/2,Math.abs(y-v)/2,0,0,Math.PI*2)
 else{ctx.moveTo(x,y);ctx.lineTo(u,v);if(mode==='pen')start=[u,v]
 else for(const a of [-.55,.55]){const theta=Math.atan2(v-y,u-x)+a;ctx.moveTo(u,v);ctx.lineTo(u-5*l*Math.cos(theta),v-5*l*Math.sin(theta))}}
 ctx.stroke();ctx.restore();mark()
 }
 c.onlostpointercapture=()=>{start=prev=null}
}
async function media6(){
 const b=showDialog('Tệp trong Sổ Tay'),list=el('div','grid6'),seen=new Set()
 b.append(el('small','','Mỗi tệp giống nhau chỉ hiện một lần. Mở ảnh để nhận dạng chữ hoặc luyện che hình.'),list)
 for(const n of active6())for(const id of n.photos){
  if(!b.isConnected||blocked49(n))return
  if(seen.has(id))continue
  seen.add(id)
  const src=await photoData(id).catch(()=>null)
  if(!src||!b.isConnected||blocked49(n))continue
  const button=cmd(displayName(n),()=>{
   if(!live(n.id))return
   closeDialog();openNote(n.id);if(note()!==n)return
   if(isPDF(src))return showPDF(n,id,src,'Tài liệu.pdf')
   if(audio48(src))return play48(n,id,src,'Ghi âm')
   const box=showDialog(displayName(n)),im=el('img');im.src=src;im.style.width='100%';box.append(im)
   grid6(box,'Hình ảnh',[['Nhận dạng chữ',()=>{setEditMode(true);place47(page47,true);ocr48(src,id)}],['Che hình để ôn',()=>mask6(src,id)],['Mở ghi chú',()=>{}]])
  })
  if(!audio48(src)&&!isPDF(src)){const im=el('img');im.src=src;im.style='width:100%;height:105px;object-fit:cover';button.prepend(im)}
  else button.prepend(document.createTextNode(isPDF(src)?'PDF · ':'Âm thanh · '))
  list.append(button)
 }
 if(!seen.size)b.append(el('p','','Chưa có tệp đính kèm.'))
}
function mask6(src,id){return mask7(src,id)}
function pdf6(box,url,id,n){
 const status=el('p'),root=el('div'),page=el('canvas'),actions=el('div','grid6')
 page.style.width='100%';root.append(actions,page);box.append(status,root)
 let pdf,no=1,painting=false,base,start
 const drawMarks=()=>{
  if(!base)return
  const ctx=page.getContext('2d')
  ctx.putImageData(base,0,0)
  ctx.fillStyle='rgba(255,211,20,.38)'
  for(const [x,y,w,h] of prefs.marks6?.[id]?.[no]||[])ctx.fillRect(x*page.width,y*page.height,w*page.width,h*page.height)
 }
 const coords=e=>{const r=page.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
 page.onpointerdown=e=>{if(page.style.touchAction!=='none'||!base||painting)return;page.setPointerCapture(e.pointerId);start=coords(e)}
 page.onpointerup=e=>{
  if(!start||painting)return
  const [x,y]=start,[u,v]=coords(e);start=null
  prefs.marks6??={};prefs.marks6[id]??={};prefs.marks6[id][no]??=[]
  prefs.marks6[id][no].push([x,y,u-x,v-y]);savePref();drawMarks()
 }
 page.onpointercancel=()=>start=null
 async function render(k){
  if(painting||!pdf||k<1||k>pdf.numPages)return
  painting=true
  try{const p=await pdf.getPage(k),v=p.getViewport({scale:Math.min(2,1500/p.getViewport({scale:1}).width)})
   page.width=v.width;page.height=v.height;no=k;status.textContent='Trang '+no+' / '+pdf.numPages
   await p.render({canvasContext:page.getContext('2d'),viewport:v}).promise
   await pdfText7(p,v,id,k,actions,drawMarks);base=page.getContext('2d').getImageData(0,0,page.width,page.height);drawMarks()
  }catch{status.textContent='Không hiển thị được trang. Hãy chọn Mở PDF.'}finally{painting=false}
 }
 action(box,'Đọc và tìm trong PDF',async()=>{
 try{
  if(pdf)return
  status.textContent='Đang mở tài liệu…'
  const lib=await import('./pdf.min.mjs')
  lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',new URL('plus6.js',document.querySelector('script[src*="plus6"]').src)).href
  pdf=await lib.getDocument({data:new Uint8Array(await (await fetch(url)).arrayBuffer()),isEvalSupported:false}).promise
  if(!box.isConnected){pdf.destroy();return}
  $('dialog').classList.add('viewer')
  const search=field47(box,'Tìm nội dung có lớp chữ'),matches=el('div','grid6')
  actions.append(cmd('‹ Trước',()=>render(no-1)),cmd('Sau ›',()=>render(no+1)))
  const marker=cmd('Tô vùng',()=>{const active=page.style.touchAction!=='none';page.style.touchAction=active?'none':'auto';marker.textContent=active?'Dừng tô':'Tô vùng';page.style.cursor=active?'crosshair':'default'})
  actions.append(marker,cmd('Hoàn tác nét tô',()=>{prefs.marks6?.[id]?.[no]?.pop();savePref();drawMarks()}))
  box.append(el('small','','Kéo để tô vùng. Dấu tô lưu trên thiết bị. Bình luận lưu trong ghi chú.'),matches)
  action(box,'Tìm và lập chỉ mục trong phiên',async()=>{
   const q=fold48(search.value.trim()),texts=[];matches.replaceChildren()
   for(let k=1;k<=pdf.numPages&&box.isConnected;k++){
    const text=(await (await pdf.getPage(k)).getTextContent()).items.map(t=>t.str).join(' ')
    texts.push(text)
    if(q&&fold48(text).includes(q))matches.append(cmd('Trang '+k,()=>render(k)))
   }
   if(box.isConnected){cacheText7(id,texts.join(' '));status.textContent='Đã quét · '+matches.childElementCount+' trang khớp';renderList()}
  })
  action(box,'Ghi chú trang này',()=>{
   const k=no,form=showDialog('Trang '+k),input=field47(form,'Trích đoạn hoặc bình luận')
   action47(form,'Thêm vào cuối ghi chú',()=>{if(!input.value.trim()||note()!==n)return;closeDialog();edit6(()=>{place47(page47,true);insertRich('<blockquote class="notice">PDF · Trang '+k+'<br><mark>'+esc6(input.value)+'</mark></blockquote>')})})
  })
  await render(1)
 }catch{status.textContent='Không đọc được tệp tại đây. Có thể mở PDF bằng trình duyệt.'}
 })
}
function study6(cards){
 const b=showDialog('Luyện tập'),log=(prefs.log6||[]).filter(x=>cards.some(c=>c.id===x.id))
 if(!cards.length){b.append(el('p','','Bôi đen đáp án khi chỉnh sửa rồi chọn Thẻ.'));return}
 const missed=cards.filter(c=>log.findLast(x=>x.id===c.id)?.days<2)
 b.append(el('p','',cards.length+' thẻ · '+log.length+' lượt ôn · '+Math.round(log.reduce((s,r)=>s+(r.ms||0),0)/1000)+' giây'+(log.length?' · '+Math.round(100*log.filter(x=>x.days>=2).length/log.length)+'% chọn Tốt hoặc Dễ':'')))
 grid6(b,'Luyện tập',[['Lịch tháng và tiến độ',()=>calendar7(cards)],['Đảo hai mặt',()=>study48(cards.map(c=>({...c,front:c.back,back:c.front})))],['Thẻ khó · '+missed.length,()=>missed.length?study48(missed):toast('Không có thẻ khó')],['Trắc nghiệm',()=>quiz6(cards,0,0)],['Theo thư mục',()=>choose6('Bộ thẻ',unique(cards.map(c=>c.n.folderId)).map(id=>({label:folderName(id),id})),r=>study48(cards.filter(c=>c.n.folderId===r.id)))]])
 grid6(b,'Lịch 7 ngày',Array.from({length:7},(_,i)=>{
  const date=new Date();date.setDate(date.getDate()+i)
  const rows=cards.filter(c=>i===0?due48(c):day48(prefs.reviews?.[c.id]?.next||0)===day48(date))
  return [(i?date.toLocaleDateString('vi-VN'):'Đến hạn')+' · '+rows.length,()=>rows.length?study48(rows):toast('Chưa có thẻ')]
 }))
}
function quiz6(cards,i,score){
 if(i===cards.length)return toast('Kết quả · '+score+' / '+cards.length)
 const c=cards[i],b=showDialog('Trắc nghiệm · '+(i+1)+' / '+cards.length)
 const opts=unique(cards.map(x=>x.back)).filter(x=>x!==c.back).sort(()=>Math.random()-.5).slice(0,3)
 if(!opts.length){b.append(el('p','','Cần ít nhất hai đáp án khác nhau.'));return}
 b.append(el('p','',c.front))
 for(const answer of [...opts,c.back].sort(()=>Math.random()-.5))action(b,answer,()=>{
  const ok=answer===c.back,box=showDialog(ok?'Chính xác':'Đáp án đúng')
  box.append(el('p','',c.back));action47(box,'Tiếp tục',()=>{closeDialog();quiz6(cards,i+1,score+Number(ok))})
 })
}
function conflict6(){
 const conflicts=visible49().filter(n=>n.conflict)
 const b=showDialog('Đối chiếu xung đột')
 if(!conflicts.length)b.append(el('p','','Không có xung đột cần xem.'))
 for(const n of conflicts.filter(n=>!n.id.startsWith('copy-')||!conflicts.some(c=>'copy-'+c.rev===n.id))){
  const other=conflicts.find(c=>c.id==='copy-'+n.rev)
  const pair=[n,other].filter(Boolean),g=el('div','compare49')
  for(const r of pair){
   const p=el('div','preview49')
   p.append(el('h3','',displayName(r)),el('small','',new Date(r.updatedAt).toLocaleString('vi-VN')+(r.deletedAt?' · Thùng rác':'')),el('p','',readable49(r.body)),cmd('Xem đầy đủ',()=>{closeDialog();openNote(r.id)}))
   g.append(p)
  }
  b.append(g)
  action(b,'Đã đối chiếu · Giữ nguyên nội dung',()=>{for(const r of pair)r.conflict=false;persist();renderAll();conflict6()})
 }
}
function home6(){
 const n=note();if(!n||n.deletedAt)return
 const ids=new Set(prefs.home6||[]);if(ids.has(n.id))ids.delete(n.id);else ids.add(n.id)
 prefs.home6=[...ids];savePref();toast(ids.has(n.id)?'Đã ghim lối tắt trên máy':'Đã bỏ lối tắt')
}
function folderDrag6(row,f){
 if(folderBlocked49(f.id))return
 row.draggable=true
 row.ondragstart=e=>e.dataTransfer.setData('application/x-ue-folder',f.id)
 row.ondragover=e=>e.preventDefault()
 row.ondrop=e=>{
  e.preventDefault()
  const from=folder(e.dataTransfer.getData('application/x-ue-folder'))
  if(!from||f===from||folderBlocked49(from.id)||from.parent!==f.parent)return toast('Kéo giữa các thư mục cùng cấp.')
  const fs=state.folders,i=fs.indexOf(f);fs.splice(fs.indexOf(from),1);fs.splice(i,0,from);persist();renderNav()
 }
}
renderNav()
function blocks6(){
 edit6(()=>{
  let dragging
  const b=showDialog('Sắp xếp đoạn, bảng và ảnh')
  function move(x,y){
   if(!page47.contains(x)||!page47.contains(y)||x===y)return
   if(x.compareDocumentPosition(y)&Node.DOCUMENT_POSITION_FOLLOWING)y.after(x);else y.before(x)
   changed();blocks6()
  }
  const nodes=[...page47.childNodes]
  nodes.forEach((x,i)=>{
   const g=grid6(b,(i+1)+' · '+(x.textContent.trim().slice(0,60)||x.nodeName),[['↑',()=>move(x,nodes[i-1]||x)],['↓',()=>move(x,nodes[i+1]||x)],['Ngăn tạm',()=>collect6(x)]])
   g.draggable=true;g.ondragstart=e=>{dragging=x;e.dataTransfer.setData('text/plain',String(i))};g.ondragover=e=>e.preventDefault();g.ondrop=e=>{e.preventDefault();if(dragging)move(dragging,x)}
  })
 })
}
function graph6(b,a,list){
 if(!list.length)return
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 400 270');svg.style='width:100%;max-height:280px'
 const draw=(type,attrs)=>{const x=document.createElementNS(svg.namespaceURI,type);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);svg.append(x);return x}
 const nodes=list.slice(0,8).map(({n},i)=>{const t=i*Math.PI*2/Math.min(8,list.length);return [n,200+132*Math.cos(t),135+108*Math.sin(t)]})
 for(const [,x,y] of nodes)draw('line',{x1:200,y1:135,x2:x,y2:y,stroke:'var(--muted)'})
 for(const [n,x,y] of [...nodes,[a,200,135]]){
  const rect=draw('rect',{x:x-61,y:y-15,width:122,height:30,rx:9,fill:n===a?'var(--selected)':'var(--list)',stroke:'var(--line)'})
  const t=draw('text',{x,y:y+4,'text-anchor':'middle',fill:'var(--text)','font-size':11})
  t.textContent=displayName(n).slice(0,17)
  for(const item of [rect,t]){item.style.cursor='pointer';item.onclick=()=>{closeDialog();openNote(n.id)}}
 }
 b.append(svg)
}
async function html6(rows){
 const root=el('div')
 for(const n of rows){
  const body=el('article');body.innerHTML=cleanHTML(n.body);body.prepend(el('h1','',displayName(n)))
  for(const im of body.querySelectorAll('img[data-file]'))if(n.photos.includes(im.dataset.file))im.src=await photoData(im.dataset.file)
  for(const x of body.querySelectorAll('a[data-tool],a[data-ref]'))x.replaceWith(document.createTextNode(x.textContent))
  root.append(body)
 }
 return new Blob(['<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sổ Tay</title><style>body{margin:5% auto;padding:20px;max-width:800px;font:18px/1.6 Georgia}img{max-width:100%}td,th{border:1px solid;padding:6px}table{border-collapse:collapse}</style>',root.innerHTML],{type:'text/html;charset=utf-8'})
}
$('noteList').addEventListener('contextmenu',e=>{
 const n=byId(e.target.closest('.note-card')?.dataset.id);if(!n||n.deletedAt)return
 e.preventDefault();options47(displayName(n),[['Mở',()=>openNote(n.id)],['Ghim / bỏ ghim',()=>{n.pinned=!n.pinned;persist();renderAll()}],['Chuyển thư mục',()=>{openNote(n.id);if(note()===n)moveNote()}],['Xuất',()=>export49(n)]])
})
let press6
$('noteList').addEventListener('pointerdown',e=>{
 const n=byId(e.target.closest('.note-card')?.dataset.id)
 if(!n||e.pointerType==='mouse')return
 press6=setTimeout(()=>{if(!blocked49(n)){const b=showDialog(displayName(n));b.append(el('p','',notePlain(n).slice(0,800)));action47(b,'Mở',()=>{closeDialog();openNote(n.id)})}},550)
})
for(const event of ['pointerup','pointermove','pointercancel'])$('noteList').addEventListener(event,()=>clearTimeout(press6))
if(window.tempBook6){
 $('localStatus').parentNode.querySelector('strong').textContent='Phiên tạm · Chỉ trong tab'
 $('savedStatus').style.display='none'
}
// Heading folds are view-only. The stored content remains intact.
function foldSections6(){
 let level=Infinity
 for(const x of page47.children){
  const depth=/^H[1-4]$/.test(x.tagName)?Number(x.tagName[1]):5
  if(depth<=level)level=Infinity
  x.classList.toggle('folded6',!canEdit()&&level!==Infinity)
  if(depth<5&&x.classList.contains('closed6'))level=Math.min(depth,level)
 }
}
page47.addEventListener('click',e=>{
 const h=e.target.closest('h1,h2,h3,h4')
 if(canEdit()||!h||h.parentElement!==page47||e.target.closest('a')||!getSelection().isCollapsed)return
 h.classList.toggle('closed6');foldSections6()
})
new MutationObserver(foldSections6).observe(page47,{attributes:true,attributeFilter:['contenteditable']})
function resize6(node){
 const b=showDialog('Kích thước ảnh'),img=el('img')
 img.src=node.src;img.style.maxWidth='100%';b.append(img)
 const width=field47(b,'Chiều rộng (%)','','range')
 width.min=10;width.max=100;width.value=node.dataset.width||100
 const v=el('p');b.append(v);width.oninput=()=>{img.style.width=v.textContent=width.value+'%'};width.oninput()
 action47(b,'Áp dụng',()=>{if(canEdit()&&page47.contains(node)){node.dataset.width=width.value;node.dataset.size='full';node.style.width=width.value+'%';changed()}closeDialog()})
}
function decorate6(){
 if(!note())return
 const b=showDialog('Biểu tượng và màu ghi chú'),id=selected
 const icon=field47(b,'Biểu tượng',prefs.look6?.[id]?.icon||'')
 icon.maxLength=6
 grid6(b,'Màu đánh dấu',['#b55438','#396558','#8772ae','#4187b8','#d7a451',''].map((color,i)=>[['Đỏ gạch','Xanh rêu','Tím','Xanh lam','Vàng','Mặc định'][i],()=>{
  prefs.look6??={};prefs.look6[id]={icon:icon.value,color};savePref();renderList()
 }]))
}
function album6(){
 if(!note())return
 const b=showDialog('Album trong ghi chú'),g=el('div','grid6');b.append(g)
 const n=note()
 for(const id of n.photos)photoData(id).then(src=>{
 if(audio48(src)||isPDF(src)||!b.isConnected||blocked49(n))return
 const im=el('img');im.src=src;im.style='max-width:100%;cursor:zoom-in';g.append(im)
 im.onclick=()=>{const box=showDialog('Xem ảnh');$('dialog').classList.add('viewer');const large=el('img','large-photo');large.src=src;box.append(large);action(box,'Quay lại album',album6)}
 }).catch(photoError)
 if(!n.photos.length)b.append(el('p','','Chưa có ảnh.'))
}
