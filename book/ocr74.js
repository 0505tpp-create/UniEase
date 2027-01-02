// Vietnamese OCR workspace. Originals stay separate from edits.
function pickOCR(){
 const box=showDialog('Đọc chữ từ ảnh và PDF'),picker=el('input')
 picker.type='file';picker.multiple=true;picker.accept='image/*,application/pdf';picker.hidden=true
 box.append(picker)
 action47(box,'Chọn ảnh hoặc PDF',()=>picker.click())
 box.append(el('p','','Chọn nhiều tệp để xử lý lần lượt trên thiết bị.'))
 picker.onchange=()=>{if(picker.files.length)ocr48([...picker.files])}
 const grid=el('div','editGrid');box.append(grid)
 for(const id of note().photos)photoData(id).then(src=>{
  if(!box.isConnected||audio48(src))return
  const b=cmd('Nhận dạng tài liệu',()=>ocr48(src,id),isPDF(src)?'PDF':'')
  if(!isPDF(src)){const img=el('img','ocrThumb');img.src=src;img.alt='Ảnh trong ghi chú';b.append(img)}
  grid.append(b)
 }).catch(()=>{})
}
function surface74(w,h){
 const c=el('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h))
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)
 return c
}
async function raster74(page){
 const base=page.getViewport({scale:1})
 const viewport=page.getViewport({scale:Math.min(3,2350/Math.max(base.width,base.height))})
 const c=surface74(viewport.width,viewport.height)
 await page.render({canvasContext:c.getContext('2d'),viewport}).promise
 return c
}
function prep74(src,region,enhance){
 const [x,y,w,h]=region||[0,0,1,1],W=w*src.width,H=h*src.height
 const scale=Math.min(enhance?2:1,2500/Math.max(W,H))
 const c=surface74(W*scale,H*scale),ctx=c.getContext('2d')
 ctx.drawImage(src,x*src.width,y*src.height,W,H,0,0,c.width,c.height)
 if(!enhance)return c
 const im=ctx.getImageData(0,0,c.width,c.height),d=im.data,L=c.width
 const gray=new Uint8ClampedArray(d.length/4),hist=new Uint32Array(256)
 for(let i=0;i<gray.length;i++){
  gray[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];hist[gray[i]]++
 }
 let lo=0,hi=255,a=0,b=0
 while(lo<254&&(a+=hist[lo])<gray.length*.005)lo++
 while(hi>1&&(b+=hist[hi])<gray.length*.98)hi--
 if(hi-lo<30){lo=0;hi=255}
 for(let i=L+1;i<gray.length-L-1;i++){
  const g=gray[i],mean=(gray[i-1]+gray[i+1]+gray[i-L]+gray[i+L])/4
  const v=Math.abs(g-mean)<8?(mean+g)/2:g+.48*(g-mean)
  d[4*i]=d[4*i+1]=d[4*i+2]=(v-lo)*255/(hi-lo)
 }
 ctx.putImageData(im,0,0);return c
}
function rows74(words){
 const rows=[]
 for(const word of words.slice().sort((a,b)=>a.bbox.y0-b.bbox.y0)){
  const {y0,y1}=word.bbox,mid=(y0+y1)/2
  let row=rows.at(-1)
  if(!row||Math.abs(mid-row.mid)>.62*Math.max(y1-y0,row.height)){
   row={mid,height:y1-y0,words:[]};rows.push(row)
  }
  row.words.push(word)
 }
 return rows.map(row=>{
  let end=-1
  return row.words.sort((a,b)=>a.bbox.x0-b.bbox.x0).map(w=>{
   const sep=end<0?'':w.bbox.x0-end>row.height*1.15?'\t':' '
   end=w.bbox.x1;return sep+w.text
  }).join('')
 }).join('\n')
}
const terms74='Adrenaline Amikacin Amoxicillin Ampicillin Atropine Azithromycin Cefazolin Cefepime Cefotaxime Ceftazidime Ceftriaxone Ciprofloxacin Clarithromycin Clindamycin Colistin Dexamethasone Digoxin Dobutamine Dopamine Doxycycline Enoxaparin Fentanyl Fluconazole Furosemide Gentamicin Heparin Hydrocortisone Imipenem Insulin Levofloxacin Linezolid Meropenem Metronidazole Midazolam Morphine Norepinephrine Omeprazole Paracetamol Piperacillin Propofol Salbutamol Tazobactam Vancomycin Creatinine eGFR CrCl NaCl NaHCO3 SpO2'.split(' ')
function hint74(token){
 const s=token.toLowerCase().replace(/^[.,(]+|[.,)]+$/g,'')
 if(s.length<5||s.length>25)return ''
 for(const term of terms74){
  const t=term.toLowerCase()
  if(s===t)return ''
  if(Math.abs(t.length-s.length)>1)continue
  let i=0
  while(i<s.length&&s[i]===t[i])i++
  if(s.slice(i+Number(s.length>=t.length))===t.slice(i+Number(t.length>=s.length)))return term
 }
 return ''
}
async function ocr48(input,id){
 stopMedia48()
 const n=note(),append=!canEdit(),box=showDialog('Nhận dạng văn bản'),dialog=$('dialog')
 box.classList.add('ocr74')
 const status=el('p','','Đang mở tài liệu…'),nav=el('div','line74'),pages=el('select'),area=el('div','pair74'),left=el('div'),right=el('div')
 const stage=el('div','stage74'),mark=el('div','mark74'),text=el('textarea','dialog-input'),flags=el('div','flags74')
 const settings=el('div','line74'),lang=el('select'),quality=el('input'),table=el('input'),tools=el('div','line74')
 const docs=[],list=[]
 let disposed=false,busy=false,worker,at=0,epoch=0,drag,preview,stop=false
 const valid=()=>!disposed&&box.isConnected&&dialog.open&&note()===n&&!blocked49(n)
 function dispose(){
  if(disposed)return
  disposed=true;stop=true;epoch++;observer.disconnect()
  worker?.terminate();docs.forEach(d=>d.destroy());list.length=0
  stage.replaceChildren();preview=null
 }
 const observer=new MutationObserver(()=>{if(!valid())dispose()})
 observer.observe($('dialogContent'),{childList:true});observer.observe(dialog,{attributes:true,attributeFilter:['open']})
 status.setAttribute('role','status');pages.setAttribute('aria-label','Trang tài liệu')
 lang.setAttribute('aria-label','Ngôn ngữ')
 for(const [name,v] of [['Việt + Anh','vie+eng'],['Tiếng Việt','vie'],['English','eng']])lang.add(new Option(name,v))
 function check(input,label){input.type='checkbox';const l=el('label');l.append(input,' '+label);return l}
 settings.append(lang,check(quality,'Làm rõ ảnh'),check(table,'Bảng'))
 const prev=cmd('Trang trước',()=>go(at-1),'‹'),next=cmd('Trang sau',()=>go(at+1),'›')
 nav.append(prev,pages,next);pages.onchange=()=>go(pages.selectedIndex)
 const clear=cmd('Bỏ vùng',()=>{list[at].region=null;draw()})
 const retry=cmd('Quét lại',()=>run([at])),all=cmd('Quét tất cả',()=>run(list.map((_,i)=>i)))
 const cancel=cmd('Dừng quét',()=>{stop=true;cancel.disabled=true;status.textContent='Sẽ dừng sau trang hiện tại.'})
 const again=cmd('Thử lại',()=>run(lastBatch))
 let lastBatch=[]
 again.hidden=true
 tools.append(clear,retry,all,cancel)
 box.append(again)
 const tip=el('small','','Kéo trên ảnh để chọn vùng rồi bấm Quét lại. Chế độ Bảng tách cột theo khoảng cách.')
 left.append(stage,tip,settings,tools)
 text.rows=8;text.placeholder='Văn bản nhận dạng sẽ hiện ở đây';text.setAttribute('aria-label','Văn bản nhận dạng')
 const detail=el('div','detail74')
 const reset=cmd('Khôi phục kết quả gốc',()=>{const p=list[at];text.value=p.value=p.raw;update()})
 const warnings=el('small','','Đối chiếu số, đơn vị và từ có độ tin cậy thấp với ảnh gốc. Bấm từng mục để tìm trong văn bản.')
 right.append(text,reset,warnings,detail,flags);area.append(left,right);box.append(status,nav,area)
 const ready=voice73(box,text,true)
 const out=el('div','line74');box.append(out)
 const copy=cmd('Sao chép',async()=>{try{await navigator.clipboard.writeText(text.value);status.textContent='Đã sao chép.'}catch{text.focus();text.select();status.textContent='Đã chọn văn bản để sao chép.'}})
 const insert=cmd(append?'Thêm vào cuối ghi chú':'Chèn văn bản',()=>apply([list[at]]))
 const bulk=cmd('Chèn tất cả',()=>apply(list))
 insert.className=bulk.className='primary';out.append(copy,insert,bulk)
 function apply(items){
  if(!valid()||!n||n.deletedAt||(!append&&!canEdit()))return
  const results=items.filter(p=>p.value?.trim())
  if(!results.length)return
  if(results.length<items.length&&!confirm('Có trang chưa có chữ. Chỉ chèn các trang đã nhận dạng?'))return
  const wrap=el('div')
  for(const p of results){
   if(p.tabular&&p.value.includes('\t')){
    const t=el('table'),rows=p.value.split('\n').map(r=>r.split('\t'))
    const count=rows.reduce((m,r)=>Math.max(m,r.length),0)
    for(const cells of rows){
     const row=t.insertRow()
     for(let i=0;i<count;i++)row.insertCell().textContent=cells[i]||''
    }
    wrap.append(t,el('p'))
   }else for(const line of p.value.split('\n'))wrap.append(el('p','',line))
  }
  closeDialog()
  if(append){setEditMode(true);place47(page47,true)}
  if(wrap.querySelector('table'))insertRich(wrap.innerHTML)
  else format('insertText','\n'+results.map(p=>p.value.trim()).join('\n\n')+'\n')
 }
 function update(){
  const p=list[at]
  nav.hidden=list.length<2;prev.disabled=!at;next.disabled=at>=list.length-1
  pages.selectedIndex=at;all.hidden=bulk.hidden=list.length<2
  cancel.hidden=!busy;cancel.disabled=stop
  for(const x of [lang,quality,table,retry,all,clear])x.disabled=busy||!preview
  clear.disabled||=!p?.region
  text.readOnly=busy||!p;copy.disabled=!text.value.trim()
  reset.disabled=busy||!p?.raw||p.raw===text.value
  insert.disabled=busy||copy.disabled;bulk.disabled=busy||!list.some(p=>p.value?.trim())
  warnings.hidden=!p?.checks?.length
  flags.replaceChildren();detail.replaceChildren()
  for(const item of p?.checks||[]){
   const button=cmd(item.label,()=>{
    const start=text.value.indexOf(item.word,item.offset)
    const i=start<0?text.value.indexOf(item.word):start
    if(i<0){status.textContent='Đoạn này đã được sửa.';return}
    text.focus();text.setSelectionRange(i,i+item.word.length)
    if(preview&&p.crop){
     const [rx,ry,rw,rh]=p.crop,{x0,y0,x1,y1}=item.bbox
     const cx=(x0+x1)/2-p.w/2,cy=(y0+y1)/2-p.h/2
     const cos=Math.cos(p.angle),sin=Math.sin(p.angle)
     const x=rx+rw*(.5+(cos*cx+sin*cy)/p.w),y=ry+rh*(.5+(cos*cy-sin*cx)/p.h)
     const w=Math.max((x1-x0)*2,(y1-y0)*7,80)*rw/p.w,h=Math.max(50,(y1-y0)*3.5)*rh/p.h
     const c=surface74(480,Math.min(210,480*h*preview.height/(w*preview.width)))
     c.getContext('2d').drawImage(preview,(x-w/2)*preview.width,(y-h/2)*preview.height,w*preview.width,h*preview.height,0,0,c.width,c.height)
     detail.replaceChildren(el('small','','Vùng ảnh gốc gần “'+item.word+'”'),c)
    }
   })
   flags.append(button)
  }
 }
 text.oninput=()=>{list[at].value=text.value;update()}
 function draw(){
  const r=list[at]?.region;mark.hidden=!r
  if(r)Object.assign(mark.style,{left:r[0]*100+'%',top:r[1]*100+'%',width:r[2]*100+'%',height:r[3]*100+'%'})
  clear.disabled=!r||busy
 }
 function point(e){
  const b=stage.getBoundingClientRect(),clamp=x=>Math.max(0,Math.min(1,x))
  return [clamp((e.clientX-b.left)/b.width),clamp((e.clientY-b.top)/b.height)]
 }
 stage.onpointerdown=e=>{if(!busy&&preview){drag=point(e);stage.setPointerCapture(e.pointerId)}}
 stage.onpointermove=e=>{
  if(!drag)return
  const [x,y]=point(e),[a,b]=drag
  list[at].region=[Math.min(a,x),Math.min(b,y),Math.abs(a-x),Math.abs(b-y)];draw()
 }
 stage.onpointerup=stage.onpointercancel=()=>{
  drag=null;const r=list[at]?.region
  if(r&&(r[2]<.02||r[3]<.02))list[at].region=null
  draw()
 }
 async function source(p){
  if(p.doc)return raster74(await p.doc.getPage(p.num))
  const img=await decodePicture(p.file?await asData48(p.file):p.src)
  const k=Math.min(1,2800/Math.max(img.width,img.height)),c=surface74(img.width*k,img.height*k)
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c
 }
 async function go(i){
  if(!list[i])return
  const ticket=++epoch;at=i;drag=null;preview=null;stage.replaceChildren()
  text.value=list[i].value||'';text.dispatchEvent(new Event('input'))
  try{
   const c=await source(list[i])
   if(ticket!==epoch||!valid())return
   preview=c;stage.append(c,mark);draw();update()
   if(!busy)status.textContent=list[i].message||'Bấm Quét lại để xử lý trang này.'
  }catch{if(valid())status.textContent='Không mở được trang. Hãy thử ảnh JPEG hoặc PNG.'}
 }
 async function run(indices){
  if(busy||!valid())return
  if(indices.some(i=>list[i].value&&list[i].value!==list[i].raw)&&!confirm('Quét lại sẽ thay các phần bạn đã sửa trong kết quả. Tiếp tục?'))return
  lastBatch=indices;again.hidden=true;busy=true;stop=false;text.dispatchEvent(new Event('input'));update()
  const mode=table.checked,enhance=quality.checked
  try{
   status.textContent='Đang khởi động bộ nhận dạng…'
   worker=await worker74(lang.value,msg=>{if(valid())status.textContent=msg})
   if(worker.warning75){lang.value='vie';status.textContent=worker.warning75}
   if(!valid())return
   await worker.setParameters({tessedit_pageseg_mode:'6'})
   for(const i of indices){
    if(stop||!valid())break
    const p=list[i]
    status.textContent='Đang nhận dạng trang '+(i+1)+' / '+list.length+'…'
    try{
     const image=i===at&&preview?preview:await source(p)
     if(!valid())return
     const prepared=prep74(image,p.region,enhance)
     const r=await worker.recognize(prepared,{rotateAuto:true},{text:true,blocks:true})
     if(!valid())return
     const words=r.data.words||r.data.blocks?.flatMap(b=>b.paragraphs.flatMap(par=>par.lines.flatMap(l=>l.words)))||[]
     const raw=mode&&words.length?rows74(words):r.data.text.trim()
     const checks=[];let pos=0
     for(const w of words){
      const word=w.text.trim(),offset=raw.indexOf(word,pos)
      if(!word||offset<0)continue
      pos=offset+word.length
      const hint=hint74(word)
      if(hint||w.confidence<80||/\d|^(mg|g|kg|m[lL]|mcg|µg|mmol|mEq|IU|UI|%)([/.]|$)/i.test(word))
       checks.push({word,offset,bbox:w.bbox,label:word+(hint?' · đối chiếu '+hint:w.confidence<80?' · '+Math.round(w.confidence)+'%':'')})
     }
     Object.assign(p,{raw,value:raw,checks,angle:r.data.rotateRadians||0,crop:p.region||[0,0,1,1],w:prepared.width,h:prepared.height,tabular:mode,message:raw?'Đã nhận dạng · '+checks.length+' mục cần đối chiếu.':'Chưa thấy chữ. Thử chọn vùng hoặc bật Làm rõ ảnh.'})
     if(at===i){text.value=raw;update();if(!stop)ready()}
    }catch{p.message='Không đọc được trang '+(i+1)+'. Thử quét lại.'}
   }
   if(!valid())return
   if(id&&!stop&&list.every(p=>p.raw&&p.crop[2]===1&&p.crop[3]===1)&&n.photos.includes(id))await cacheText7(id,list.map(p=>p.raw).join('\n'))
   if(valid())status.textContent=worker.warning75+(stop?'Đã dừng. ':list.length>1?'Có chữ ở '+list.filter(p=>p.raw).length+'/'+list.length+' trang. ':'')+(list[at].message||'')
  }catch(error){if(valid()){again.hidden=false;status.textContent=error?.message||String(error)}}
  finally{worker?.terminate();worker=null;busy=false;if(valid())update()}
 }
 update()
 try{
  let failed=0
  for(const item of Array.isArray(input)?input:[input]){
   try{
    if(!valid())return
    const file=typeof item==='string'?null:item,name=file?.name||'Tài liệu'
    if(file?file.type==='application/pdf'||/\.pdf$/i.test(name):isPDF(item)){
     const lib=await import('./pdf.min.mjs')
     lib.GlobalWorkerOptions.workerSrc=new URL('../pdf.worker.min.mjs',asset7).href
     const data=file?new Uint8Array(await file.arrayBuffer()):Uint8Array.from(atob(item.split(',')[1]),c=>c.charCodeAt(0))
     const doc=await lib.getDocument({data,isEvalSupported:false}).promise
     if(!valid()){doc.destroy();return}
     docs.push(doc)
     for(let num=1;num<=doc.numPages;num++)list.push({name:name+' · '+num,doc,num})
    }else if(file?.type==='image/svg+xml')failed++
    else list.push({name,file,src:file?null:item})
   }catch{failed++}
  }
  if(!valid())return
  if(!list.length){status.textContent='Không mở được tệp. Kiểm tra định dạng hoặc mật khẩu PDF.';return}
  if(failed)box.prepend(el('p','',failed+' tệp không mở được.'))
  list.forEach((p,i)=>pages.add(new Option((i+1)+'. '+p.name,String(i))))
  await go(0);if(valid())await run(list.map((_,i)=>i))
 }catch{if(valid())status.textContent='Chưa mở được tài liệu.'}
}
