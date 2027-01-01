const notes=(()=>{
 let session='',editing=false,busy=false
 const key='uniease1',before='uniease.beforeRestore'
 const read=()=>JSON.parse(localStorage.getItem(key)||'null')||data
 const stat=s=>{const el=$('#nMsg');if(el){el.toggleAttribute('data-success',String(s).startsWith('Đã đồng bộ ·'));el.textContent=s;if(s&&!panel.hidden)el.scrollIntoView?.({block:'nearest'})}}
 function page(content){
   show(0,'<div id="noteArea">'+content+'<div role="status" id="nMsg"></div></div>')
   modal.scrollTop=0
 }
 // Keep the confirmation outside #panel: the form is inert during a transfer.
 function ask(message,action){
   if($('#noteConfirm'))return Promise.resolve(false)
   return new Promise(resolve=>{
     const card=document.createElement('div')
     card.id='noteConfirm'
     card.setAttribute('role','group')
     card.setAttribute('aria-labelledby','confirmMessage')
     card.innerHTML='<p id="confirmMessage"></p><button class="primary" id="noteAccept"></button><button class="soft" id="noteCancel">Quay lại</button>'
     card.querySelector('p').textContent=message
     const yes=card.querySelector('#noteAccept'),no=card.querySelector('#noteCancel')
     yes.textContent=action
     const prev=document.activeElement,scroll=modal.scrollTop
     const star=$('#star'),disabled=star.disabled
     star.disabled=true
     panel.hidden=true
     modal.append(card)
     modal.scrollTop=0
     no.focus({preventScroll:true})
     const finish=value=>{
       modal.removeEventListener('close',cancel)
       card.remove()
       star.disabled=disabled
       panel.hidden=false
       modal.scrollTop=scroll
       if(!panel.inert&&prev?.isConnected)prev.focus({preventScroll:true})
       resolve(value)
     }
     const cancel=()=>finish(false)
     modal.addEventListener('close',cancel,{once:true})
     yes.onclick=()=>finish(true)
     no.onclick=cancel
   })
 }
 function canClose(){
   if($('#noteCancel')){$('#noteCancel').click();return false}
   if($('#archiveBox')?.inert)return false
   if(!$('#noteArea'))return true
   if(busy||editing){stat('Hãy lưu xong trước khi đóng.');return false}
   return true
 }
 $('#close').addEventListener('click',e=>{if(!canClose())e.stopImmediatePropagation()},true)
 modal.addEventListener('cancel',e=>{if(!canClose())e.preventDefault()})
 modal.addEventListener('close',()=>{if($('#noteArea'))panel.querySelectorAll('input[type=password]').forEach(f=>f.value='')})
 window.addEventListener('beforeunload',e=>{if(editing||busy){e.preventDefault();e.returnValue=true}})
 function valid(d){
   return d&&Array.isArray(d.notes)&&d.notes.every(n=>typeof n==='string')&&
   Array.isArray(d.tasks)&&d.tasks.every(t=>t&&typeof t.text==='string'&&typeof t.done==='boolean')&&
   Array.isArray(d.pins)&&d.pins.every(i=>Number.isInteger(i)&&i>=0&&i<names.length)&&
   (d.dark===undefined||typeof d.dark==='boolean')
 }
 const summary=d=>d.notes.length+' ghi chú · '+d.tasks.length+' công việc · '+d.pins.length+' mục ghim'
 async function apply(d){
   if(!valid(d))throw Error('Dữ liệu không hợp lệ.')
   cleanPins(d)
   await (await loadBook()).replaceAll(d)
   localStorage.setItem(before,'idb')
   for(const k of Object.keys(data))delete data[k]
   Object.assign(data,read());appearance52();render()
 }
 const errors={EXPIRED:'Phiên Drive đã hết hạn hoặc đã bị thu hồi. Đăng nhập lại để tiếp tục.',QUOTA:'Vượt hạn mức kho. Hãy liên hệ quản trị viên để tăng dung lượng.',UPGRADE:'Hãy tải lại UniEase để dùng phiên bản mới.',TAKEN:'Mã đã được sử dụng. Hãy chọn mã khác.',WAIT:'Quá nhiều lần nhập sai. Vui lòng thử lại sau một phút.', LOCKED:'Kho đã khóa. Liên hệ người quản trị.',TOKEN:'Token không đúng hoặc đã bị thu hồi.',EMPTY:'Kho chưa có bản sao. Hãy đồng bộ từ máy gốc.',MISSING:'Bản mới nhất hoặc thư mục đã bị xóa trên Drive.',CONFLICT:'Drive vừa nhận bản mới từ máy khác. Hãy tải và kiểm tra trước khi gửi lại.',BUSY:'Kho đang bận. Vui lòng thử lại.',DATA:'Dữ liệu không hợp lệ.',SIZE:'Dữ liệu vượt giới hạn 5 MB.',SERVER:'Script gặp lỗi. Kiểm tra quyền Drive và thư mục lưu.'}
 function warning(o){
   if(o.media!==5)return ''
   const pct=o.used*100/(o.quotaMB*1e6)
   const level=[100,90,80].find(n=>pct>=n)
   return level?'Cảnh báo '+level+'% · '+(level===100?'Kho đã đầy. Hãy xuất ZIP và liên hệ quản trị viên.':'Kho sắp đầy. Hãy sao lưu ZIP trên thiết bị.'):''
 }
 const usage=o=>o.media===5?' · '+(o.used/1e6).toLocaleString('vi-VN',{maximumFractionDigits:3})+' / '+o.quotaMB+' MB'+(warning(o)?' · '+warning(o):''):' · Script cũ (5 MB)'
 async function partId(store,id,i){
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(store+'/'+id+'/'+i))
   return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
 }
 async function sendPack(request,out,k,pack,guard){
   if(out.media!==5){
     const data=await vault.encrypt(k,pack).catch(e=>{if(e.message.includes('5 MB'))throw Error('Kho dùng script cũ, tối đa 5 MB. Cần cập nhật UniEase-v5.gs để tách ảnh.');throw e})
     guard()
     return request('push',{rev:out.rev,data})
   }
   const parts=new Map(),images=[],rev=out.rev
   for(const im of pack.book.images){
     const ids=[]
     for(let pos=0;pos<im.src.length;pos+=4400000){
       const id=await partId(out.store,im.id,ids.length)
       ids.push(id);parts.set(id,im.src.slice(pos,pos+4400000))
     }
     images.push({id:im.id,parts:ids})
   }
   const data=await vault.encrypt(k,{...pack,book:{...pack.book,images,media:5}})
   const ids=[...new Set([...parts.keys(),...Library73.ids(pack.drug73)])]
   if(ids.length){
     const check=await request('missing',{rev,ids:[...parts.keys()]})
     const cost=check.missing.reduce((sum,id)=>sum+4*Math.ceil((parts.get(id).length+18)/3)+42,0)
     if(check.used+cost>check.quotaMB*1e6)throw Error(errors.QUOTA+usage(check))
     let n=0
     for(const id of check.missing){
       guard()
       stat('Đang gửi tệp · '+(++n)+' / '+check.missing.length)
       await request('putImage',{rev,id,data:await vault.encrypt(k,parts.get(id))})
     }
   }
   guard()
   stat('Đang lưu ghi chú…')
   return request('push',{rev,data,ids})
 }
 async function receivePack(request,out,k,api){
   const d=await vault.decrypt(k,out.data)
   if(d.book?.media!==5)return d
   const available=new Map()
   try{for(const im of (await api.complete()).book.images)available.set(im.id,im.src)}catch{}
   const images=[]
   for(const im of d.book.images){
     let src=available.get(im.id)
     if(!src){
       stat('Đang tải tệp · '+(images.length+1)+' / '+d.book.images.length)
       src=''
       for(const id of im.parts){
         const item=await request('getImage',{id,rev:out.rev})
         const piece=await vault.decrypt(k,item.data)
         if(typeof piece!=='string')throw Error(errors.DATA)
         src+=piece
       }
     }
     images.push({id:im.id,src})
   }
   delete d.book.media
   d.book.images=images
   return d
 }
 const serviceId='AKfycbxBGSH8XyZimdkSwhguzDMLN8kSiFUkKlXYoBsDo7zUyidMLBnq7_h0AqKVQeShC1Td6g'
 const originalToken=/^UE2\.([\w-]{20,256})\.([a-f0-9]{64})\.([a-f0-9]{64})$/
 // Local shortcuts use a non-exportable browser key, never a short server password.
 const device=(()=>{
   async function access(value){
     const db=await new Promise((ok,no)=>{
       const r=indexedDB.open('UniEaseQuick',1)
       r.onupgradeneeded=()=>r.result.createObjectStore('device')
       r.onsuccess=()=>ok(r.result)
       r.onerror=()=>no(r.error)
     })
     try{return await new Promise((ok,no)=>{
       const tx=db.transaction('device',value===undefined?'readonly':'readwrite')
       const st=tx.objectStore('device')
       const req=value===undefined?st.get(serviceId):value===null?st.delete(serviceId):st.put(value,serviceId)
       tx.oncomplete=()=>ok(req.result)
       tx.onabort=()=>no(tx.error)
     })}finally{db.close()}
   }
   const aad=code=>new TextEncoder().encode('UniEase-short/'+code.normalize('NFC'))
   async function save(code,token){
     const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
     const iv=crypto.getRandomValues(new Uint8Array(12))
     const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(code)},key,new TextEncoder().encode(token))
     await access({key,iv,cipher})
   }
   async function unlock(code){
     const item=await access()
     if(!item)throw Error('Hãy chuyển mã trên đúng trình duyệt cũ hoặc dùng phần khôi phục.')
     try{
       const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:item.iv,additionalData:aad(code)},item.key,item.cipher)
       const m=new TextDecoder().decode(raw).match(originalToken)
       if(!m||m[1]!==serviceId)throw Error()
       return m
     }catch{throw Error('Mã nhanh không đúng trên trình duyệt này.')}
   }
   return {save,unlock,clear:()=>access(null),exists:async()=>!!await access()}
 })()
 async function derive(code){
   const value=code.normalize('NFC')
   if(/^U[AE][0-9]\./i.test(value)||/^https?:/i.test(value))throw Error('Không dùng mã quản trị, token hoặc URL làm mã cá nhân.')
   if(value!==value.trim())throw Error('Bỏ khoảng trắng ở đầu và cuối mã.')
   if(!value)throw Error('Nhập mã cá nhân.')
   const enc=new TextEncoder()
   const key=await crypto.subtle.importKey('raw',enc.encode(value),'PBKDF2',false,['deriveBits'])
   const options={name:'PBKDF2',salt:enc.encode('UniEase-v3/'+serviceId),iterations:600000,hash:'SHA-256'}
   const bits=new Uint8Array(await crypto.subtle.deriveBits(options,key,512))
   const str=Array.from(bits,b=>b.toString(16).padStart(2,'0')).join('')
   return [null,serviceId,str.slice(0,64),str.slice(64)]
 }
 async function call(m,action,extra={},via=false){
   const res=await fetch('https://script.google.com/macros/s/'+m[1]+'/exec',{
     method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'follow',signal:AbortSignal.timeout(45000),
     headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action,token:m[2],via,...extra})})
   if(!res.ok)throw Error('Không truy cập được script. Kiểm tra quyền Bất kỳ ai.')
   const out=await res.json()
   if(!out.ok){
     if(via&&out.code==='TOKEN')throw Object.assign(Error('Máy chủ chưa nhận mã cá nhân này. Kiểm tra mã hoặc chuyển mã nhanh cũ.'),{code:'TOKEN'})
     throw Error(errors[out.code]||'Phản hồi không hợp lệ.')
   }
   if(!Number.isSafeInteger(out.rev)||out.rev<0||!/^[-\w]{10}$/.test(out.store))throw Error('Không đúng kho UniEase.')
   return out
 }
 function setupCode(recovery=false,localCode=''){
   page(`<div class="row"><button class="link" id="backDrive">‹ Drive</button><strong>${recovery?'Thiết lập hoặc khôi phục':'Chuyển mã cũ'}</strong></div>
   ${recovery?'':'<small>Thực hiện một lần trên trình duyệt đã lưu mã nhanh. Để trống hai ô mã mới nếu muốn dùng lại mã cũ.</small>'}
   <input id="baseCode" type="password" placeholder="${recovery?'UE2 gốc của kho':'Mã nhanh trên máy này'}" autocomplete="off" autocapitalize="off">
   <input id="pass1" type="password" placeholder="Mã cá nhân mới" autocomplete="new-password" autocapitalize="off">
   <input id="pass2" type="password" placeholder="Nhập lại mã mới" autocomplete="new-password" autocapitalize="off">
   <small>Nên dùng một cụm từ riêng từ 15 ký tự. Ai biết mã đều có thể đọc và thay đổi kho.</small>
   <button id="bind" class="primary">Kích hoạt trên mọi thiết bị</button>
   ${recovery?'':'<button class="link" id="recover">Thiết lập lần đầu hoặc khôi phục</button>'}`)
   if(!recovery&&localCode)$('#baseCode').value=localCode
   $('#backDrive').onclick=drive
   if(!recovery)$('#recover').onclick=()=>setupCode(true)
   $('#bind').onclick=async()=>{
     if(busy)return
     const old=$('#baseCode').value
     const first=$('#pass1').value.normalize('NFC')
     if(first!==$('#pass2').value.normalize('NFC'))return stat('Hai lần nhập mã chưa khớp.')
     const pass=first||(!recovery?old:'')
     if(!pass.trim()||!old.trim())return stat('Vui lòng nhập đủ mã.')
     busy=true;panel.inert=true
     try{
       const base=recovery?old.replace(/\s/g,'').match(originalToken):await device.unlock(old)
       if(!base||base[1]!==serviceId)throw Error('Thông tin khôi phục chưa đúng kho.')
       const info=await call(base,'status')
       if(!info.supportsCode)throw Error('Kho chưa hỗ trợ mã cá nhân.')
       const warning=[...pass.normalize('NFC')].length<15?'Mã ngắn rất dễ đoán. Người đoán được có thể tải và sửa dữ liệu từ máy khác. Nên chọn cụm từ dài hơn.\n':''
       if(!await ask(warning+'Kích hoạt cho kho '+info.store+'? Mã liên thiết bị trước đây của kho này sẽ hết hiệu lực.','Kích hoạt'))return stat('Đã hủy.')
       const derived=await derive(pass)
       if(info.rev){
         const prev=await call(base,'pull')
         if(prev.rev!==info.rev||prev.store!==info.store)throw Error(errors.CONFLICT)
         if(!valid(await vault.decrypt(base[3],prev.data)))throw Error(errors.DATA)
       }
       const wrap=await vault.encrypt(derived[3],base[3])
       const result=await call(base,'bind',{auth:derived[2],wrap,rev:info.rev})
       if(result.store!==info.store)throw Error(errors.DATA)
       await startSession(derived,info.store)
       session='';drive();stat('Đã kích hoạt. Dùng mã cá nhân này trên các thiết bị khác.')
     }catch(e){stat(e.name==='Error'?e.message:'Chưa xác nhận được kết quả. Kiểm tra kết nối rồi thử đăng nhập.')}
     finally{busy=false;panel.inert=false}
   }
 }
 let auth=null,scope='notes'
 function openDrive(kind){scope=kind==='drugs'?'drugs':'notes';drive()}
 async function guest(action,extra={}){
  const r=await fetch('https://script.google.com/macros/s/'+serviceId+'/exec',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(45000),headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action,...extra})})
  const o=await r.json()
  if(!o.ok||!Number.isSafeInteger(o.version))throw Error(o.code==='CONFLICT'?errors.CONFLICT:'Chưa đọc được thư viện chung. Kiểm tra Apps Script v7.')
  return o
 }
 async function login(code){
  if(!code.trim()||/^U[AE]\d\./i.test(code.trim()))throw Error('Hãy nhập mã cá nhân, không nhập token.')
  try{return await startSession(await derive(code))}
  catch(error){
   if(error.code!=='TOKEN'||window.tempBook6)throw error
   let exists
   try{exists=await device.exists()}catch{throw Error('Máy chủ chưa nhận mã. Không đọc được bộ nhớ trình duyệt để kiểm tra mã nhanh cũ.')}
   if(!exists)throw Error('Máy chủ chưa nhận mã này. Trình duyệt hiện tại không có mã nhanh cũ cho kho này. Kiểm tra mã cá nhân, chuyển mã ở trình duyệt ban đầu hoặc khôi phục bằng UE2 gốc.')
   try{await device.unlock(code)}catch{throw Error('Máy chủ chưa nhận mã này. Có mã nhanh đã lưu tại đây nhưng không mở được bằng mã vừa nhập. Kiểm tra lại mã hoặc dùng UE2 gốc để khôi phục.')}
   if(await ask('Mã vừa nhập mở được mã nhanh cũ trên trình duyệt này. Mã chưa đăng nhập được qua máy chủ. Mở phần chuyển mã để dùng trên nhiều thiết bị? Bạn sẽ xác nhận riêng trước khi thay đổi mã của kho.','Mở chuyển mã')){
    setupCode(false,code)
    throw Error('Đã điền mã nhanh cũ. Có thể để trống hai ô mã mới để giữ mã hiện tại.')
   }
   throw Error('Chưa chuyển mã. Mã nhanh cũ vẫn còn trên trình duyệt này.')
  }
 }
 async function startSession(m,expected){
  let session8
  const request=(action,extra)=>call(m,action,{...extra,protocol:8,session8,kind:window.tempBook6?'shared':innerWidth<760?'mobile':'desktop'},true)
  const o=await request('unlock')
  session8=o.session8
  if(expected&&expected!==o.store)throw Error(errors.DATA)
  const k=await vault.decrypt(m[3],o.wrap)
  if(!/^[a-f0-9]{64}$/.test(k))throw Error(errors.DATA)
  auth={renew:()=>startSession(m,o.store),sessions:!!session8,proof:m[2],rev:o.rev,request,k,store:o.store,usage:usage(o)}
  return o
 }
 async function verify76(){
  const a=auth
  if(!a)throw Error('Vui lòng đăng nhập bằng mã cá nhân.')
  const o=await a.request('status').catch(e=>{if(!window.tempBook6&&(e.message===errors.LOCKED||e.message===errors.TOKEN))auth=null;throw e})
  if(a!==auth||a.store!==o.store)throw Error('Phiên đăng nhập đã thay đổi.')
  return o
 }
 async function noteTransfer(push,initial,merge=false){
  const o=initial||await verify76(),{request,k}=auth,api=await loadBook(),start=localStorage.getItem(key)
  const guard=()=>{if(localStorage.getItem(key)!==start)throw Error(errors.CONFLICT)}
  const info='Kho '+o.store+' · v'+o.rev+(o.time?' · '+new Date(o.time).toLocaleString('vi-VN'):'')
  if(push){
   const seen=localStorage.getItem('book6.rev.'+o.store)
   if(o.rev && (seen===null||Number(seen)!==o.rev) && !await ask('Máy này chưa đối chiếu với Drive v'+o.rev+'. Nên chọn Gộp từ Drive trước. Vẫn tiếp tục đến bước xác nhận ghi đè?', 'Tiếp tục'))return 'Chưa lưu.'
   const local=await api.complete()
   const old=o.rev&&o.media===5?await Library73.root(request,o,k):{pins:[],tasks:[]}
   if(!await ask(info+'\nLưu toàn bộ '+local.book.notes.length+' ghi chú (kể cả thùng rác) và '+local.book.images.length+' tệp trên máy thành bản mới nhất? Thay đổi chỉ có trên Drive sẽ không được gộp.','Lưu lên Drive'))return 'Chưa lưu.'
   guard()
   const result=await sendPack(request,o,k,{...old,profile7:api.profile7?.()??old.profile7,notes:local.notes,book:local.book},guard)
   auth.usage=usage(result)
   await api.anchor(local);api.recordDrive6(local.book)
   localStorage.setItem('book6.rev.'+o.store,result.rev)
   return 'Đã lưu ghi chú · v'+result.rev+usage(result)
  }
  if(!o.rev)throw Error('Chưa có bản ghi chú trên Drive.')
  const out=await request('pull')
  if(out.store!==o.store||out.rev!==o.rev)throw Error(errors.CONFLICT)
  const d=await receivePack(request,out,k,api)
  if(!valid(d)||(!d.book&&!d.notes.length))throw Error('Không tìm thấy bản ghi chú hợp lệ.')
  const book=await api.portable(d)
  guard()
  const localData=read()
  if(merge){
   const {stats,data:combined}=await api.mergeDrive({...read(),notes:d.notes,book})
   guard()
   if(!await ask(info+'\nThêm '+stats.added+' · Cập nhật '+stats.updated+' · Xóa '+stats.removed+' · Xung đột '+stats.conflicts+'. Gộp trên máy và giữ bản trước để hoàn tác?', 'Gộp trên máy'))return 'Chưa gộp.'
   guard()
   await apply(combined);api.recordDrive6(book);await api.receive7?.(d.profile7,true)
   localStorage.setItem('book6.rev.'+o.store,o.rev)
   return 'Đã gộp trên máy. Kiểm tra các bản xung đột trước khi lưu lên Drive.'
  }
  const fresh=initial&&!localData.book&&!localData.notes?.length&&!localStorage.getItem(before)
  if(!fresh&&!await ask(info+'\nTải '+book.notes.length+' ghi chú và '+book.images.length+' tệp để thay toàn bộ ghi chú, thư mục và thùng rác trên máy? Thay đổi chưa lưu lên Drive sẽ bị thay thế. Có thể hoàn tác lần tải này.','Thay toàn bộ ghi chú'))return 'Giữ nguyên ghi chú trên máy.'
  guard()
  await apply({...read(),notes:d.notes,book});api.recordDrive6(book);await api.receive7?.(d.profile7,false)
  localStorage.setItem('book6.rev.'+o.store,o.rev)
  return 'Đã thay ghi chú trên máy bằng bản v'+o.rev+'.'
 }
 function drive(){
  const drugs=scope==='drugs'
  page(`<div class="row"><button class="link" id="nHome">‹ ${drugs?'Thư viện thuốc':'Ghi chú'}</button><strong>Google Drive</strong></div>
  ${auth?'<div class="row"><strong id="who76"></strong><button class="link" id="logout76">Đăng xuất</button></div>':`
  <input id="ueToken" type="password" placeholder="Mã cá nhân" aria-label="Mã cá nhân" autocomplete="off" autocapitalize="off" enterkeyhint="go">
  ${drugs?'':'<button class="primary" id="quickPull">Đăng nhập và tải ghi chú</button>'}
  <button class="${drugs?'primary':'soft'}" id="login76">${drugs?'Đăng nhập':'Chỉ đăng nhập'}</button>
  <button class="link" id="setupCode">Chuyển mã cũ hoặc đặt mã</button>
  <small>Máy dùng chung nên mở cửa sổ riêng tư và đóng tất cả cửa sổ riêng tư khi xong. Đăng xuất vẫn giữ ghi chú trên máy.</small>`}
  <div class="box" id="desc76"></div>
  <button class="soft" id="pull">${drugs?'Tải lại thư viện chung':'Tải bản mới nhất về máy'}</button>
  <button class="primary" id="push">${drugs?'Lưu thư viện lên Drive':'Lưu tất cả ghi chú lên Drive'}</button>
  ${drugs?'<div id="files76"></div>':`<button class="link" id="exports76">Xuất tệp</button><button class="link" id="add76">Thêm từ JSON hoặc ZIP</button>${localStorage.getItem(before)?'<button class="link" id="undo">Hoàn tác thay ghi chú</button>':''}`}
  `)
  $('#title').textContent=drugs?'Thư viện thuốc':'Ghi chú'
  $('#desc76').textContent=drugs?'Bản chung v'+Library73.cache().version+' · Ai cũng có thể tải. Lưu sẽ công khai phiếu đã liên kết mới hoặc đã sửa, gồm cả ảnh và PDF.':'Kho riêng · Tải về sẽ thay toàn bộ ghi chú trên máy. Lưu lên sẽ tạo bản mới từ máy này.'
  $('#nHome').onclick=drugs?()=>{modal.close();openTool(21)}:()=>launchBook()
  if(window.tempBook6){
   if($('#setupCode'))$('#setupCode').hidden=true
   const small=$('#noteArea small');if(small)small.textContent='Phiên tạm · Dữ liệu chỉ ở bộ nhớ trong tab. Lưu lên Drive trước khi đóng hoặc tải lại.'
  }else if(!drugs){
   const temp=Guide.add($('#noteArea'),'button','Mở Sổ Tay trên máy dùng chung ↗')
   temp.className='link';temp.onclick=()=>window.open('./?session=temporary','_blank','noopener')
  }
  if(auth&&!drugs){
   const mix=Guide.add($('#noteArea'),'button','Gộp từ Drive · Giữ thay đổi trên máy')
   mix.className='soft';$('#pull').before(mix);mix.onclick=()=>run(()=>noteTransfer(false,null,true))
  }
  if(auth&&!window.tempBook6){
   const forget=Guide.add($('#noteArea'),'button','Quên mã nhanh trên máy này')
   forget.className='link'
   forget.onclick=()=>run(async()=>{
    if(!await device.exists())return 'Máy chưa lưu mã nhanh.'
    if(!await ask('Gỡ mã nhanh khỏi trình duyệt này? Mã liên thiết bị vẫn dùng được.','Gỡ mã nhanh'))return 'Đã hủy.'
    await device.clear();return 'Đã gỡ mã nhanh.'
   })
  }
  $('#push').disabled=!auth;$('#pull').disabled=!drugs&&!auth
  $('#pull').hidden=!drugs&&!auth;$('#push').hidden=!auth;$('#desc76').hidden=!auth&&!drugs
  const run=async fn=>{
   if(busy)return
   busy=true;panel.inert=true;stat('Đang kết nối…')
   try{const message=await fn();drive();stat(message)}
   catch(e){if([errors.EXPIRED,errors.TOKEN,errors.LOCKED].includes(e.message)){if(!window.tempBook6)auth=null;else if(auth)auth.expired=true;drive()}stat(e.name==='TypeError'||e.name==='TimeoutError'?'Chưa xác nhận được kết quả. Kiểm tra mạng và phiên bản Drive trước khi thử lại.':e.message)}
   finally{panel.inert=false;busy=false}
  }
  if(!auth){
   $('#setupCode').onclick=()=>setupCode(false)
   if(!window.tempBook6){
    const setup=$('#setupCode')
    device.exists().then(ok=>{
     if(!setup.isConnected)return
     if(ok)setup.textContent='Chuyển mã nhanh đã lưu trên máy này'
     else{
      const recover=Guide.add($('#noteArea'),'button','Khôi phục bằng UE2 gốc')
      recover.className='link';recover.onclick=()=>setupCode(true);setup.after(recover)
     }
    }).catch(()=>{})
   }
   if(!drugs)$('#quickPull').onclick=()=>run(async()=>{
     const o=await login($('#ueToken').value)
     drive()
     if(!o.rev)return 'Đã đăng nhập. Kho chưa có ghi chú trên Drive.'
     stat('Đang tải ghi chú…')
     return noteTransfer(false,o)
   })
   $('#login76').onclick=()=>run(async()=>{await login($('#ueToken').value);return 'Đã đăng nhập trong tab này.'})
   $('#ueToken').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$(drugs?'#login76':'#quickPull').click()}}
  }else{
   $('#who76').textContent='Kho '+auth.store+(drugs?'':auth.usage)
   if(auth.expired){
    const renew=Guide.add($('#noteArea'),'button','Đăng nhập lại để lưu phiên tạm')
    renew.className='primary'
    renew.onclick=async()=>{if(!await notes.resume6())return;run(async()=>{const o=await auth.renew();return 'Đã đăng nhập lại.'})}
   }
   if(auth.sessions){
    const btn=Guide.add($('#noteArea'),'button','Phiên Drive đang mở')
    btn.className='link'
    const list=Guide.add($('#noteArea'),'div','')
    btn.onclick=async()=>{
     btn.disabled=true
     try{
      const result=await auth.request('sessions8')
      list.replaceChildren()
      Guide.add(list,'small','Phiên v8 hết hạn sau 24 giờ. Thu hồi ngắt yêu cầu Drive tiếp theo của phiên đó. Dữ liệu đã tải trên thiết bị vẫn còn.')
      for(const item of result.sessions){
       const row=Guide.add(list,'div','')
       const label=({mobile:'Di động',shared:'Máy dùng chung',desktop:'Máy tính'})[item.kind]||'Thiết bị'
       Guide.add(row,'p',label+' · '+new Date(item.start).toLocaleString('vi-VN')+(item.current?' · Phiên này':''))
       if(!item.current){
        const revoke=Guide.add(row,'button','Thu hồi')
        revoke.className='link';revoke.onclick=()=>run(async()=>{
         if(!await ask('Ngắt quyền đồng bộ Drive của phiên '+label+' đã chọn?', 'Thu hồi'))return 'Đã hủy.'
         await auth.request('revoke8',{remove:item.id});return 'Đã thu hồi phiên.'
        })
       }
      }
     }catch(e){stat(e.message)}finally{btn.disabled=false}
    }
   }
   $('#logout76').onclick=async()=>{
    if(read().book?.notes.some(n=>!n.anchor||JSON.parse(localStorage.getItem('so-tay:preferences:v1')||'{}').drive6?.[n.id]!==n.rev)&&!confirm('Có ghi chú chưa xác nhận lưu lên Drive. Vẫn đăng xuất?'))return
    if(window.tempBook6&&!confirm('Kết thúc và xóa toàn bộ phiên tạm trong tab?'))return
    if(auth?.sessions){
     const end=auth.request('logout8').catch(()=>{})
     if(window.tempBook6)await Promise.race([end,new Promise(resolve=>setTimeout(resolve,1800))])
    }
    if(window.tempBook6){window.ending6=true;location.replace('./?session=temporary');return}
    auth=null;session='';drive()}
  }
  if(drugs){
   Library73.controls($('#files76'),stat,ask)
   $('#pull').onclick=()=>run(async()=>Library73.refresh(await guest('publicInfo'),guest,stat))
   $('#push').onclick=()=>run(async()=>{await verify76();return Library73.publish76(await guest('publicInfo'),auth.request,ask,stat)})
  }else{
   $('#pull').onclick=()=>run(()=>noteTransfer(false))
   $('#push').onclick=()=>run(()=>noteTransfer(true))
   async function openFiles(importing){
    const api=await loadBook()
    await launchBook()
    if(bookShell.open)api.files76(importing)
   }
   $('#exports76').onclick=()=>openFiles(false).catch(e=>stat(e.message))
   $('#add76').onclick=()=>openFiles(true).catch(e=>stat(e.message))
   if($('#undo'))$('#undo').onclick=()=>run(async()=>{
    const d=localStorage.getItem(before)==='idb'?await (await loadBook()).undo():JSON.parse(localStorage.getItem(before))
    if(!valid(d))throw Error(errors.DATA)
    if(!await ask('Thay ghi chú hiện tại bằng bản trước lần thay gần nhất?','Hoàn tác'))return 'Đã hủy.'
    await apply({...read(),book:d.book,notes:d.notes})
    return 'Đã khôi phục ghi chú.'
   })
  }
 }
 window.hasLogin76=()=>!!auth
 window.publicInfo76=()=>guest('publicInfo')
 window.drugAccess76=async()=>{await verify76();return true}
 window.removePublic76=async(uid,label)=>{
  await verify76()
  if(busy)return false
  busy=true
  try{
   await Library73.publish76(await guest('publicInfo'),auth.request,async()=>true,()=>{},uid)
   return true
  }finally{busy=false}
 }
 window.addEventListener('storage',e=>{if(window.tempBook6)return;
   if(e.key!==key||!e.newValue)return
   if($('#nText')&&modal.open){stat('Dữ liệu đã đổi trên tab khác.');return}
   if(busy||$('#noteConfirm'))return
   const d=JSON.parse(e.newValue);if(!valid(d))return
   Object.assign(data,d);
 })
 async function publish73(code,rows,progress){
  const m=code.match(originalToken)
  if(!m||m[1]!==serviceId)throw Error('UE2 khác kho.')
  return Library73.publish((action,extra)=>call(m,action,extra),m[3],rows,progress)
 }
 return {hasSession6:()=>!!auth,resume6:async()=>{
   if(!auth)return true
   const d=document.createElement('dialog')
   d.innerHTML='<form><label>Mã cá nhân <input type="password" autocomplete="off" required></label><button>Mở khóa</button><small></small></form>'
   document.body.append(d);d.showModal()
   return new Promise(resolve=>{
    d.oncancel=()=>{d.remove();resolve(false)}
    d.querySelector('form').onsubmit=async e=>{e.preventDefault();const input=d.querySelector('input')
     try{if((await derive(input.value))[2]===auth.proof){d.remove();resolve(true);return}}catch{}
     input.value='';d.querySelector('small').textContent='Mã chưa đúng.'
    }
   })
 },open:launchBook,drive:openDrive,ask,publish73}
})()
