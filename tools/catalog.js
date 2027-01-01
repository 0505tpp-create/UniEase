const H=Hospital,G=Guide,$=id=>document.getElementById(id),add=G.add
const drugs=[...H.wiki.map((name,i)=>({name,id:'w'+(i+1),n:i+1})),...H.packs.map(([name,k,packs])=>({name,id:'p'+k,packs,k}))]
let tab=0,data=[],snapshot,drug,editing,lines=[],controls={},parts=[],brand,pdfFile,attached,busy=false
function button(p,t,fn){const b=add(p,'button',t);b.type='button';b.onclick=fn;return b}
function load(){
 try{data=G.read();snapshot=localStorage.getItem(G.key);render()}catch{$('status').textContent='Không đọc được hướng dẫn tự nhập. Kiểm tra quyền lưu trữ.'}
}
$('drive73').onclick=()=>parent.drugDrive73()
function render(){
 const shared=G.common()
 const merged=[...data,...shared.filter(x=>!data.some(g=>g.uid===x.uid&&g.ready))]
 const box=$('list'),q=H.search($('query').value)
 box.replaceChildren()
 for(const d of drugs){
  const items=(tab===3?shared:tab===2?data:merged).filter(g=>g.id===d.id)
  if(tab>=2?!items.length:tab===0?!d.n:d.n)continue
  if(!H.search([d.name,...items.flatMap(g=>[g.brand,g.why,g.audience,d.n?(g.bands.length?G.metric(g):null):g.pack])].join(' ')).includes(q))continue
  const c=add(box,'article','')
  add(c,'b',d.name)
  add(c,'small',d.n?'Bảng liều gốc eMed':'Bơm tiêm điện · '+d.packs.length+' quy cách')
  const nav=add(c,'nav','')
  button(nav,d.n?'Tra Wiki eMed':'Mở bơm tiêm',()=>parent.launch(d.n?20:8,d.n||0,'',d.k||''))
  if(tab!==3)button(nav,'＋ Thêm biệt dược',()=>edit(d))
  for(const g of items){
   const details=add(c,'details','')
   if(d.n){
    const summary=add(details,'summary',G.brandName(g,d.name))
    summary.style.overflowWrap='anywhere'
    if(g.shared73||!g.ready)add(details,'small',g.shared73?'Dùng chung · Chỉ đọc':'Bản nháp')
   }else add(details,'summary',(g.shared73?'Dùng chung · ':g.ready?'':'Bản nháp · ')+[g.brand,d.n?(g.bands.length?G.metric(g):null):g.pack,g.why,g.audience,g.route].filter(Boolean).join(' · '))
   const body=add(details,'div','')
   if(g.ready)details.ontoggle=()=>{if(details.open&&!body.childElementCount)G.render(body,g)}
   else add(body,'p','Chưa liên kết. Mở bản nháp để tiếp tục nhập.')
   if(g.public76)button(details,'Xóa khỏi thư viện chung',async e=>{
    const b=e.currentTarget
    if(!parent.hasLogin76?.()){add(details,'p','Đăng nhập bằng mã cá nhân trong Drive trước khi xóa.');b.disabled=true;return}
    if(!b.dataset.ok){b.dataset.ok='1';b.textContent='Xác nhận xóa cho mọi người';return}
    b.disabled=true
    const msg=add(details,'p','Đang kiểm tra tài khoản…')
    try{
     if(!parent.removePublic76)throw Error('Mở UniEase và đăng nhập trong Drive.')
     if(await parent.removePublic76(g.uid,g.brand||d.name)){load();$('status').textContent='Đã xóa khỏi Drive. Bản cá nhân trên thiết bị được giữ riêng.'}
     else msg.remove()
    }catch(err){msg.textContent=err.message+' Mở Drive để đăng nhập hoặc tải bản mới.'}finally{b.disabled=false}
   })
   if(!g.shared73&&G.publicData().rows.some(r=>r.uid===g.uid))add(details,'small','Có bản công khai riêng trong Dùng chung.')
   if(!g.shared73)button(details,'Chỉnh sửa',()=>edit(d,g))
  }
 }
 $('total').textContent=box.children.length+' thuốc'
 $('status').textContent=(!box.children.length?'Chưa có kết quả. ':'')+(tab===3?'Bản chỉ đọc. Chọn Drive để nhận cập nhật.':tab===0?'Mỗi biệt dược có PDF và hướng dẫn riêng.':tab===1?'Biệt dược được nhóm theo hoạt chất.':'Gồm cả bản nháp chưa liên kết.')+' Mở Drive để tải bản chung hoặc lưu công khai.'
}
Array.from($('tabs').children).forEach((b,i)=>b.onclick=()=>{
 tab=i;for(const t of $('tabs').children)t.classList.toggle('primary',t===b)
 $('query').value='';render()
})
$('query').oninput=render
function field(parent,k,v=''){
 const l=add(parent,'label',G.labels[k])
 const el=add(l,k==='date'?'input':'textarea','')
 if(k==='date')el.type='date'
 else {el.rows=2;el.maxLength=4000}
 el.value=v
 return el
}
function row(p,b={}){
 const box=add(p,'fieldset',''),head=add(box,'header','')
 const title=add(head,'strong','')
 const refresh=()=>{
  const metric=controls.metric.value
  title.textContent=metric+' · '+G.unit({metric})
  middle.textContent=metric
  preview.textContent=G.range({low:lo.value.trim(),high:hi.value.trim(),open:a.selectedIndex===1,closed:z.selectedIndex===1},{metric})
  head.querySelector('button').ariaLabel='Xóa khoảng '+metric
 }
 button(head,'×',()=>{lines=lines.filter(l=>l.box!==box);box.remove()})
 const limits=add(box,'div','');limits.className='limits'
 function bound(label,ops,i,v){
  const sel=add(limits,'select','');sel.ariaLabel='Dấu '+label
  for(const o of ops)sel.add(new Option(o,o))
  sel.selectedIndex=i?1:0
  const t=add(limits,'input','');t.inputMode='decimal';t.ariaLabel=label;t.placeholder=label==='Cận dưới'?'−∞':'+∞';t.value=v||''
  return [sel,t]
 }
 const [a,lo]=bound('Cận dưới',['≤','<'],b.open,b.low)
 limits.prepend(lo)
 const middle=add(limits,'b','')
 const [z,hi]=bound('Cận trên',['<','≤'],b.closed,b.high)
 const preview=add(box,'small','')
 preview.style.cssText='display:block;margin:6px 0 12px'
 preview.setAttribute('aria-live','polite')
 limits.oninput=limits.onchange=refresh
 refresh()
 const start=field(box,'start',b.start),maintain=field(box,'maintain',b.maintain)
 lines.push({box,refresh,get:()=>({low:lo.value.trim(),high:hi.value.trim(),open:a.selectedIndex===1,closed:z.selectedIndex===1,start:start.value.trim(),maintain:maintain.value.trim()})})
}
function product(box,g){
 add(box,'h3','Biệt dược và tài liệu')
 brand=add(add(box,'label','Tên biệt dược'),'input','')
 brand.maxLength=200;brand.value=g.brand||'';brand.placeholder=drug.n?'Tên trên nhãn thuốc (tùy chọn)':'Tên trên nhãn thuốc'
 attached=g.pdf
 const area=add(box,'div','')
 function update(){
  area.replaceChildren()
  if(attached){G.pdfLink(area,attached);button(area,'Gỡ PDF',()=>{attached=null;update()})}
 }
 update()
 pdfFile=add(add(box,'label','Tệp PDF của biệt dược (tùy chọn)'),'input','')
 pdfFile.type='file';pdfFile.accept='.pdf,application/pdf'
 const hint=add(box,'p','PDF lưu trên trình duyệt này. Chọn tệp mới để thay thế tệp cũ khi lưu.')
 pdfFile.onchange=()=>{hint.textContent=pdfFile.files[0]?.name||'Chưa chọn tệp mới.'}
}
function section(holder,item={}){
 const box=add(holder,'fieldset','');box.className='part'
 const head=add(box,'header','')
 add(head,'strong','Mục tùy chỉnh')
 button(head,'Xóa mục',()=>{parts=parts.filter(p=>p.box!==box);box.remove()})
 const title=add(add(box,'label','Tiêu đề'),'input','')
 title.placeholder='Ví dụ: Cách pha';title.value=item.title||'';title.maxLength=200
 const body=add(add(box,'label','Nội dung'),'textarea','')
 body.rows=4;body.value=item.body||''
 const images=[...(item.images||[])]
 const input=add(box,'input','')
 input.type='file';input.multiple=true;input.accept='image/jpeg,image/png,image/webp,image/gif,image/avif';input.hidden=true
 button(box,'＋ Thêm ảnh',()=>input.click())
 const hint=add(box,'small',' Chọn nhiều ảnh hoặc dán ảnh vào ô Nội dung.')
 const gallery=add(box,'div','')
 function show(image){
  const tile=add(gallery,'div','')
  G.photo(tile,image)
  button(tile,'Gỡ ảnh',()=>{images.splice(images.indexOf(image),1);tile.remove()})
 }
 images.forEach(show)
 function insert(list){
  for(const file of list){
   if(!/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)){hint.textContent=' Định dạng chưa hỗ trợ. Chọn JPEG, PNG, WebP, GIF hoặc AVIF.';continue}
   const image={file,name:file.name||'Ảnh hướng dẫn'}
   images.push(image);show(image)
  }
 }
 input.onchange=()=>{insert(input.files);input.value=''}
 body.onpaste=e=>{
  const files=[...e.clipboardData.files].filter(f=>f.type.startsWith('image/'))
  if(files.length){e.preventDefault();insert(files)}
 }
 parts.push({box,title,body,images})
 return title
}
function edit(d,g={}){
 delete $('del').dataset.ok;$('del').textContent='Xóa'
 editing=g;drug=d;parts=[];controls={};lines=[];$('err').textContent='';$('del').hidden=!g.uid
 $('title').textContent=d.name
 $('sub').textContent=(d.n?'Wiki eMed · Người lớn, thận ổn định, không lọc máu.':'Bơm tiêm điện.')+' Mỗi phiếu dùng cho một chỉ định. Ghi rõ đơn vị và nguồn. Không nhập dữ liệu người bệnh.'
 const box=$('fields');box.replaceChildren();product(box,g)
 function group(title,...keys){
  add(box,'h3',title)
  for(const k of keys)controls[k]=field(box,k,g[k])
 }
 group('Chỉ định và an toàn','why','audience','route','contra','caution')
 if(d.n){
  add(box,'h3','Liều theo chức năng thận')
  const select=controls.metric=add(add(box,'label','Chỉ số dùng để tra liều'),'select','')
  for(const metric of ['CrCl','eGFR'])select.add(new Option(metric+' · '+G.unit({metric}),metric))
  select.value=G.metric(g)
  const note=add(box,'p','')
  note.setAttribute('role','status')
  add(box,'p','Để trống cả khoảng nếu chỉ lưu thông tin biệt dược. Bỏ trống bên trái hoặc bên phải nếu không có giới hạn ở phía đó. Dấu < loại trừ mốc, dấu ≤ bao gồm mốc. Các trường có thể để trống. Khi nhập liều, ghi rõ đơn vị và khoảng cách dùng.')
  const holder=add(box,'div','')
  for(const b of g.bands?.length?g.bands:[{}])row(holder,b)
  const more=button(box,'',()=>row(holder))
  select.onchange=()=>{
   more.textContent='＋ Thêm khoảng '+select.value
   lines.forEach(l=>l.refresh())
   note.textContent=select.value!==G.metric(g)&&lines.some(l=>Object.values(l.get()).some(v=>typeof v==='string'&&v))?'Các khoảng và liều được giữ nguyên. Kiểm tra lại theo chỉ số mới trước khi liên kết.':''
   note.hidden=!note.textContent
  }
  select.onchange()
 }else{
  group('Liều và cách chỉnh','start','maintain','adjust')
 }
  add(box,'h3','Hiệu chỉnh và cách dùng')
  const custom=add(box,'div',''),items=d.n?G.sections(g):(g.parts||[])
  for(const item of items.length||!d.n?items:[{}])section(custom,item)
  button(box,'＋ Thêm mục',()=>section(custom).focus())
 group('Theo dõi và tài liệu','monitor','source','date')
 add(box,'p','Chỉ liên kết sau khi tự đối chiếu nội dung với nguồn. Dữ liệu tự nhập không thay đổi công thức tính.')
 $('edit').showModal();$('edit').scrollTop=0
}
async function save(ready,del=false){
 if(busy)return
 busy=true
 const buttons=[...$('form').querySelectorAll('button')]
 const previous=editing.pdf
 const imageKeys=g=>(g.parts||[]).flatMap(p=>(p.images||[]).map(i=>i.key))
 const added=[]
 let uploaded,kept=false
 try{
  if(del){
   if(!parent.drugAccess76)throw Error('Vui lòng mở UniEase và đăng nhập bằng mã cá nhân.')
   buttons.forEach(b=>b.disabled=true)
   await parent.drugAccess76()
   if(!editing.uid||!$('edit').open)return
  }
  const next=data.filter(g=>g.uid!==editing.uid)
  if(!del){
   const g={uid:editing.uid||crypto.randomUUID(),id:drug.id,ready,brand:brand.value.trim(),bands:lines.map(l=>l.get()).filter(b=>b.low||b.high||b.start||b.maintain),pdf:attached}
   if(!drug.n&&!g.brand&&(!editing.uid||editing.brand))throw Error('Nhập tên biệt dược.')
   for(const [k,c] of Object.entries(controls))g[k]=c.value.trim()
   // Retain existing restrictions and preparation text for previously saved guides.
   for(const k of drug.n?['pack']:['pack','prepare','fluid','concentration','give','stable'])if(editing[k])g[k]=editing[k]
   g.parts=parts.map(p=>({title:p.title.value.trim(),body:p.body.value.trim(),images:p.images.map(i=>({...i}))})).filter(p=>p.title||p.body||p.images.length)
   const file=pdfFile.files[0]
   if(file)g.pdf={name:file.name}
   if(ready){G.valid(g);g.bands=G.ordered(g.bands)}
   if(file||g.parts.some(p=>p.images.some(i=>i.file))){
    buttons.forEach(b=>b.disabled=true);$('fields').inert=true
    $('err').textContent='Đang lưu tệp…'
    for(const part of g.parts)for(const image of part.images){
     if(!image.file)continue
     const url=URL.createObjectURL(image.file),test=new Image()
     try{test.src=url;await test.decode()}catch{throw Error('Không đọc được '+image.name+'. Hãy gỡ ảnh và chọn lại.')}finally{URL.revokeObjectURL(url)}
     image.key='img-'+crypto.randomUUID()
     await G.files('put',image.key,image.file)
     added.push(image.key);delete image.file
    }
   }
   if(file){
    uploaded=await G.storePDF(file);g.pdf=uploaded
   }
   kept=!!previous&&g.pdf?.key===previous.key
   next.push(g)
  }
  if(localStorage.getItem(G.key)!==snapshot)throw Error('Dữ liệu đã đổi ở tab khác. Hãy mở lại thư viện.')
  localStorage.setItem(G.key,JSON.stringify(next))
  uploaded=null
  added.length=0
  const retained=new Set([...next,...G.common()].flatMap(imageKeys))
  for(const key of imageKeys(editing))if(!retained.has(key))G.files('delete',key).catch(()=>{})
  if(previous&&!kept&&![...next,...G.common()].some(g=>g.pdf?.key===previous.key))G.files('delete',previous.key).catch(()=>{})
  $('edit').close();load()
 }catch(e){
  for(const key of added)G.files('delete',key).catch(()=>{})
  if(uploaded)G.files('delete',uploaded.key).catch(()=>{})
  $('err').textContent=e.name==='QuotaExceededError'?'Thiết bị không đủ dung lượng. Phiếu chưa được lưu.':e.message
 }finally{busy=false;buttons.forEach(b=>b.disabled=false);$('fields').inert=false}
}
$('edit').oncancel=e=>{if(busy)e.preventDefault()}
$('form').onsubmit=e=>{e.preventDefault();save(true)}
$('draft').onclick=()=>{if(!editing.ready||confirm('Chuyển thành nháp sẽ gỡ liên kết với tiện ích. Tiếp tục?'))save(false)}
$('del').onclick=()=>{
 if(!parent.hasLogin76?.()){$('err').textContent='Đăng nhập bằng mã cá nhân trong Drive trước khi xóa.';return}
 const b=$('del')
 if(b.dataset.ok===editing.uid){delete b.dataset.ok;save(false,true);return}
 b.dataset.ok=editing.uid;b.textContent='Xác nhận xóa'
 $('err').textContent='Chỉ xóa bản cá nhân trên máy. Bản trên Drive có nút xóa riêng trong Dùng chung.'
}
$('close').onclick=()=>$('edit').close()
load()

if(parent.publicInfo76)parent.publicInfo76().then(meta=>{
 if(meta.version>G.publicData().version){
  const b=button($('status').parentElement,'Có bản chung v'+meta.version+' · Mở Drive để tải',()=>parent.drugDrive73())
  $('status').before(b)
 }
}).catch(()=>{})
