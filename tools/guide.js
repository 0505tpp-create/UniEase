// Separate, locally authored guidance. Never change calculator inputs or built-in regimens.
const Guide=(()=>{
 const key='uniease.drug-guides.v1'
 const labels={why:'Chỉ định',audience:'Đối tượng',route:'Đường dùng',pack:'Quy cách bơm tiêm điện',contra:'Chống chỉ định',caution:'Thận trọng và tương tác',start:'Liều khởi đầu / liều nạp',maintain:'Liều duy trì và khoảng cách dùng',adjust:'Chỉnh liều, mục tiêu và giới hạn',prepare:'Hoàn nguyên và lượng thuốc cần lấy',fluid:'Dung môi và thể tích cuối',concentration:'Nồng độ sau pha và đơn vị',give:'Cách dùng, tốc độ và thời gian truyền',stable:'Tương hợp, độ ổn định và bảo quản',monitor:'Theo dõi và khi cần đánh giá lại',source:'Nguồn, phiên bản và trang',date:'Ngày đối chiếu'}
 const read=()=>JSON.parse(localStorage.getItem(key)||'[]')
 const publicData=()=>JSON.parse(localStorage.getItem(key+'.public76')||'{"version":0,"rows":[]}')
 const common=()=>[...publicData().rows.map(g=>({...g,shared73:true,public76:true})),...JSON.parse(localStorage.getItem(key+'.shared')||'[]').map(g=>({...g,shared73:true}))]
 const all=()=>{
  const mine=read(),ids=new Set(mine.filter(g=>g.ready).map(g=>g.uid))
  return [...mine,...common().filter(g=>!ids.has(g.uid))]
 }
 function files(mode,key,value){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('uniease.guide-pdfs',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('pdf')
   req.onerror=()=>reject(req.error)
   req.onsuccess=()=>{
    const db=req.result
    try{
     const tx=db.transaction('pdf',mode==='get'?'readonly':'readwrite')
     const table=tx.objectStore('pdf')
     const op=mode==='put'?table.put(value,key):table[mode](key)
     tx.oncomplete=()=>resolve(op.result)
     tx.onabort=()=>reject(tx.error)
    }catch(e){reject(e)}finally{db.close()}
   }
  })
 }
 async function storePDF(f){
  if(!f.name.toLowerCase().endsWith('.pdf')||await f.slice(0,5).text()!=='%PDF-')throw Error('Tệp không có định dạng PDF hợp lệ.')
  const key=crypto.randomUUID()
  await files('put',key,f.slice(0,f.size,'application/pdf'))
  return {key,name:f.name}
 }
 function pdfLink(box,pdf){
  if(!pdf)return
  const wrap=add(box,'div','')
  wrap.style.cssText='margin:10px 0;overflow-wrap:anywhere'
  const btn=add(wrap,'button','Mở PDF · '+pdf.name)
  btn.type='button';btn.style.cssText='color:var(--blue,var(--accent,inherit));text-align:left;max-width:100%;white-space:normal;overflow-wrap:anywhere;min-height:44px'
  btn.onclick=async()=>{
   const tab=window.open('about:blank','_blank')
   if(tab)tab.opener=null
   try{
    const blob=await files('get',pdf.key)
    if(!blob)throw Error()
    const url=URL.createObjectURL(blob)
    wrap.querySelector('a')?.remove()
    const download=add(wrap,'a','Tải PDF')
    download.style.display='block'
    download.download=pdf.name;download.href=url
    if(tab)tab.location.replace(url)
    else download.click()
    setTimeout(()=>{URL.revokeObjectURL(url);download.remove()},120000)
   }catch{tab?.close();btn.textContent='Không mở được PDF trên thiết bị này. Hãy kiểm tra tệp trong thư viện.'}
  }
 }
 const oldFields=['adjust','give','prepare','fluid','concentration','stable']
 function sections(g){return g.parts??oldFields.filter(k=>g[k]).map(k=>({title:labels[k],body:g[k]}))}

 function active(id){try{return all().filter(g=>{try{return g.id===id&&g.ready&&valid(g)}catch{return false}})}catch{return []}}
 function bounds(b){
  const num=v=>/^\d+(?:[.,]\d+)?$/.test(v)?Number(v.replace(',','.')):NaN
  const l=b.low===''?-Infinity:num(b.low),h=b.high===''?Infinity:num(b.high)
  if(!(h>0&&h>l&&(l===-Infinity||Number.isFinite(l))&&(b.high===''||Number.isFinite(h))))throw Error('Kiểm tra cận của khoảng. Cận trên phải lớn hơn cận dưới.')
  return [l,h]
 }
 function ordered(bands){
  const sorted=[...bands].sort((a,b)=>bounds(a)[0]-bounds(b)[0])
  sorted.forEach((b,i)=>{
   const [l,h]=bounds(b)
   if(i){
    const prev=sorted[i-1],end=bounds(prev)[1]
    if(end>l||end===l&&prev.closed&&!b.open)throw Error('Hai khoảng trùng nhau. Kiểm tra cả dấu bằng ở mốc chuyển liều.')
   }
  })
  return sorted
 }
 function band(g,x){
  if(!Number.isFinite(x)||x<=0)return
  return ordered(g.bands).find(b=>{const [l,h]=bounds(b);return (x>l||!b.open&&x===l)&&(x<h||b.closed&&x===h)})
 }
 const metric=g=>g.metric||'CrCl'
 const unit=g=>metric(g)==='eGFR'?'mL/phút/1,73 m²':'mL/phút'
 const range=(b,g={})=>(b.low?b.low+(b.open?' < ':' ≤ '):'')+metric(g)+(b.high?(b.closed?' ≤ ':' < ')+b.high:'')+' '+unit(g)+(!b.low&&!b.high?' · Không giới hạn hai cận':'')
 function brandName(g,name){
  return (g.brand||'').replace(/\*\*([^*]+)\*\*/g,'$1').trim()||name+' (chưa đặt tên biệt dược)'
 }
 function valid(g){
  const renal=g.id.startsWith('w')
  if(renal&&!['CrCl','eGFR'].includes(metric(g)))throw Error('Chọn CrCl hoặc eGFR.')
  if(!renal&&g.parts?.some(p=>!p.title||(!p.body&&!p.images?.length)))throw Error('Nhập tiêu đề và thêm nội dung hoặc ảnh cho từng mục hoặc xóa mục không dùng.')
  if(g.date>new Date().toLocaleDateString('sv-SE'))throw Error('Ngày đối chiếu không được ở tương lai.')
  if(renal){
   ordered(g.bands)
   return true
  }
  for(const f of ['why','route','contra','caution','monitor','source','date','start','maintain']){
   if(!g[f]?.trim())throw Error('Cần điền “'+labels[f]+'” hoặc lưu nháp.')
  }
  return true
 }
 function add(p,tag,text){const a=document.createElement(tag);a.textContent=text;p.append(a);return a}
 function line(p,label,value){
  if(!value)return
  const b=add(p,'div','');b.style.cssText='margin:9px 0;white-space:pre-wrap;overflow-wrap:anywhere'
  add(b,'b',label).style.display='block'
  add(b,'span',value)
 }
 async function photo(box,image){
  const slot=add(box,'div','Đang mở ảnh…')
  slot.style.cssText='margin:8px 0;overflow-wrap:anywhere'
  try{
   const blob=image.file||await files('get',image.key)
   if(!blob)throw Error()
   const img=new Image(),url=URL.createObjectURL(blob)
   try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
   img.alt=image.name||'Ảnh hướng dẫn'
   img.style.cssText='display:block;max-width:100%;height:auto;max-height:300px;object-fit:contain;margin:auto'
   slot.replaceChildren()
   const view=add(slot,'button','')
   view.type='button';view.style.cssText='display:block;width:100%;padding:3px;cursor:zoom-in'
   view.append(img)
   view.onclick=()=>{
    const dlg=add(document.body,'dialog','')
    dlg.style.cssText='width:96vw;max-width:96vw;height:92vh;max-height:92vh;overflow:auto;padding:8px'
    const close=add(dlg,'button','Đóng ảnh')
    close.style.cssText='position:sticky;top:0;left:0;z-index:1;min-height:44px;background:var(--panel,white);color:var(--accent,#285248)'
    close.onclick=()=>dlg.close()
    dlg.append(img)
    img.style.maxHeight='none';img.style.cursor='zoom-in'
    img.onclick=()=>{img.style.maxWidth=img.style.maxWidth==='none'?'100%':'none'}
    dlg.onclose=()=>{img.style.maxWidth='100%';img.style.maxHeight='300px';img.onclick=null;view.append(img);dlg.remove()}
    dlg.showModal()
   }
  }catch{slot.textContent='Không đọc được ảnh '+image.name+'. Kiểm tra lại tệp trên thiết bị.'}
 }
 function showDoses(box,b){
  line(box,labels.start,b.start||'Chưa nhập')
  line(box,labels.maintain,b.maintain||'Chưa nhập')
 }
 function render(box,g,ctx){
  box.replaceChildren()
  add(box,'small',g.shared73?'Thư viện dùng chung · Chỉ đọc':'Tự nhập trên thiết bị · Kiểm tra lại với nguồn trước khi dùng.')
  if(g.brand)add(box,'h3',g.id.startsWith('w')?brandName(g,''):g.brand)
  pdfLink(box,g.pdf)
  for(const f of ['why','audience','route',...(g.id.startsWith('w')?[]:['pack']),'contra','caution'])line(box,labels[f],g[f])
  if(g.id.startsWith('w')){
   if(!ctx||!g.bands.length){
    for(const b of ordered(g.bands)){add(box,'strong',range(b,g));showDoses(box,b)}
   }else{
    const {x,err,suspect,compare,rates,chosen,basis}=ctx
    const name=metric(g)
    const match=metric(ctx)===name
    const found=match&&band(g,x)
    let warning=!match||!x?'Mở MLCT và chọn '+(name==='eGFR'?'CKD-EPI 2021 hoặc MDRD để lấy eGFR':'Cockcroft–Gault để lấy CrCl')+' ('+unit(g)+').':suspect?'Kiểm tra đơn vị creatinin và thông tin người bệnh.':!found?'Chưa có khoảng '+name+' phù hợp. Không nội suy.':band(g,Number(x.toFixed(2)))!==found?name+' sát ngưỡng làm tròn. Cần đối chiếu thủ công.':compare&&!chosen&&Object.values(rates).some(v=>band(g,v)!==found)?'Các cách chọn cân nặng dẫn đến lịch khác nhau. Hãy xác nhận cân nặng trong phần CrCl.':''
    if(warning)line(box,'Chưa hiển thị liều',warning)
    else {add(box,'strong',range(found,g)+' · '+basis)
    showDoses(box,found)}
   }
  }else for(const f of ['start','maintain'])line(box,labels[f],g[f])
  if(!g.id.startsWith('w'))for(const f of oldFields)line(box,labels[f],g[f])
  if(g.id.startsWith('w')||g.parts?.length){
   const items=sections(g)
   if(items.length)add(box,'h3','Hiệu chỉnh và cách dùng')
   for(const item of items){
    if(item.body&&item.title)line(box,item.title,item.body)
    else if(item.body)add(box,'div',item.body).style.whiteSpace='pre-wrap'
    else if(item.title)add(box,'b',item.title)
    for(const image of item.images||[])photo(box,image)
   }
  }
  for(const f of ['monitor','source','date'])line(box,labels[f],g[f])
 }
 function panel(root,id,ctx,pack){
  if(!root)return
  const list=active(id).filter(g=>ctx||!g.pack||g.pack===pack)
  root.hidden=!list.length
  const signature=JSON.stringify(list)
  if(root.guideKey!==signature){
   root.guideKey=signature;root.replaceChildren()
   if(!list.length)return
   add(root,'strong','Biệt dược từ Thư viện thuốc')
   add(root,'div',ctx?'Người lớn, thận ổn định, không lọc máu. Xem riêng từng phác đồ.':'Kiểm tra quy cách trên nhãn thuốc. Hướng dẫn không tự điền vào bơm.')
   const select=add(root,'select','');select.style.cssText='width:100%;max-width:100%;min-height:44px;font-size:16px;margin:8px 0'
   select.setAttribute('aria-label','Chọn biệt dược và hướng dẫn')
   select.add(new Option('Chọn biệt dược…',''))
   list.forEach((g,i)=>select.add(new Option(ctx?brandName(g,Hospital.wiki[Number(id.slice(1))-1]||"Biệt dược"):[g.shared73?'Dùng chung':'',g.brand,g.pack,g.why,g.audience,g.route,g.source].filter(Boolean).join(' · '),String(i))))
   const content=add(root,'div','')
   root.updateGuide=c=>{content.replaceChildren();if(select.value!=='')render(content,list[+select.value],c)}
   select.onchange=()=>root.updateGuide(root.context)
  }
  root.context=ctx
  if(list.length)root.updateGuide(ctx)
 }
 return {publicData,brandName,common,all,photo,metric,unit,files,storePDF,pdfLink,sections,active,key,labels,read,valid,ordered,band,range,render,panel,add}
})()
