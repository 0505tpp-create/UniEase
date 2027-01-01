// Drive v5/v6. The encrypted root references immutable encrypted pieces.
const Library73=(()=>{
 const P=Guide.key,S=P+'.shared',L=Hospital.key,enc=new TextEncoder(),dec=new TextDecoder('utf8',{fatal:true})
 const J=JSON.stringify,check=(b,msg='Thư viện thuốc không hợp lệ hoặc thiếu tệp.')=>{if(!b)throw Error(msg)}
 const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')
 const digest=x=>hash(enc.encode(J(x)))
 const stamp=()=>J([P,S,L].map(k=>localStorage.getItem(k)))
 const refs=g=>[g.pdf,...(g.parts||[]).flatMap(p=>p.images||[])].filter(Boolean)
 const safe=s=>typeof s==='string'&&/^[a-zA-Z0-9._-]{1,180}$/.test(s)
 const types=/^image\/(png|jpeg|gif|webp|avif)$/
 function validate(g){
  check(g&&safe(g.uid))
  if(g.legacy){Hospital.validate(g.legacy);return}
  check(typeof g.id==='string'&&(g.id.startsWith('w')?Hospital.wiki[Number(g.id.slice(1))-1]:Hospital.packs.some(p=>'p'+p[1]===g.id)))
  check(Array.isArray(g.bands)&&(!g.parts||Array.isArray(g.parts)))
  for(const r of refs(g))check(safe(r.key)&&typeof r.name==='string')
  if(g.ready)Guide.valid(g)
 }
 function local(){
  const rows=[...Guide.read(),...Hospital.read().map(a=>({uid:'legacy-'+encodeURIComponent(a[0]).replaceAll('%','_'),legacy:a}))]
  rows.forEach(validate)
  check(new Set(rows.map(g=>g.uid)).size===rows.length,'Trùng mã phiếu thuốc trên thiết bị.')
  return rows
 }
 const shared=()=>JSON.parse(localStorage.getItem(S)||'[]')
 const base64=b=>{let s='';for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s)}
 const un64=s=>Uint8Array.from(atob(s),v=>v.charCodeAt(0))
 async function file(key){
  const b=await Guide.files('get',key)
  check(b instanceof Blob,'Thiếu ảnh hoặc PDF trên thiết bị. Hãy kiểm tra lại phiếu thuốc.')
  return b
 }
 async function verify(blob,type,sha){
  check(type==='application/pdf'||types.test(type))
  const bytes=new Uint8Array(await blob.arrayBuffer())
  check(await hash(bytes)===sha)
  if(type==='application/pdf')check(dec.decode(bytes.slice(0,5))==='%PDF-')
  else {const img=new Image(),url=URL.createObjectURL(blob);try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}}
 }
 // Filenames are local references only. Never overwrite a pre-existing attachment.
 async function install(rows,team,blobs,start,baseKey,base,incoming){
  const added=[],old=new Map(),remap=new Map()
  try{
   for(const [key,b] of blobs){
    const existing=await Guide.files('get',key)
    if(existing&&await hash(await existing.arrayBuffer())===await hash(await b.arrayBuffer()))continue
    const target=existing?'img-'+crypto.randomUUID():key
    await Guide.files('put',target,b);added.push(target);remap.set(key,target)
   }
   for(const g of incoming)for(const r of refs(g))if(remap.has(r.key))r.key=remap.get(r.key)
   check(stamp()===start,'Thư viện vừa thay đổi. Hãy thử lại.')
   const values=[[P,rows.filter(g=>!g.legacy)],[L,rows.filter(g=>g.legacy).map(g=>g.legacy)],[S,team]]
   if(baseKey)values.push([baseKey,base],[P+'.lastStore',baseKey.slice((P+'.anchor.').length)])
   for(const [k,v] of values){old.set(k,localStorage.getItem(k));localStorage.setItem(k,J(v))}
  }catch(e){
   for(const [k,v] of [...old].reverse())v===null?localStorage.removeItem(k):localStorage.setItem(k,v)
   for(const k of added)await Guide.files('delete',k).catch(()=>{})
   throw e
  }
 }
 const entries=lib=>[...(lib?.mine||[]),...(lib?.team||[])]
 const ids=lib=>entries(lib).flatMap(r=>[...r.parts,...r.files.flatMap(f=>f.parts)])
 const noteIDs=d=>d.book?.media===5?d.book.images.flatMap(i=>i.parts):[]
 async function snapshot(rows,store,pieces){
  const records=[],cache=new Map()
  async function split(bytes,sha){
   const parts=[]
   for(let i=0;i<bytes.length;i+=3150000){
    const id=await digest(['library73',store,sha,i])
    parts.push(id);pieces.set(id,bytes.subarray(i,i+3150000))
   }
   return parts
  }
  for(const g of rows){
   validate(g)
   const bytes=enc.encode(J(g)),sha=await hash(bytes),files=[]
   for(const r of refs(g)){
    if(!cache.has(r.key)){
     const b=await file(r.key),raw=new Uint8Array(await b.arrayBuffer()),sum=await hash(raw)
     cache.set(r.key,{key:r.key,sha:sum,type:b.type,parts:await split(raw,sum)})
    }
    files.push(cache.get(r.key))
   }
   records.push({uid:g.uid,sha,parts:await split(bytes,sha),files})
  }
  return records
 }
 async function send(request,out,k,pieces,guard,stat){
  const rev=out.rev
  if(!pieces.size)return
  const missing=(await request('missing',{rev,ids:[...pieces.keys()]})).missing
  let i=0
  for(const id of missing){
   guard();stat('Đang gửi phần thay đổi của thư viện · '+(++i)+' / '+missing.length)
   await request('putImage',{rev,id,data:await vault.encrypt(k,base64(pieces.get(id)))})
  }
 }
 async function root(request,out,k){
  check(out.media===5,'Thư viện cần Apps Script UniEase v5 trở lên.')
  if(!out.rev)return {notes:[],pins:[],tasks:[]}
  const pull=await request('pull')
  check(pull.rev===out.rev,'Drive vừa thay đổi. Hãy thử lại.')
  const d=await vault.decrypt(k,pull.data)
  check(Array.isArray(d.notes)&&(!d.drug73||d.drug73.version===1))
  return d
 }
 async function prepare(request,out,k,d,stat){
  const start=stamp(),rows=local(),pieces=new Map(),blobs=new Map(),store=out.store
  const baseKey=P+'.anchor.'+store,base=new Map(JSON.parse(localStorage.getItem(baseKey)||'[]'))
  const remote=d.drug73||{version:1,mine:[],team:[]}
  const mine=await snapshot(rows,store,pieces),byID=new Map(rows.map(g=>[g.uid,g]))
  if(localStorage.getItem(P)===null)for(const id of base.keys())if(!id.startsWith('legacy-'))base.delete(id)
  if(localStorage.getItem(L)===null)for(const id of base.keys())if(id.startsWith('legacy-'))base.delete(id)
  const a=new Map(mine.map(r=>[r.uid,r])),b=new Map(remote.mine.map(r=>[r.uid,r]))
  check(b.size===remote.mine.length)
  const other=JSON.parse(localStorage.getItem(P+'.lastStore')||'null')
  check(!other||other===store||!rows.length,'Thư viện trên trình duyệt này đã đồng bộ với kho khác. Dùng đúng mã hoặc hồ sơ trình duyệt riêng để tránh trộn dữ liệu.')
  const guard=()=>check(start===stamp(),'Thư viện vừa thay đổi. Hãy đồng bộ lại.')
  let n=0
  async function bytes(r){
   const list=[]
   for(const id of r.parts){
    let v=pieces.get(id)
    if(!v){
     stat('Đang nhận dữ liệu thư viện · '+(++n))
     const item=await request('getImage',{rev:out.rev,id})
     v=un64(await vault.decrypt(k,item.data))
    }
    list.push(v)
   }
   const raw=new Uint8Array(await new Blob(list).arrayBuffer())
   check(await hash(raw)===r.sha)
   return raw
  }
  async function read(r,common=false){
   const g=JSON.parse(dec.decode(await bytes(r)))
   validate(g);check(g.uid===r.uid&&(!common||g.ready&&!g.legacy))
   const links=refs(g);check(links.length===r.files.length)
   for(const [i,link] of links.entries()){
    const f=r.files[i]
    check(f.key===link.key&&(link===g.pdf?f.type==='application/pdf':types.test(f.type)))
    if(common)link.key='shared-'+f.sha
    if(blobs.has(link.key))continue
    const old=await Guide.files('get',link.key)
    if(old&&await hash(await old.arrayBuffer())===f.sha)continue
    const blob=new Blob([await bytes(f)],{type:f.type})
    await verify(blob,f.type,f.sha);blobs.set(link.key,blob)
   }
   incoming.push(g)
   return g
  }
  const result=[],manifest=[],team=[],incoming=[]
  let conflicts=0,removed=0
  for(const uid of new Set([...a.keys(),...b.keys()])){
   const l=a.get(uid),r=b.get(uid),prev=base.get(uid)
   if(l?.sha===r?.sha||r?.sha===prev){
    if(l){result.push(byID.get(uid));manifest.push(l)}else removed++
   }else if(l?.sha===prev){
    if(r){result.push(await read(r));manifest.push(r)}else removed++
   }else{
    conflicts++
    if(r){result.push(await read(r));manifest.push(r)}
    if(l){
     const copy=structuredClone(byID.get(uid))
     check(!copy.legacy,'Trùng mã thuốc cũ. Hãy sao lưu ZIP và đối chiếu.')
     copy.uid=crypto.randomUUID();copy.ready=false;copy.brand=(copy.brand||'')+' · Cần đối chiếu'
     result.push(copy);manifest.push(...await snapshot([copy],store,pieces))
    }
   }
  }
  for(const r of remote.team)team.push(await read(r,true))
  const lib={...remote,mine:manifest}
  const live=new Set(ids(lib))
  for(const id of pieces.keys())if(!live.has(id))pieces.delete(id)
  guard()
  return {lib,guard,changed:J(lib)!==J(remote),info:result.length+' phiếu cá nhân, '+team.length+' phiếu dùng chung.'+(removed?' Gỡ '+removed+' phiếu đã xóa trên một thiết bị.':'')+(conflicts?' Có '+conflicts+' xung đột. Giữ bản Drive và đưa bản máy còn lại vào nháp.':''),
    upload:()=>send(request,out,k,pieces,guard,stat),
    commit:()=>install(result,team,blobs,start,baseKey,manifest.map(r=>[r.uid,r.sha]),incoming)}
 }
 async function pushRoot(request,out,k,d){
  return request('push',{rev:out.rev,data:await vault.encrypt(k,d),ids:[...new Set([...noteIDs(d),...ids(d.drug73)])]})
 }
 async function publish(request,k,rows,stat){
  const out=await request('status'),d=await root(request,out,k),pieces=new Map()
  const team=await snapshot(rows,out.store,pieces)
  const lib=d.drug73||{version:1,mine:[],team:[]}
  if(J(team)===J(lib.team))return
  await send(request,out,k,pieces,()=>{},stat)
  await pushRoot(request,out,k,{...d,drug73:{...lib,team}})
 }
 async function zip(mine=local(),team=[...shared(),...cache().rows]){
  const w=archives.writer('UniEase.drugs'),files=[],seen=new Set()
  for(const g of [...mine,...team])for(const ref of refs(g)){
   if(seen.has(ref.key))continue
   const b=await file(ref.key),path='files/'+files.length+(b.type==='application/pdf'?'.pdf':'.'+b.type.slice(6))
   await w.add(path,new Uint8Array(await b.arrayBuffer()))
   files.push({key:ref.key,path,type:b.type});seen.add(ref.key)
  }
  await w.add('library.json',{version:1,created:new Date().toISOString(),mine,team,files})
  return w.finish()
 }
 async function restore(input,confirm){
  const start=stamp(),mine=local(),team=shared(),blobs=new Map()
  const {read,entries}=await archives.parse(input,'UniEase.drugs')
  const d=read('library.json')
  check(d.version===1&&Array.isArray(d.files)&&Array.isArray(d.mine)&&Array.isArray(d.team))
  const files=new Map(d.files.map(f=>[f.key,f]))
  const additions=[];let count=0,conflicts=0
  for(const [rows,incoming,common] of [[mine,d.mine,false],[team,d.team,true]]){
   for(const g of incoming){
    validate(g)
    const old=rows.find(a=>a.uid===g.uid)
    if(old&&J(old)!==J(g)){
     if(common||g.legacy){conflicts++;continue}
     g.uid=crypto.randomUUID();g.ready=false;g.brand=(g.brand||'')+' · Từ ZIP';conflicts++
    }
    for(const r of refs(g)){
     const f=files.get(r.key)
     check(f&&entries.has(f.path)&&(r===g.pdf?f.type==='application/pdf':types.test(f.type)))
     const raw=entries.get(f.path),blob=new Blob([raw],{type:f.type})
     await verify(blob,f.type,await hash(raw));blobs.set(r.key,blob)
    }
    if(!old||old.uid!==g.uid){rows.push(g);additions.push(g);count++}
   }
  }
  if(!await confirm('Thêm '+count+' phiếu, giữ các phiếu hiện có. '+(conflicts?conflicts+' xung đột. Bản cá nhân khác nội dung được thêm dưới dạng nháp, bản chung hoặc mã cũ trùng giữ bản máy. ':'')+'Chỉ khôi phục ZIP từ nguồn tin cậy.','Khôi phục thư viện'))return false
  await install(mine,team,blobs,start,null,null,additions)
  return true
 }
 function controls(host,stat,ask){
  const btn=(label,fn)=>{const b=Guide.add(host,'button',label);b.className='soft';b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){stat(e.message)}finally{b.disabled=false}}}
  btn('Xuất JSON',async()=>{await json76();stat('Đã tạo JSON gồm ảnh và PDF. Tệp không mã hóa.')})
  btn('Xuất ZIP',async()=>{
   stat('Đang tạo ZIP…')
   const blob=await zip()
   archives.save(blob,'Thu-vien-thuoc')
   const a=Guide.add(host,'a','Tải lại ZIP thư viện thuốc')
   a.download='UniEase-thu-vien-thuoc.zip';a.href=URL.createObjectURL(blob)
   setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},300000)
   stat('Đã tạo ZIP gồm phiếu, ảnh và PDF. Tệp không mã hóa.')
  })
  const input=Guide.add(host,'input','');input.type='file';input.accept='.zip';input.style.display='none'
  btn('Khôi phục thư viện từ ZIP',()=>input.click())
  input.onchange=async()=>{
   const f=input.files[0];input.value='';if(!f)return
   try{stat('Đang kiểm tra ZIP…');stat(await restore(f,ask)?'Đã khôi phục thư viện thuốc.':'Chưa khôi phục.')}catch(e){stat(e.message)}
  }
 }
 function manage(host,accounts,sendTo,run,notice){
  const box=Guide.add(host,'details','')
  Guide.add(box,'summary','Thư viện thuốc dùng chung')
  const list=local().filter(g=>g.ready&&!g.legacy)
  const choose=(items,title,fn)=>{
   const panel=Guide.add(box,'fieldset','');panel.style.cssText='max-height:220px;overflow:auto;min-width:0'
   Guide.add(panel,'legend',title)
   const checks=items.map(item=>{
    const label=Guide.add(panel,'label','');label.style.cssText='display:flex;align-items:center;gap:8px;min-height:44px'
    const ck=Guide.add(label,'input','');ck.type='checkbox';ck.style.cssText='width:18px;height:18px;flex:none'
    Guide.add(label,'span',fn(item))
    return ck
   })
   return ()=>items.filter((_,i)=>checks[i].checked)
  }
  Guide.add(box,'p','Chọn toàn bộ phiếu cần có trong bản chung mới. Bản này thay thế bản chung của từng người nhận và tính vào dung lượng của họ. Chỉ chia sẻ nội dung được phép, không kèm dữ liệu bệnh nhân.')
  const selected=choose(list,'Phiếu đã liên kết ('+list.length+')',g=>[Hospital.wiki[+g.id.slice(1)-1]&&g.id.startsWith('w')?Hospital.wiki[+g.id.slice(1)-1]:Hospital.packs.find(p=>'p'+p[1]===g.id)?.[0],g.brand,g.why].filter(Boolean).join(' · '))
  const users=choose(accounts,'Tài khoản có UE2 đã lưu',r=>r.name+' · '+r.id)
  Guide.add(box,'small','Nếu thiếu người nhận, lưu UE2 trong tài khoản bên dưới rồi tải lại danh sách.')
  for(const clear of [false,true]){
   const b=Guide.add(box,'button',clear?'Gỡ bản chung của người nhận':'Cập nhật bản dùng chung');b.className='soft'
   b.onclick=()=>run(async()=>{
    const rows=clear?[]:selected(),targets=users()
    check(targets.length&& (clear||rows.length),'Chọn tài khoản nhận và phiếu cần cập nhật.')
    if(!await notes.ask((clear?'Gỡ bản chung':'Thay bản chung bằng '+rows.length+' phiếu, gồm ảnh và PDF')+' cho '+targets.map(r=>r.name+' ('+r.id+')').join(', ')+'? Mỗi kho sẽ có một lần ghi nếu thay đổi.','Xác nhận')){notice.textContent='Chưa cập nhật.';return}
    const fail=[]
    for(const r of targets){
     notice.textContent='Đang cập nhật '+r.name
     try{await sendTo(r,rows)}catch(e){fail.push(r.name+' · '+e.message)}
    }
    notice.textContent='Hoàn tất '+(targets.length-fail.length)+' / '+targets.length+'. '+fail.join(' · ')
   })
  }
 }
 const pub=P+'.public76'
 const cache=()=>JSON.parse(localStorage.getItem(pub)||'{"version":0,"rows":[]}')
 async function refresh(meta,read,stat){
  const before=stamp(),raw=localStorage.getItem(pub),old=cache()
  check(meta.version>0,'Chưa có bản thư viện chung trên Drive.')
  if(meta.version===old.version)return 'Đã có bản mới nhất · v'+meta.version
  check(meta.version>old.version&&meta.count<=80&&meta.count>0)
  const chunks=[]
  for(let i=0;i<meta.count;i++){
   stat('Đang tải thư viện · '+(i+1)+' / '+meta.count)
   const x=await read('publicRead',{version:meta.version,i})
   check(x.version===meta.version)
   chunks.push(un64(x.piece))
  }
  const blob=new Blob(chunks)
  check(await hash(await blob.arrayBuffer())===meta.sha,'Tệp tải chưa đầy đủ. Giữ nguyên bản máy.')
  const {entries,read:json}=await archives.parse(blob,'UniEase.drugs'),d=json('library.json')
  check(d.version===1&&d.mine.length===0&&Array.isArray(d.team)&&new Set(d.team.map(g=>g.uid)).size===d.team.length)
  const map=new Map(d.files.map(f=>[f.key,f])),added=[],remap=new Map()
  try{
   for(const g of d.team){
    check(!g.legacy&&g.ready===true&&typeof g.id==='string'&&/^[wp]/.test(g.id))
    validate(g)
    check(!g.parts||g.parts.every(p=>p&&typeof p.title==='string'&&typeof p.body==='string'&&(!p.images||Array.isArray(p.images))))
    check(g.bands.every(b=>b&&typeof b.low==='string'&&typeof b.high==='string'))
    for(const f of ['brand',...Object.keys(Guide.labels)])check(g[f]==null||typeof g[f]==='string')
    for(const r of refs(g)){
     const f=map.get(r.key)
     check(f&&entries.has(f.path)&&(r===g.pdf?f.type==='application/pdf':types.test(f.type)))
     if(!remap.has(r.key)){
      const bytes=entries.get(f.path),b=new Blob([bytes],{type:f.type}),sha=await hash(bytes)
      await verify(b,f.type,sha)
      const id='public-'+sha
      if(!await Guide.files('get',id)){await Guide.files('put',id,b)}
      remap.set(r.key,id)
     }
     r.key=remap.get(r.key)
    }
   }
   check(before===stamp()&&raw===localStorage.getItem(pub),'Thư viện đã thay đổi. Hãy tải lại.')
   localStorage.setItem(pub,J({version:meta.version,time:meta.time,rows:d.team,published:old.published}))
  }catch(e){throw e}
  return 'Đã tải v'+meta.version+' · '+d.team.length+' biệt dược. Giữ nguyên phiếu riêng trên máy.'
 }
 async function publish76(meta,request,ask,stat,remove){
  const start=stamp(),raw=localStorage.getItem(pub),base=cache()
  const guard=()=>check(start===stamp()&&raw===localStorage.getItem(pub),'Dữ liệu vừa thay đổi. Vui lòng thử lại.')
  check(meta.version===base.version,'Có bản mới trên Drive. Hãy tải lại thư viện trước khi lưu.')
  const rows=new Map(base.rows.map(g=>[g.uid,g]))
  const published={...base.published},mine=[]
  if(!remove)for(const g of local().filter(g=>!g.legacy&&g.ready)){
   const signature=await digest(g)
   if(published[g.uid]===signature)continue
   published[g.uid]=signature
   mine.push(g)
  }
  if(remove)check(rows.delete(remove),'Không tìm thấy biệt dược trong bản chung.')
  else{
   check(mine.length,'Không có phiếu đã liên kết mới hoặc thay đổi để lưu.')
   for(const g of mine)rows.set(g.uid,g)
  }
  const team=[...rows.values()]
  const message=remove?'Xóa biệt dược này khỏi thư viện chung của mọi người?':'Công khai '+mine.length+' phiếu đã liên kết trên máy, gồm '+mine.flatMap(refs).length+' tệp ảnh/PDF. Ai cũng có thể đọc và tải về. Chỉ tiếp tục nếu bạn có quyền chia sẻ và đã loại bỏ thông tin riêng tư. Bản nháp không được gửi.'
  if(!await ask(message+' Sau khi lưu có '+team.length+' phiếu chung.',remove?'Xóa khỏi Drive':'Lưu công khai'))return 'Đã hủy.'
  guard()
  stat('Đang đóng gói thư viện…')
  const blob=await zip([],team),size=3000000,count=Math.ceil(blob.size/size)
  check(count<=80,'Bản chung vượt 240 MB.')
  const sha=await hash(await blob.arrayBuffer()),version=base.version
  guard()
  const {job}=await request('publicBegin',{version,count,sha})
  for(let i=0;i<count;i++){
   guard();stat('Đang gửi thư viện · '+(i+1)+' / '+count)
   const piece=base64(new Uint8Array(await blob.slice(i*size,(i+1)*size).arrayBuffer()))
   await request('publicPart',{job,version,i,piece})
  }
  guard()
  const saved=await request('publicCommit',{version,job})
  guard()
  localStorage.setItem(pub,J({version:saved.version,time:saved.time,rows:team,published}))
  return 'Đã lưu bản chung v'+saved.version+' · '+team.length+' biệt dược.'
 }
 async function json76(){
  const mine=local(),team=[...shared(),...cache().rows],files=[]
  for(const key of new Set([...mine,...team].flatMap(refs).map(r=>r.key))){
   const b=await file(key)
   files.push({key,type:b.type,base64:base64(new Uint8Array(await b.arrayBuffer()))})
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([J({version:1,mine,team,files})],{type:'application/json'}))
  a.download='UniEase-thu-vien-thuoc.json';document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 return {cache,refresh,publish76,ids,root,prepare,pushRoot,publish,controls,manage,zip,restore}
})()
