'use strict'
const last49=new Map(),historyKey49=':versions49:',bytes49=x=>new Blob([typeof x==='string'?x:JSON.stringify(x)]).size
const size49=v=>v<1024?v+' B':v<1048576?(v/1024).toFixed(1)+' KB':(v/1048576).toFixed(2)+' MB'
let queue49=Promise.resolve()
async function versions49(){return (await photoTxn('readonly',s=>s.get(historyKey49)))||[]}
function enqueue49(fn){
 const p=queue49.then(async()=>{
  if(window.tempBook6)return photoTxn('readwrite',s=>s.put(fn(s.get(historyKey49).result||[]),historyKey49))
  const db=await photoDB()
  return new Promise((ok,no)=>{
   const tx=db.transaction('images','readwrite'),s=tx.objectStore('images'),req=s.get(historyKey49)
   tx.oncomplete=()=>ok();tx.onabort=()=>no(tx.error)
   req.onsuccess=()=>s.put(fn(req.result||[]),historyKey49)
  })
 })
 queue49=p.catch(()=>warn('Chưa lưu được lịch sử phiên bản. Kiểm tra bộ nhớ.'))
 return p
}
function snapshot49(n){
 const {id,title,body,updatedAt,photos,rev}=n
 return {id,title,body,updatedAt,photos:[...photos],rev,saved:Date.now()}
}
function archive49(items,removed=[]){
 return enqueue49(rows=>{
  const count=new Map(),seen=new Set(),keep=[],expired=[]
  for(const v of [...items,...rows]){
   const k=count.get(v.id)||0
   if(removed.includes(v.id)||k>=30){expired.push(...v.photos);continue}
   const key=JSON.stringify([v.id,v.rev]);if(seen.has(key))continue;seen.add(key)
   keep.push(v);count.set(v.id,k+1)
  }
  if(expired.length)setTimeout(()=>discardPhotos(expired),0)
  return keep
 })
}
function track49(prior,next,replacing=false){
 if(!prior)return
 const old=new Map(prior.notes.map(n=>[n.id,n])),items=[]
 for(const n of next.notes){
  const p=old.get(n.id);old.delete(n.id)
  if(!p||p.rev===n.rev||!(p.title||p.body||p.photos?.length))continue
  const media=!equal(n.photos,p.photos)
  if(!media&&n.body===p.body&&n.title===p.title)continue
  if(!media&&!replacing&&Date.now()-(last49.get(n.id)||0)<60000)continue
  last49.set(n.id,Date.now());items.push(snapshot49(p))
 }
 if(items.length||old.size&&!replacing)archive49(items,replacing?[]:[...old.keys()])
}
function readable49(html){
 const div=el('div');div.innerHTML=cleanHTML(html)
 for(const x of div.querySelectorAll('p,div,br,h1,h2,h3,li,tr,summary,blockquote'))x.after('\n')
 for(const x of div.querySelectorAll('td,th'))x.after('\t')
 for(const x of div.querySelectorAll('img'))x.replaceWith('['+x.alt+']')
 return div.textContent.replace(/\n{3,}/g,'\n\n').trim()
}
async function history49(n){
 if(!n||blocked49(n))return
 const box=showDialog('Lịch sử phiên bản'),list=el('div','choice-list')
 box.append(el('p','',displayName(n)),el('small','','Tối đa 30 mốc trên trình duyệt này. Mốc mới được tạo khi bắt đầu sửa và sau mỗi phút có thay đổi.'))
 action47(box,'Lưu mốc hiện tại',async()=>{
  if(!canSwitch()||!box.isConnected)return
  await archive49([snapshot49(n)]);history49(n)
 })
 box.append(list)
 await queue49
 const rows=(await versions49()).filter(v=>v.id===n.id)
 if(!rows.length)list.append(el('p','','Chưa có phiên bản trước đó.'))
 for(const v of rows){
  const diff=readable49(n.body).length-readable49(v.body).length
  const b=action(list,new Date(v.saved).toLocaleString('vi-VN'),()=>compare49(n,v),'choice')
  b.append(el('small','detail49',displayName(v)+' · '+v.photos.length+' tệp · '+(diff>0?'+':'')+diff+' ký tự đến hiện tại'))
 }
}
function compare49(n,v){
 const box=showDialog('So sánh phiên bản'),grid=el('div','compare49')
 for(const [label,x] of [['Bản đã lưu',v],['Hiện tại',n]]){
  const pane=el('div'),preview=el('div','preview49')
  pane.append(el('small','',label+' · '+x.photos.length+' tệp'),el('h3','',displayName(x)),preview)
  preview.innerHTML=cleanHTML(x.body);hydrate(preview,x);preview.onclick=e=>e.preventDefault();grid.append(pane)
 }
 box.append(grid)
 async function restore(copy){
  if(!canSwitch()||n!==note()||blocked49(n))return
  for(const id of v.photos)await photoData(id)
  await archive49([snapshot49(n)])
  if(!canSwitch()||n!==note()||blocked49(n)||!$('dialog').open)return
  const before=structuredClone(state),record=copy?{...n,id:uid(),createdAt:now(),pinned:false}:n
  Object.assign(record,{title:copy?displayName(v).slice(0,230)+' (bản cũ)':v.title,body:cleanHTML(v.body),photos:v.photos.slice(),updatedAt:now()})
  if(copy)state.notes.unshift(record)
  if(!persist()){state=before;unsaved=false;closeDialog();renderAll();return}
  closeDialog();openNote(record.id);toast(copy?'Đã tạo bản sao':'Đã khôi phục ghi chú')
 }
 action47(box,'Tạo bản sao từ phiên bản này',()=>restore(true).catch(photoError))
 action(box,'Khôi phục tại chỗ',()=>confirmAction('Khôi phục ghi chú?','Bản hiện tại được lưu vào lịch sử trước khi thay thế.',()=>{showDialog('Đang khôi phục…');restore(false).catch(photoError)},'Khôi phục'))
 action(box,'Quay lại',()=>history49(n))
}
function folderBlocked49(id){return pin49.locked&&branch(id).some(f=>pin49.read()?.folders?.includes(f.id))}
function blocked49(n){
 if(!n||!pin49.locked)return false
 const c=pin49.read()
 return c.app||c.book||c.notes.includes(n.id)||folderBlocked49(n.folderId)
}
function visible49(){return state.notes.filter(n=>!blocked49(n))}
function pinLabel49(k,id){return pin49.read()?.[k].includes(id)?'Bỏ khóa PIN':'Khóa bằng PIN'}
function pinNav49(nav){
 if(!pin49.read())return
 const row=navRow('lock',pin49.locked?'Mở khóa PIN':'Khóa ngay','▣',state.notes.filter(blocked49).length)
 row.querySelector('button').onclick=()=>pin49.locked?pin49.ask():pin49.lock()
 nav.prepend(row)
}
async function toggle49(k,id){
 if(!pin49.read())return setup49(k,id)
 if(!await pin49.ask())return
 const cfg=pin49.read(),add=!cfg[k].includes(id)
 cfg[k]=add?[...cfg[k],id]:cfg[k].filter(x=>x!==id)
 pin49.write(cfg);closeDialog();if(add)pin49.lock();toast(add?'Đã khóa':'Đã bỏ khóa')
}
function setup49(k,id){
 const cfg=pin49.read(),box=showDialog(cfg?'Đổi PIN':'Tạo PIN trên thiết bị')
 box.append(el('p','','PIN khóa giao diện trên trình duyệt này. Dữ liệu lưu trên máy và tệp xuất không được mã hóa bằng PIN. Không có dịch vụ khôi phục PIN.'))
 const a=field47(box,'PIN mới · 6–12 chữ số','','password'),b=field47(box,'Nhập lại PIN','','password'),err=el('p','dialog-error')
 for(const x of [a,b]){x.inputMode='numeric';x.maxLength=12;x.autocomplete='new-password'}
 box.append(err)
 const btn=action47(box,'Lưu PIN',async()=>{
  if(!/^\d{6,12}$/.test(a.value)||a.value!==b.value){err.textContent='Nhập 6–12 chữ số giống nhau ở cả hai ô.';return}
  btn.disabled=true
  try{
   const salt=uid(),verifier=await pin49.hash(a.value,salt)
   if(!box.isConnected||!$('dialog').open)return
   const obj={notes:[],folders:[],book:!k,app:false,minutes:5,...cfg,salt,verifier}
   if(k)obj[k]=[id]
   closeDialog();pin49.write(obj);pin49.lock()
  }catch{btn.disabled=false;err.textContent='Không lưu được PIN trên trình duyệt này.'}
 })
}
async function security49(){
 if(!pin49.read())return setup49()
 if(!await pin49.ask())return
 const c=pin49.read(),box=showDialog('Khóa trên thiết bị')
 box.append(el('p','',c.notes.length+' ghi chú · '+c.folders.length+' thư mục đã đặt khóa riêng.'))
 for(const [k,t] of [['app','Khóa toàn bộ UniEase'],['book','Khóa toàn bộ Sổ Tay'],['onHide','Khóa khi chuyển ứng dụng']]){
  const l=el('label','check47',t),x=el('input');x.type='checkbox';x.checked=!!c[k];x.onchange=()=>{c[k]=x.checked;pin49.write(c)};l.prepend(x);box.append(l)
 }
 select49(box,'Tự khóa sau khi không thao tác',[1,2,5,10,15,30].map(m=>[m,m+' phút']),c.minutes,x=>{c.minutes=+x;pin49.write(c)})
 action47(box,'Khóa ngay',()=>{closeDialog();pin49.lock()})
 action(box,'Đổi PIN',()=>setup49())
 action(box,'Tắt tất cả khóa PIN',()=>confirmAction('Tắt PIN trên thiết bị?','Gỡ khóa giao diện UniEase, các thư mục và ghi chú trên trình duyệt này.',()=>pin49.write(null),'Tắt PIN',true),'danger')
}
function select49(box,label,options,v,fn){
 const l=el('label','editField',label),s=el('select','dialog-input')
 for(const [k,t] of options)s.add(new Option(t,k,false,String(k)===String(v)))
 s.onchange=()=>fn(s.value);l.append(s);box.append(l);return s
}
async function storage49(){
 if(!await pin49.ask())return
 const box=showDialog('Quản lý dung lượng'),info=el('p','','Đang kiểm tra tệp…');box.append(info)
 await queue49
 const token=lastWritten,history=await versions49(),rows={},refs=new Map(),groups=new Map(),unused=[],missing=[]
 function add(key,size){rows[key]=(rows[key]||0)+size}
 function reference(n,group){
  add(group,bytes49(n))
  for(const id of n.photos){if(!refs.has(id))refs.set(id,[]);refs.get(id).push({group,n})}
 }
 for(const n of state.notes)reference(n,n.deletedAt?'Thùng rác':'Nội dung và định dạng')
 for(const v of history)reference(v,'Lịch sử')
 const keys=await photoTxn('readonly',s=>s.getAllKeys())
 for(const id of refs.keys())if(!keys.includes(id))missing.push(id)
 for(const id of keys){
  if(!box.isConnected||!$('dialog').open)return
  if(id===historyKey49)continue
  const data=await photoTxn('readonly',s=>s.get(id))
  if(id===undoID){add('Bản trước khôi phục',bytes49(data));continue}
  if(typeof data!=='string'||!data.startsWith('data:'))continue
  const owners=refs.get(id)||[],active=owners.some(x=>x.group==='Nội dung và định dạng')
  add(active?(audio48(data)?'Ghi âm':isPDF(data)?'Tài liệu PDF':'Hình ảnh'):owners.some(x=>x.group==='Thùng rác')?'Thùng rác':owners.length?'Lịch sử':'Tệp không sử dụng',data.length)
  if(!owners.length)unused.push(id)
  if(data.startsWith('data:image/')){
   const hash=await digest(data);if(!groups.has(hash))groups.set(hash,new Set())
   for(const x of owners)if(x.group==='Nội dung và định dạng')groups.get(hash).add(x.n)
  }
 }
 const total=Object.values(rows).reduce((a,b)=>a+b,0)
 info.textContent='Ước tính trên máy · '+size49(total)
 for(const [key,v] of Object.entries(rows)){
  const bar=el('div','bar49'),fill=el('i');fill.style.width=(100*v/(total||1))+'%';bar.append(fill)
  box.append(el('div','stat49',key+' · '+size49(v)),bar)
 }
 if(missing.length)box.append(el('p','dialog-error','Thiếu '+missing.length+' tệp. Kiểm tra bản sao lưu trước khi dọn.'))
 const dup=[...groups.values()].filter(x=>x.size>1)
 action(box,'Ảnh trùng giữa các ghi chú · '+dup.length,()=>{
  const d=showDialog('Ảnh dùng chung')
  d.append(el('p','',dup.length?'Ảnh giống nhau có thể dùng chung dữ liệu. Xóa ở một nơi chưa chắc giải phóng dung lượng.':'Không có ảnh trùng giữa các ghi chú hiện tại.'))
  for(const g of dup)d.append(el('p','',[...g].map(displayName).join(' · ')))
 })
 if(unused.length&&!missing.length)action(box,'Dọn '+unused.length+' tệp không sử dụng',()=>confirmAction('Xóa tệp không sử dụng?','Chỉ xóa tệp không còn trong ghi chú, thùng rác hoặc lịch sử. Không thể hoàn tác.',async()=>{
  try{
   ensureFresh(token);if($('addPhoto').disabled||!canSwitch())throw Error('Đang lưu tệp.')
   await queue49
   const safe=new Set((await versions49()).flatMap(x=>x.photos))
   ensureFresh(token);await photoTxn('readwrite',s=>{for(const id of unused)if(!safe.has(id))s.delete(id)})
   storage49()
  }catch(e){photoError(e)}
 },'Xóa tệp',true))
 const drive=JSON.parse(localStorage.getItem('uniease.usage49')||'null')
 box.append(el('h3','','Google Drive'),el('p','',drive?size49(drive.used)+' / '+size49(drive.max)+' · Kho UniEase kiểm tra lần cuối '+new Date(drive.time).toLocaleString('vi-VN'):'Mở Drive và kiểm tra dung lượng tài khoản UniEase.'))
 if(parent!==window){
  action(box,'Mở Drive',()=>{closeDialog();parent.notesDrive()})
  action(box,'Sao lưu và khôi phục ZIP',()=>{closeDialog();parent.noteZip()})
 }
}
const schemes49={
 auto:['Theo UniEase'],softUI:['Soft UI','#155e54','#edf1ee','#e6ebe8','#202e2c'],vintage:['Vintage','#923d2c','#fcf5e6','#ede1c9','#392c22'],night55:['Đen OLED','#e9eaed','#000000','#101012','#ffffff',1],ice56:['Xanh băng','#88ccff','#0b1523','#15263a','#f0f7ff',1],device:['Theo thiết bị'],forest:['Forest Green','#087568','#fafffd','#ebf5f1','#163a34'],white:['Minimal White','#364354','#ffffff','#f5f6f8','#1e2837'],paper:['Warm Paper','#975921','#fff8e6','#f5edd7','#493523'],blue:['Ocean Blue','#095fb9','#f8fcff','#eaf4ff','#153556'],midnight:['Midnight','#9ebeff','#121827','#090f1b','#edf3ff',1],lavender:['Lavender','#7444af','#fcfaff','#f2edff','#38284f'],coffee:['Coffee','#844e32','#fffaf6','#f2e6dd','#462e25'],cyber:['Cyberdeck','#52eddf','#101d2b','#08131f','#e2fff8',1],custom:['Tự chọn','#315de5','#fff','#f5f7fc','#172743']
}
let appSoft=false,appDark49=false,appVintage52=true,appNight55=false
function theme49(dark=appDark49,vintage=appVintage52,night=appNight55,soft=appSoft){
 appSoft=soft
 appNight55=night
 appVintage52=vintage
 appDark49=dark
 const root=document.documentElement,choice=prefs.scheme||'auto',mode=choice==='auto'?(soft?'softUI':vintage?'vintage':dark?(night?'night55':'ice56'):'auto'):choice,s=schemes49[mode]||schemes49.auto
 root.classList.toggle('dark',mode==='auto'?dark:mode==='device'?matchMedia('(prefers-color-scheme:dark)').matches:!!s[5])
 for(const v of ['page','list','text','accent','accent-dark','accent-soft','line','muted','hover','selected'])root.style.removeProperty('--'+v)
 if(s[1]){
  const accent=mode==='custom'?prefs.ink49||s[1]:s[1]
  for(const [k,v] of Object.entries({page:s[2],list:s[3],text:s[4],accent,'accent-dark':accent,'accent-soft':'color-mix(in srgb,var(--accent) 14%,var(--page))',line:'color-mix(in srgb,var(--text) 17%,var(--page))',muted:'color-mix(in srgb,var(--text) 72%,var(--page))',hover:'var(--accent-soft)',selected:'var(--accent-soft)'}))root.style.setProperty('--'+k,v)
 }
 root.dataset.scheme=mode
 root.dataset.layout49=prefs.layout49||'list';root.classList.toggle('tight49',!!prefs.tight49)
 root.style.setProperty('--leading49',prefs.leading49||1.7)
}
function appearance49(){
 const box=showDialog('Giao diện Sổ Tay'),grid=el('div','editGrid')
 box.append(grid)
 function apply(){savePref();theme49()}
 for(const [id,s] of Object.entries(schemes49)){
  const b=cmd(s[0],()=>{prefs.scheme=id;apply();appearance49()})
  b.style.background=s[2]||'var(--list)';b.style.color=s[4]||'var(--text)';b.className='sw49';b.dataset.swatch=id
  b.style.borderLeft='6px solid '+(s[1]||'var(--accent)')
  if(id===(prefs.scheme||'auto'))b.textContent='✓ '+s[0]
  grid.append(b)
 }
 if(prefs.scheme==='custom'){const x=field47(box,'Màu nhấn',prefs.ink49||'#315de5','color');x.oninput=()=>{prefs.ink49=x.value;apply()}}
 select49(box,'Danh sách ghi chú',[['list','Danh sách'],['grid','Lưới']],prefs.layout49,x=>{prefs.layout49=x;apply()})
 select49(box,'Mật độ',[['normal','Tiêu chuẩn'],['tight','Nhỏ gọn']],prefs.tight49?'tight':'normal',x=>{prefs.tight49=x==='tight';apply()})
 spacing49(box)
 action47(box,'Xong',closeDialog)
}
function spacing49(box){select49(box,'Khoảng cách dòng',[1.3,1.5,1.7,2,2.3].map(v=>[v,String(v).replace('.',',')]),prefs.leading49||1.7,x=>{prefs.leading49=x;savePref();theme49()})}
let releaseVoice73
function speech49(){
 if(releaseVoice73)releaseVoice73()
 else window.speechSynthesis?.cancel()
}
function chunks73(text){
 const parts=[]
 for(let line of text.split(/\r?\n/)){
  line=line.replace(/\s+/g,' ').trim()
  while(line.length>76){
   const head=line.slice(0,76)
   let i=Math.max(...['. ','! ','? ','; ', ', '].map(x=>head.lastIndexOf(x)))
   if(i<26)i=head.lastIndexOf(' ')
   const size=i<1?76:i+1
   parts.push(line.slice(0,size).trim())
   line=line.slice(size).trimStart()
  }
  if(line)parts.push(line)
 }
 return parts
}
function listen73(selectedText=''){
 const n=note()
 if(!n||blocked49(n))return
 const box=showDialog(selectedText?'Nghe đoạn đã chọn':'Nghe ghi chú')
 const text=el('textarea','dialog-input')
 text.rows=5;text.readOnly=true;text.setAttribute('aria-label','Nội dung đọc')
 text.value=selectedText||[n.title,readable49(n.body).replace(/\[Ảnh\]/gi,'')].filter(Boolean).join('\n')
 text.placeholder='Ghi chú chưa có văn bản. Bạn có thể chọn ảnh để đọc.'
 box.append(text)
 voice73(box,text)
 action(box,'Đọc chữ từ ảnh',pickOCR)
}
// Keep punctuation and numbers with the surrounding language.
function speechParts76(text,mode){
 const parts=[]
 const shared=new Set('an to do may me in can no on go he my ba day ten ho hai'.split(' '))
 const vi=new Set('anh em ba con cho trong khi theo sau xem ghi nay mai nam sang hay sao mang tim gan da ho tai tay ban toi la mot va co the nay xin cam on chao khong duoc dau tien ngay ten thuoc dung benh nhan doc hoc tieng viet noi dung cua tren nay nen chi ra vao di lam hai bon nam sau bay tam chin muoi luc tu thi se can thoi gian phut'.split(' '))
 const en=new Set('hello hi welcome i you my your this that here there are is am be it was we they he she and or if please read check use for at of in on to from by with as an a how what why which can should must may will do not take good day new case care test note book sun red blue dose pain drug side time rate heart lung blood low high risk out up down no yes thank thanks have has me us see see need help go now let make one two three four five six seven eight nine ten than then more all each result acute kidney liver oral food per before after today next step first line type any keep open turn off unit'.split(' '))
 function guess(t){
  if(mode!=='auto')return mode
  const w=t.toLowerCase()
  if(/[^a-z]/i.test(w))return 'vi'
  if(shared.has(w))return ''
  if(en.has(w))return 'en'
  if(vi.has(w))return 'vi'
  if(w.length>7||/[fjwz]|[bdghklrsvy]$|[a-z]{3}tion|^(bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sh|sl|sm|sn|sp|st|sw|tr[aeiou].*[aeiou]|wh)/.test(w)&&!/(ng|nh|ch)$/.test(w))return 'en'
  if(!/^(?:ngh?|nh|kh|ph|ch|th|tr|gi|qu|gh|[bcdghklmnpqrstvx])?[aeiouy]{1,3}(?:ch|ng|nh|[cmnpt])?$/.test(w))return 'en'
  return ''
 }
 for(const line of text.normalize('NFC').split(/\r?\n/)){
  const words=Array.from(line.matchAll(/\p{L}+(?:['’\-]\p{L}+)*/gu),m=>({at:m.index,lang:guess(m[0])}))
  // Inherit ambiguous short words from the surrounding phrase.
  for(let i=0;i<words.length;i++){
   const w=words[i]
   if(w.lang)continue
   const left=words[i-1],right=words[i+1]
   const before=left&&!/[.!?;:]/.test(line.slice(left.at,w.at))?left.lang:''
   const after=right&&!/[.!?;:]/.test(line.slice(w.at,right.at))?right.lang:''
   w.lang=before||after||''
  }
  let last='',start=0
  function add(end){
   for(const chunk of chunks73(line.slice(start,end)))parts.push({text:chunk,lang:last||(mode==='en'?'en':'vi')})
   start=end
  }
  for(const w of words){
   if(!w.lang)continue
   if(last&&last!==w.lang)add(w.at)
   last=w.lang
  }
  add(line.length)
 }
 return parts
}
function voice73(box,text,fromImage=false){
 speech49()
 const synth=window.speechSynthesis,n=note()
 const panel=el('div','voice73'),row=el('div'),controls=el('div'),info=el('small'),settings=el('div')
 function select(name){
  const s=el('select');s.setAttribute('aria-label',name);s.title=name;return s
 }
 const mode=select('Ngôn ngữ đọc'),rate=select('Tốc độ đọc')
 const aiVoice=select('Giọng AI')
 for(const [name,region] of [['Mai Anh','Nữ · Bắc'],['Hải Đăng','Nam · Bắc'],['Thùy Dung','Nữ · Nam'],['Minh Đức','Nam · Bắc']])aiVoice.add(new Option(name+' · '+region,name))
 if([...aiVoice.options].some(x=>x.value===prefs.aiVoice77))aiVoice.value=prefs.aiVoice77
 aiVoice.onchange=()=>{prefs.aiVoice77=aiVoice.value;savePref()}
 let ai=null,installed=false
 const menus={vi:select('Giọng tiếng Việt'),en:select('Giọng tiếng Anh')}
 for(const [name,value] of [['Việt + Anh · Tự động','auto'],['Tiếng Việt','vi'],['English','en']])mode.add(new Option(name,value))
 mode.value=['vi','en'].includes(prefs.mode76)?prefs.mode76:'auto'
 for(let i=5;i<=20;i++)rate.add(new Option((i/10).toFixed(1).replace('.',',')+'×',String(i/10)))
 rate.value=String(prefs.rate73||1)
 if(rate.selectedIndex<0)rate.value='1'
 const play=cmd('Đọc thành tiếng',start),pause=cmd('Tạm dừng',toggle),stop=cmd('Dừng',()=>cancel('Đã dừng.'))
 play.className='primary';pause.className=stop.className='secondary'
 controls.append(play,pause,stop);row.append(mode,rate)
 settings.append(menus.vi,menus.en,aiVoice)
 panel.append(row,settings,controls,info);box.append(panel)
 const pack=pack77(panel,(ready,choose)=>{
  if(done)return
  installed=ready
  if(ready&&!mode.querySelector('[value=ai]')){
   mode.add(new Option('AI · Việt + Anh','ai'),0)
  }
  if(ready&&(choose||prefs.mode76==='ai'))mode.value='ai'
  if(!ready){
   if(mode.value==='ai')mode.value='vi'
   mode.querySelector('[value=ai]')?.remove()
  }
  scan()
 })
 info.setAttribute('role','status')
 let voices={vi:[],en:[]},parts=[],index=0,current=null,done=false,paused=false,awaitVoice=false,offset=0,refresh=false
 const valid=()=>!done&&box.isConnected&&$('dialog').open&&n===note()&&!blocked49(n)
 const key=l=>l==='vi'?'voice73':'voiceEn76'
 const available=()=>mode.value==='ai'?installed:mode.value==='auto'?voices.vi.length||voices.en.length:voices[mode.value].length
 function scan(){
  if(!valid())return
  if(current||ai){refresh=true;return}
  refresh=false
  const local=(synth?.getVoices()||[]).filter(v=>v.localService)
  for(const l of ['vi','en']){
   voices[l]=local.filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===l)
   const menu=menus[l],prefix=l==='vi'?'Việt':'Anh'
   menu.replaceChildren(...voices[l].map((v,i)=>new Option(prefix+' · '+v.name,String(i))))
   if(!voices[l].length)menu.add(new Option('Thiếu giọng '+prefix,''))
   const i=voices[l].findIndex(v=>v.voiceURI===prefs[key(l)])
   if(i>=0)menu.selectedIndex=i
   menu.hidden=mode.value!=='auto'&&mode.value!==l
  }
  aiVoice.hidden=mode.value!=='ai'
  const missing=!voices.vi.length?'Việt':'Anh'
  info.textContent=mode.value==='ai'?'Một giọng cho cả tiếng Việt và Anh. Đoạn đầu có thể cần vài giây để chuẩn bị.':!synth||!window.SpeechSynthesisUtterance?'Trình duyệt chưa hỗ trợ đọc thành tiếng.':
   !available()?'Hãy cài giọng đọc cho ngôn ngữ đã chọn trên thiết bị rồi thử lại.':
   mode.value==='auto'&&(!voices.vi.length||!voices.en.length)?'Thiếu giọng '+missing+'. Toàn bài sẽ dùng giọng '+(voices.vi.length?'Việt.':'Anh.'):
   'Dùng giọng trên thiết bị. Có thể đổi tốc độ khi đang nghe.'
  idle()
  if(awaitVoice&&available()&&prefs.autoImage73)start()
 }
 function idle(){
  play.hidden=false;pause.hidden=stop.hidden=true
  play.disabled=!text.value.trim()||(mode.value!=='ai'&&(!synth||!window.SpeechSynthesisUtterance))
  pack.lock(false);aiVoice.disabled=false
  mode.disabled=false
  for(const l of ['vi','en'])menus[l].disabled=!voices[l].length
 }
 function cancel(msg){
  awaitVoice=false
  if(ai){ai.dispose();ai=null}
  const running=!!current
  current=null;parts=[];paused=false;offset=0
  if(running){synth.cancel();if(synth.paused)synth.resume()}
  idle();if(refresh&&!done)scan()
  if(msg)info.textContent=msg
 }
 function progress(){
  const pending=current.rate!==Number(rate.value)
  info.textContent=(paused?'Tạm dừng':'Đang đọc')+' · '+(/^vi/i.test(current.lang)?'Việt':'Anh')+' · '+(index+1)+' / '+parts.length+' · '+rate.selectedOptions[0].text+(pending?' · áp dụng ở từ hoặc cụm tiếp theo':'')
  pause.textContent=paused?'Tiếp tục':'Tạm dừng'
  pause.setAttribute('aria-label',pause.textContent)
 }
 function next(){
  if(!valid())return dispose()
  if(index>=parts.length){current=null;return cancel('Đã đọc xong.')}
  const part=parts[index],l=voices[part.lang].length?part.lang:(voices.vi.length?'vi':'en')
  const u=current=new SpeechSynthesisUtterance(part.text.slice(offset))
  u.voice=voices[l][menus[l].selectedIndex];u.lang=u.voice.lang.replace('_','-');u.rate=Number(rate.value)
  u.onboundary=e=>{
   if(current!==u||paused||u.rate===Number(rate.value)||e.name==='sentence')return
   const i=e.charIndex
   if(!Number.isInteger(i)||i<=0||i>=u.text.length||!/\s/.test(u.text[i-1]))return
   offset+=i;current=null;synth.cancel();next()
  }
  u.onend=()=>{if(current===u){index++;offset=0;next()}}
  u.onerror=()=>{if(current===u)cancel('Không phát được giọng đọc. Hãy bấm Đọc thành tiếng để thử lại.')}
  progress()
  try{synth.speak(u)}catch{u.onerror()}
 }
 function start(){
  if(!valid()||current||ai||!text.value.trim())return
  awaitVoice=false
  if(!available())scan()
  if(!available()||play.disabled)return
  pack.lock(true)
  if(mode.value==='ai'){
   play.hidden=true;pause.hidden=stop.hidden=false;mode.disabled=aiVoice.disabled=true
   try{
    ai=playAI77(text.value,aiVoice.value,rate,(msg,hold)=>{
     info.textContent=msg
     pause.textContent=hold?'Tiếp tục':'Tạm dừng'
     pause.setAttribute('aria-label',pause.textContent)
    },cancel)
   }catch(e){cancel(e.message)}
   return
  }
  parts=speechParts76(text.value,mode.value);index=0;offset=0;paused=false
  play.hidden=true;pause.hidden=stop.hidden=false;mode.disabled=menus.vi.disabled=menus.en.disabled=true
  if(synth.paused)synth.resume()
  next()
 }
 function toggle(){
  if(ai)return ai.toggle()
  if(!current)return
  paused=!paused
  if(paused)synth.pause();else synth.resume()
  if(current)progress()
 }
 function dispose(){
  if(done)return
  done=true;cancel();pack.dispose();observer.disconnect()
  synth?.removeEventListener('voiceschanged',scan)
  $('dialog').removeEventListener('close',closed)
  window.removeEventListener('pagehide',dispose)
  if(releaseVoice73===dispose)releaseVoice73=null
 }
 function closed(){if(!$('dialog').open)dispose()}
 const observer=new MutationObserver(()=>{if(!valid())dispose()})
 observer.observe($('dialogContent'),{childList:true})
 observer.observe($('dialog'),{attributes:true,attributeFilter:['open']})
 releaseVoice73=dispose
 $('dialog').addEventListener('close',closed)
 window.addEventListener('pagehide',dispose)
 synth?.addEventListener('voiceschanged',scan)
 mode.onchange=()=>{prefs.mode76=mode.value;savePref();scan()}
 for(const l of ['vi','en'])menus[l].onchange=()=>{prefs[key(l)]=voices[l][menus[l].selectedIndex]?.voiceURI;savePref()}
 rate.onchange=()=>{prefs.rate73=Number(rate.value);savePref();if(ai)ai.speed();if(current)progress()}
 text.addEventListener('input',()=>cancel('Bấm Đọc thành tiếng để nghe nội dung đã sửa.'))
 if(fromImage){
  const label=el('label'),auto=el('input')
  auto.type='checkbox';auto.checked=!!prefs.autoImage73
  auto.onchange=()=>{awaitVoice=false;prefs.autoImage73=auto.checked;savePref()}
  label.append(auto,' Tự đọc sau khi nhận dạng ảnh');panel.prepend(label)
 }
 scan()
 return ()=>{if(valid()){awaitVoice=fromImage&&!!prefs.autoImage73;scan()}}
}
function reader49(){
 const n=note(),box=showDialog('Đọc tài liệu'),progress=canvas.scrollTop/Math.max(1,canvas.scrollHeight-canvas.clientHeight)
 box.append(el('p','',canvas.scrollHeight<=canvas.clientHeight?'Đã hiển thị toàn bộ nội dung':'Đã đọc '+Math.round(progress*100)+'%'))
 spacing49(box)
 action(box,'Đánh dấu vị trí này',()=>{prefs.bookmarks49??={};prefs.bookmarks49[n.id]=canvas.scrollTop;savePref();closeDialog();toast('Đã đánh dấu')})
 if(prefs.bookmarks49?.[n.id]!=null)action(box,'Đến vị trí đã đánh dấu',()=>{closeDialog();canvas.scrollTop=prefs.bookmarks49[n.id]})
 action(box,'Mục lục',outline)
 action(box,'Đọc thành tiếng',()=>listen73())
}
function markdown49(n){
 const root=el('div');root.innerHTML=cleanHTML(n.body)
 function walk(x){
  if(x.nodeType===3)return x.data
  const inner=[...x.childNodes].map(walk).join('')
  switch(x.tagName){
   case 'H1':case 'H2':case 'H3':return '\n'+'#'.repeat(+x.tagName[1])+' '+inner+'\n'
   case 'B':case 'STRONG':return '**'+inner+'**'
   case 'EM':case 'I':return '*'+inner+'*'
   case 'A':return x.dataset.ref?inner:'['+inner+']('+x.href+')'
   case 'BR':return '\n'
   case 'IMG':return '['+x.alt+']'
   case 'LI':return '- '+(x.parentElement.classList.contains('checklist')?x.dataset.done==='true'?'[x] ':'[ ] ':'')+inner+'\n'
   case 'TD':case 'TH':return inner+' | '
   case 'TR':return '| '+inner+'\n'+(x.rowIndex===0?'| '+'--- | '.repeat(x.cells.length)+'\n':'')
   case 'CODE':return '`'+inner+'`'
   case 'BLOCKQUOTE':return '> '+inner+'\n'
   case 'SUMMARY':case 'P':case 'DIV':return inner+'\n'
   default:return inner
  }
 }
 return (n.title?'# '+n.title+'\n\n':'')+walk(root).trim()
}
async function word49(rows){return word7(rows)}
async function print49(rows){
 const win=window.open('','_blank')
 if(!win)throw Error('Hãy cho phép cửa sổ bật lên để in hoặc lưu PDF.')
 win.opener=null;const d=win.document;d.title='UniEase · Ghi chú'
 d.head.append(el('style','','body{font:16px/1.6 system-ui;max-width:800px;margin:auto;padding:24px;overflow-wrap:anywhere}article+article{break-before:page}img{max-width:100%;max-height:80vh;display:block;margin:12px auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid #888;padding:6px}'))
 for(const n of rows){
  const article=el('article'),content=el('div');content.innerHTML=cleanHTML(n.body)
  if(n.title)article.append(el('h1','',n.title))
  article.append(content);d.body.append(article)
  for(const tag of content.querySelectorAll('details'))tag.open=true
  const used=fileSet(content)
  for(const id of n.photos){
   const src=await photoData(id);if(!src.startsWith('data:image/'))continue
   if(!used.has(id)){const img=el('img');img.dataset.file=id;article.append(img)}
   for(const img of article.querySelectorAll('img'))if(img.dataset.file===id){img.src=src;await img.decode()}
  }
 }
 win.focus();win.print()
}
async function png49(rows){
 const c=el('canvas'),g=c.getContext('2d'),lines=[]
 c.width=1200;g.font='32px system-ui'
 for(const n of rows){
  for(const para of [n.title,...readable49(n.body).split('\n')]){
   let line=''
   for(const word of para.split(/(\s+)/)){
    if(g.measureText(line+word).width>1080&&line){lines.push(line);line=''}
    for(const ch of word){if(g.measureText(line+ch).width>1080){lines.push(line);line=''}line+=ch}
   }
   lines.push(line)
  }
  lines.push('')
 }
 const w=lines.length>75?parent.archive49.writer('UniEase.png'):null
 for(let i=0;i<lines.length;i+=75){
  const part=lines.slice(i,i+75);c.height=170+part.length*51
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#315de5';g.font='bold 25px system-ui';g.fillText('UniEase   /   Ghi chú     '+(i/75+1),60,63)
  g.fillStyle='#142844';g.font='32px system-ui';part.forEach((line,j)=>g.fillText(line,60,133+j*51,1080))
  const blob=await new Promise(resolve=>c.toBlob(resolve));if(!w)return blob
  await w.add('Trang-'+(1+i/75)+'.png',new Uint8Array(await blob.arrayBuffer()))
 }
 return w.finish()
}
function export49(n=null,folderId=null){
 const box=showDialog('Xuất và chia sẻ'),scope=select49(box,'Phạm vi',[
  ...(n?[['one','Ghi chú này']]:[]),['picked','Chọn nhiều ghi chú'],['view','Kết quả đang hiển thị'],['all','Tất cả ghi chú đang dùng'],['full','Toàn bộ kho và thùng rác'],...orderedFolders(state.folders).map(f=>['f:'+f.id,folderPath(f.id)])],folderId?'f:'+folderId:n?'one':'all',()=>refresh())
 const picks=el('div','picks49'),chosen=new Set()
 for(const r of visible49().filter(x=>!x.deletedAt)){const l=el('label','check47',displayName(r)),x=el('input');x.type='checkbox';x.onchange=()=>{x.checked?chosen.add(r.id):chosen.delete(r.id);refresh()};l.prepend(x);picks.append(l)}
 box.append(picks)
 const fmt=select49(box,'Định dạng',[['zip','ZIP · đầy đủ tệp'],['json','JSON · đầy đủ tệp'],['pdf','PDF · in kèm ảnh'],['docx','Word · kèm ảnh và bảng'],['png','PNG · văn bản'],['html','HTML · văn bản và ảnh'],['md','Markdown'],['txt','TXT']], 'zip',()=>refresh())
 const info=el('p'),out=el('div','file58'),status=el('p')
 status.setAttribute('role','status')
 let generation=0,url=''
 function release(){
  generation++
  if(url){const old=url;url='';setTimeout(()=>URL.revokeObjectURL(old),60000)}
  out.replaceChildren();status.textContent=''
 }
 $('dialog').addEventListener('close',release,{once:true})
 box.append(info)
 function rows(){return scope.value==='one'?[n]:scope.value==='view'?filtered():visible49().filter(x=>scope.value==='full'||!x.deletedAt&&(scope.value==='all'||(scope.value==='picked'?chosen.has(x.id):under(x.folderId,scope.value.slice(2)))))}
 function refresh(){picks.hidden=scope.value!=='picked';info.textContent=rows().length+' ghi chú'+(pin49.locked?' · Không gồm mục đã khóa.':'')+(['json','zip'].includes(fmt.value)?' · Tệp xuất không mã hóa.':'');release()
  btn.disabled=false;btn.hidden=false
  const label=fmt.value==='pdf'?'In hoặc lưu PDF':'Tạo tệp '+fmt.value.toUpperCase()
  btn.title=btn.textContent=label;btn.setAttribute('aria-label',label)
 }
 const btn=action47(box,'Tạo tệp ZIP',async()=>{
  if(!canSwitch()){status.textContent='Hãy chờ ghi chú và tệp đính kèm lưu xong.';return}
  const records=rows(),type=fmt.value,all=scope.value==='full'&&!pin49.locked
  if(!records.length||records.some(blocked49)){info.textContent='Chọn ít nhất một ghi chú có thể mở.';return}
  release()
  const run=generation,active=()=>run===generation&&box.isConnected&&$('dialog').open
  const report=t=>{if(active())status.textContent=t}
  btn.disabled=true;report('Đang chuẩn bị '+records.length+' ghi chú…')
  try{
   if(type==='pdf'){await print49(records);report('Chọn lưu dưới dạng PDF trong cửa sổ in.');return}
   let blob
   if(['zip','json'].includes(type)){
    const data=structuredClone(state),ids=new Set(records.map(r=>r.id))
    data.notes=data.notes.filter(r=>ids.has(r.id))
    if(!all){
     const folders=new Set(records.flatMap(r=>branch(r.folderId).map(x=>x.id)))
     data.folders=data.folders.filter(x=>folders.has(x.id));data.graves=[]
    }
    const pack=bundle(await snapshot(data))
    blob=type==='zip'?await parent.archive49.pack(pack,report):new Blob([JSON.stringify(pack)],{type:'application/json'})
   }else if(type==='html')blob=await html6(records)
   else if(type==='docx')blob=await word49(records)
   else if(type==='png')blob=await png49(records)
   else blob=new Blob([records.map(r=>type==='md'?markdown49(r):[r.title,readable49(r.body)].filter(Boolean).join('\n')).join('\n\n---\n\n')],{type:'text/plain;charset=utf-8'})
   if(!active()||records.some(blocked49))return
   const ext=blob.type==='application/zip'?'zip':type
   const base=(records.length===1?displayName(records[0]):'UniEase-'+records.length).replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').trim().slice(0,64)||'UniEase'
   const name=base+'.'+ext,file=new File([blob],name,{type:blob.type})
   const a=el('a','primary','Tải về máy')
   url=URL.createObjectURL(file)
   a.href=url;a.download=name
   const ready=()=>active()&&!records.some(blocked49)
   a.onclick=e=>{
    if(!ready()){e.preventDefault();release();return}
    if(window.frameElement?.id==='bookFrame'){
     e.preventDefault()
     try{parent.downloadNote58(file)}
     catch{status.textContent='Không thể tải tệp. Thử chọn nơi lưu hoặc mở UniEase trực tiếp trong trình duyệt.';return}
    }
    status.textContent='Đã yêu cầu tải xuống. Kiểm tra mục Tệp đã tải xuống của trình duyệt hoặc thư mục Downloads trên máy.'
   }
   out.append(el('strong','',name+' · '+size49(file.size)),a)
   if(typeof window.showSaveFilePicker==='function'&&parent===top){
    action(out,'Chọn nơi lưu',async()=>{
     if(!ready())return
     try{
      const handle=await window.showSaveFilePicker({suggestedName:name})
      if(!ready())return
      const stream=await handle.createWritable()
      try{await stream.write(file);await stream.close()}catch(e){await stream.abort().catch(()=>{});throw e}
      report('Đã lưu '+handle.name+' · '+size49(file.size))
     }catch(e){report(e.name==='AbortError'?'Đã hủy chọn nơi lưu. Tệp vẫn sẵn sàng.':'Không lưu được ở vị trí này. Hãy thử Tải về máy.')}
    })
   }
   let share=false
   try{share=!!navigator.share&&!!navigator.canShare?.({files:[file]})}catch{}
   if(share)action(out,'Chia sẻ / Lưu vào Tệp',async()=>{
    if(!ready())return
    try{await navigator.share({files:[file]});report('Đã chuyển tệp tới trình chia sẻ của thiết bị.')}
    catch(e){report(e.name==='AbortError'?'Đã hủy chia sẻ. Tệp vẫn sẵn sàng.':'Không chia sẻ được tệp. Hãy thử Tải về máy.')}
   })
   const help=el('details')
   help.append(el('summary','','Không thấy tệp tải xuống?'),el('p','', 'Kiểm tra mục tải xuống và quyền tải tệp của trình duyệt.'+(share?' Trên iPhone, chọn Chia sẻ → Lưu vào Tệp.':'')+(window.top!==parent?' Nếu đang xem trong khung nhúng, hãy mở UniEase trực tiếp bằng trình duyệt. Kiểm tra đúng kho ghi chú trước khi xuất lại.':'')))
   out.append(help)
   btn.hidden=true
   report('Tệp đã sẵn sàng. Chọn cách lưu bên dưới.')
   a.focus({preventScroll:true});out.scrollIntoView({block:'nearest'})
  }catch(e){report('Không tạo được tệp. '+(e.message||'Kiểm tra dung lượng và thử lại.'))}
  finally{if(active())btn.disabled=false}
 })
 box.append(status,out);refresh()
}
function tools49(box){
 const grid=el('div','editGrid')
 for(const [name,run] of [['Giao diện',appearance49],['Khóa PIN',security49],['Dung lượng',storage49],['Xuất và chia sẻ',()=>export49()]])grid.append(cmd(name,run))
 const file=el('input');file.type='file';file.accept='.json,.zip,application/json,application/zip';file.hidden=true
 file.onchange=()=>{const f=file.files[0];file.value='';import49(f)}
 box.append(grid,file);action(box,'Thêm từ JSON hoặc ZIP',()=>file.click())
}
function init49(){
 const gate=el('div');gate.id='gate49'
 gate.append(el('strong','','Sổ Tay đã khóa'),cmd('Nhập PIN để mở',()=>pin49.ask()))
 gate.lastChild.className='primary';document.body.append(gate)
 function mask(){
  const cfg=pin49.read(),locked=pin49.locked&&(cfg?.app||cfg?.book)
  $('app').inert=!!locked;gate.hidden=!locked
 }
 mask()
 document.addEventListener('keydown',e=>{if(!gate.hidden&&e.target!==gate.lastChild)e.stopImmediatePropagation()},true)
 const b=cmd('Dừng đọc',()=>{speech49();b.hidden=true});b.id='stop49';b.hidden=true;b.className='small-link';$('wordCount').after(b)
 for(const event of ['pointerdown','keydown','wheel','touchstart'])document.addEventListener(event,pin49.touch,{passive:true,capture:true})
 matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>theme49())
 pin49.subscribe(()=>{
  mask()
  if(pin49.locked){
   speech49();stopMedia48();closeDialog();$('dialogContent').replaceChildren()
   closePane();$('sideBody').replaceChildren();$('sideTitle').value='';$('sideImages').replaceChildren()
   if(focusMode)toggleFocus()
   query=$('search').value='';view='all';editing=null;filters48={}
   if(!byId(selected))selected=null
   setScreen('list')
  }
  if(!byId(selected))selected=visible49().find(x=>!x.deletedAt)?.id||null
  renderAll()
 })
 if(!byId(selected))selected=visible49().find(n=>!n.deletedAt)?.id||null
}
async function import49(file){
 if(!file||!canSwitch()||!await pin49.ask())return
 const token=lastWritten,box=showDialog('Kiểm tra tệp')
 try{
  const raw=/\.zip$/i.test(file.name)?await parent.archive49.readNotes(file):JSON.parse(await file.text()),book=raw.book||raw
  check(book?.app===APP&&book.version===3,'Hãy chọn JSON hoặc ZIP đã xuất từ Sổ Tay.')
  // A transfer is additive. A deletion marker in an imported file must not erase a local note.
  const incoming=await prepare({...book,graves:[]})
  const local=await snapshot(),existing=new Set([...local.s.notes,...local.s.graves].map(n=>n.id))
  incoming.s.notes=incoming.s.notes.filter(n=>!n.deletedAt||!existing.has(n.id))
  const merged=await combine(local,incoming)
  ensureFresh(token)
  if(!box.isConnected||!$('dialog').open||pin49.locked)return
  const s=merged.stats
  confirmAction('Gộp vào Sổ Tay?',s.added+' ghi chú mới · '+s.updated+' cập nhật · '+s.conflicts+' xung đột. Giữ cả hai bản khi xung đột. Không áp dụng lệnh xóa từ tệp.',async()=>{
   try{
    ensureFresh(token);if(pin49.locked||!canSwitch())return
    await replaceAll({...current(),book:bundle(merged)})
    toast('Đã gộp ghi chú từ tệp')
   }catch(e){photoError(e)}
  },'Gộp ghi chú')
 }catch(e){if(box.isConnected&&$('dialog').open)photoError(e)}
}
function folderStyle49(id){
 const box=showDialog('Biểu tượng thư mục'),grid=el('div','editGrid')
 prefs.icons49??={}
 let icon=prefs.icons49[id]?.icon||'▱'
 const color=field47(box,'Màu biểu tượng',prefs.icons49[id]?.color||'#315de5','color')
 for(const v of ['▱','✚','♡','☆','◇','✎','⚑','☑','◎','☼']){
  const b=cmd('Chọn '+v,()=>{icon=v;for(const x of grid.children)x.setAttribute('aria-pressed',String(x===b))},v)
  b.setAttribute('aria-pressed',String(v===icon));grid.append(b)
 }
 box.append(grid)
 action47(box,'Lưu',()=>{prefs.icons49[id]={icon,color:color.value};savePref();closeDialog();renderNav()})
 action(box,'Dùng mặc định',()=>{delete prefs.icons49[id];savePref();closeDialog();renderNav()})
}
