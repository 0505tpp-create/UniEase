const vault=(()=>{
 const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
 const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)))
 const raw=s=>Uint8Array.from(s.match(/../g),x=>parseInt(x,16))
 const key=s=>crypto.subtle.importKey('raw',raw(s),'AES-GCM',false,['encrypt','decrypt'])
 async function encrypt(k,data){
   const bytes=new TextEncoder().encode(JSON.stringify(data))
   if(bytes.length>5000000)throw Error('Dữ liệu vượt giới hạn 5 MB.')
   const iv=random(12)
   const b=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:raw(iv)},await key(k),bytes))
   let t=''
   for(let i=0;i<b.length;i+=16384)t+=String.fromCharCode(...b.subarray(i,i+16384))
   return {iv,box:btoa(t)}
 }
 async function decrypt(k,d){
   try{
     const b=Uint8Array.from(atob(d.box),c=>c.charCodeAt(0))
     const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw(d.iv)},await key(k),b)
     return JSON.parse(new TextDecoder().decode(plain))
   }catch{throw Error('Không thể giải mã. Kiểm tra token hoặc bản sao trên Drive.')}
 }
 const storageKey=(id,auth)=>'uniease.saved-token.'+auth[1]+'.'+id
 async function adminKey(auth,id){
   const bits=await crypto.subtle.importKey('raw',raw(auth[2]),'HKDF',false,['deriveBits'])
   const enc=new TextEncoder()
   return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:enc.encode(auth[1]),info:enc.encode('UniEase/admin/'+id)},bits,256)))
 }
 async function checkToken(code,id,auth){
   const p=code.split('.')
   if(p.length!==4||p[0]!=='UE2'||p[1]!==auth[1]||!p.slice(2).every(t=>/^[a-f0-9]{64}$/.test(t)))throw Error('Hãy nhập đúng token UE2 của dự án này.')
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p[2]))
   if(btoa(String.fromCharCode(...new Uint8Array(digest))).replaceAll('+','-').replaceAll('/','_').slice(0,10)!==id)throw Error('Token thuộc người khác. Không lưu.')
 }
 async function remember(code,id,auth){
   await checkToken(code,id,auth)
   const data=await encrypt(await adminKey(auth,id),code)
   localStorage.setItem(storageKey(id,auth),JSON.stringify(data))
 }
 function admin(){
   show(-1,`<div id="noteArea"><strong>Quản trị UniEase</strong>
   <input type="password" id="master" placeholder="Mã quản trị UA2.…" aria-label="Mã quản trị" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="notice">
   <small role="status" id="notice"></small>
   <button class="primary" id="access">Mở quản trị</button>

   <div id="users"></div></div>`)
   const field=$('#master'),users=$('#users'),notice=$('#notice'),access=$('#access')
   function parse(){
     const code=field.value.replace(/[\s\u200b-\u200d\ufeff]/g,'').replace(/^ADMIN[:=]/i,'').replace(/^["']|["']$/g,'')
     const fail=message=>({message})
     if(!code)return fail('Bạn chưa nhập mã ADMIN.')
     if(/^UE[12]\./.test(code))return fail('Đây là token người dùng. Hãy nhập mã quản trị UA2.')
     if(/^https?:|^AKfy/.test(code))return fail('Bạn đã nhập URL hoặc ID triển khai.')
     if(!code.startsWith('UA2.'))return fail('Mã chưa đúng. Mã quản trị bắt đầu bằng UA2.')
     const parts=code.split('.')
     if(parts.length!==3)return fail('Mã cần đủ 3 phần và 2 dấu chấm. Hãy sao chép lại toàn bộ ADMIN.')
     if(!/^[\w-]{20,256}$/.test(parts[1]))return fail('Phần mã triển khai ở giữa chưa hợp lệ. Sao chép lại ADMIN.')
     if(!/^[a-f0-9]{64}$/.test(parts[2]))return fail('Phần khóa cuối cần đúng 64 ký tự từ 0–9, a–f. Hiện có '+parts[2].length+' ký tự.')
     return {parts}
   }
   field.oninput=()=>{
     const {message}=parse()
     notice.textContent=message||'Đủ 3 phần. Bấm Mở quản trị để xác thực.'
     field.setAttribute('aria-invalid',String(!!message))
     notice.style.color=message?'var(--blue)':''
   }
   field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();access.click()}}
   let auth
   modal.addEventListener('close',()=>{auth=null;users.replaceChildren();field.value=''},{once:true})
   async function request(action,extra={}){
     if(!auth)throw Error('Vui lòng đăng nhập lại.')
     const r=await fetch('https://script.google.com/macros/s/'+auth[1]+'/exec',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({token:auth[2],action,...extra}),signal:AbortSignal.timeout(45000)})
     if(!r.ok)throw Error('Google trả lỗi HTTP '+r.status+'. Kiểm tra bản triển khai ứng dụng web và quyền truy cập.')
     const result=await r.json().catch(()=>{throw Error('Script không trả dữ liệu JSON. Kiểm tra quyền Bất kỳ ai và phiên bản đã triển khai.')})
     const reason={DEST:'Kiểm tra quyền ghi và chế độ riêng tư của thư mục đích.',COPY:'Bản sao chưa khớp. Kho gốc vẫn hoạt động.',MISSING:'Thiếu tệp trên Drive. Kiểm tra thùng rác.',STALE:'Kho đã thay đổi hoặc đã bị xóa. Hãy tải lại danh sách.',FOLDER:'Không chuyển được thư mục vào thùng rác. Tài khoản chưa bị xóa. Kiểm tra quyền Drive.',RECHECK:'Chưa xác nhận được kết quả. Hãy kiểm tra lại danh sách người dùng và thư mục trên Drive.'}
     if(!result.ok&&Object.hasOwn(reason,result.code))throw Error(reason[result.code])
     if(!result.ok)throw Error(result.code==='TOKEN'?'Script từ chối mã. Hãy lấy giá trị ADMIN hiện tại trong đúng dự án.':'Chưa thể xử lý yêu cầu. Hãy tải lại danh sách.')
     return result
   }
   async function run(fn){
     users.inert=access.disabled=field.readOnly=true;notice.textContent='Đang xử lý…'
     try{await fn()}catch(e){notice.textContent=e.name==='Error'?e.message:'Chưa kết nối được với script. Kiểm tra mạng và tải lại danh sách.'}
     finally{field.readOnly=false;users.inert=false;access.disabled=!!users.querySelector('#newKey textarea')}
   }
   async function list(){
     const out=await request('list')
     if(!auth||!Array.isArray(out.rows))throw Error('Mã quản trị không hợp lệ.')
     field.value='';field.hidden=true;access.textContent='Tải lại danh sách'
     users.innerHTML=`<div class="row"><input id="ownerName" aria-label="Tên người dùng" placeholder="Tên người dùng" maxlength="60"><button id="createKey" class="primary">Tạo token</button></div>
     <div id="newKey"></div><small>UE2 mới sẽ được lưu mã hóa trong trình duyệt này để ADMIN có thể xem lại. Chỉ tạo trên máy riêng. Giữ 1–30 bản mỗi kho. Khi gửi bản tiếp theo, các bản vượt giới hạn sẽ vào thùng rác Drive.</small>`
     users.querySelector('#createKey').onclick=()=>run(async()=>{
       const name=users.querySelector('#ownerName').value.trim()
       if(!name)throw Error('Hãy nhập tên người dùng.')
       const secret=random(32),code='UE2.'+auth[1]+'.'+secret+'.'+random(32)
       const out=await request('create',{name,auth:secret})
       if(!auth)return
       const box=users.querySelector('#newKey')
       box.innerHTML='<strong>Token UE2 mới</strong><small></small><textarea readonly rows="4" aria-label="Token mới"></textarea><button class="soft">Sao chép token</button><button class="link">Đã lưu, trở về danh sách</button>'
       box.querySelector('small').textContent=name+' · '+out.id+' · Cất token an toàn. Mất token sẽ không giải mã được bản sao.'
       box.querySelector('textarea').value=code
       box.querySelector('button').onclick=async()=>{try{await navigator.clipboard.writeText(code);notice.textContent='Đã sao chép.'}catch{box.querySelector('textarea').select();notice.textContent='Hãy chọn Sao chép.'}}
       box.querySelector('.link').onclick=()=>run(list)
       try{
         await remember(code,out.id,auth)
         box.querySelector('small').textContent+=' Đã lưu mã hóa tại đây. Đổi ADMIN hoặc xóa dữ liệu trình duyệt sẽ làm mất quyền xem lại.'
       }catch{box.querySelector('small').textContent+=' Không lưu được trên máy. Hãy sao chép ngay.'}
       users.querySelector('#createKey').disabled=access.disabled=true
       notice.textContent='Chỉ gửi cho đúng người dùng. Khi đã lưu, bạn có thể xem lại UE2 trong trình duyệt này.'
     })
     const volume=n=>(n/1e6).toLocaleString('vi-VN',{maximumFractionDigits:3})+' MB'
     const summary=document.createElement('section')
     summary.className='zipSummary'
     users.append(summary)
     const label=(box,text)=>{
       const el=document.createElement('small');el.textContent=text;box.append(el);return el
     }
     const button=(box,text,fn)=>{
       const b=document.createElement('button');b.className='soft';b.textContent=text;b.onclick=fn;box.append(b);return b
     }
     const capacity=out.rows.filter(r=>r.used!=null)
     if(out.media===5){
       const total=capacity.reduce((sum,r)=>sum+r.used,0)
       label(summary,out.rows.length+' tài khoản · Đã dùng '+volume(total)+' · '+capacity.filter(r=>r.used>=r.quotaMB*800000).length+' kho từ 80%'+(capacity.length!==out.rows.length?' · Có kho chưa đọc được':''))
     }
     async function download(rows,all){
       if(!await notes.ask('Lưu bản ZIP quản trị của '+rows.length+' kho đã đồng bộ? Gồm các phiên bản còn giữ, ảnh mã hóa và thông tin tài khoản. Cất ZIP và mã ADMIN hiện tại ở hai nơi riêng biệt.','Tạo ZIP quản trị'))return
       const w=archives.writer('UniEase.admin'),created=new Date().toISOString(),accounts=[]
       for(const r of rows){
         const source={id:r.id,stamp:r.stamp}
         notice.textContent='Đang đọc kho '+r.name
         const {record}=await request('archiveInfo',source)
         const base='accounts/'+r.id+'/'
         const key=await adminKey(auth,'archive/v1/'+r.id)
         await w.add(base+'account.enc',await encrypt(key,record))
         for(let i=0;i<record.ids.length;i++){
           notice.textContent=r.name+' · Đang sao lưu '+(i+1)+' / '+record.ids.length
           const {text,checksum}=await request('archiveFile',{...source,position:i})
           const b=new TextEncoder().encode(text)
           const h=new Uint8Array(await crypto.subtle.digest('SHA-256',b))
           if(btoa(String.fromCharCode(...h)).replaceAll('+','-').replaceAll('/','_').slice(0,40)!==checksum)throw Error('Kiểm tra bản tải không thành công. Hãy thử lại.')
           await w.add(base+i+'.enc',b)
         }
         accounts.push({id:r.id,files:record.ids.length,rev:r.rev})
       }
       const latest=(await request('list')).rows
       if((all&&latest.length!==rows.length)||rows.some(r=>!latest.some(x=>x.id===r.id&&x.stamp===r.stamp)))throw Error('Dữ liệu vừa thay đổi. Tạo lại ZIP để lấy bản nhất quán.')
       await w.add('metadata.json',{type:'UniEase.admin',version:1,created,accounts,scope:all?'system':'account',deployment:auth[1],format:'account.enc = AES-256-GCM of {key,row,index,ids}, HKDF-SHA256(admin secret hex decoded, salt=UTF8(deployment), info=UTF8(UniEase/admin/archive/v1/{id})). Numbered .enc files in ids order retain original user encryption. Keep ADMIN and original UE2 credentials separately.'})
       archives.save(await w.finish(),all?'He-thong':'Kho-'+rows[0].id)
       notice.textContent='Đã tạo ZIP quản trị · '+accounts.length+' kho. Kiểm tra tệp đã tải.'
     }
     if(out.drive?.max>0){
       const pct=100*out.drive.used/out.drive.max
       const level=[100,90,80].find(n=>pct>=n)
       label(summary,'Google Drive · '+volume(out.drive.used)+' / '+volume(out.drive.max)+(level?' · Cảnh báo '+level+'%':''))
     }
     if(out.archives===6){
       if(out.rows.length)button(summary,'Sao lưu toàn hệ thống (.zip)',()=>run(()=>download(out.rows,true)))
       label(summary,'Bản quản trị giữ dữ liệu mã hóa trên Drive. Không gồm ghi chú chưa đồng bộ, mã nhanh hay token trên máy.')
     }else label(summary,'Cập nhật UniEase-v6.gs để sao lưu và chuyển kho quản trị.')
     function storageTools(row,r){
       if(out.archives!==6)return
       const box=document.createElement('div');box.className='zipSummary';row.append(box)
       button(box,'Tải ZIP kho này',()=>run(()=>download([r],false)))
       const details=document.createElement('details'),title=document.createElement('summary')
       title.textContent='Chuyển kho lưu trữ';box.append(details);details.append(title)
       label(details,'Nhập thư mục Drive riêng tư mà script có quyền ghi. UniEase sao chép và kiểm tra từng tệp trước khi chuyển. Kho cũ vẫn chiếm dung lượng. Chuyển trong cùng Drive không tăng dung lượng Google.')
       const input=document.createElement('input')
       input.placeholder='Đường dẫn hoặc ID thư mục đích';input.setAttribute('aria-label',input.placeholder);details.append(input)
       button(details,'Kiểm tra và chuyển kho',()=>run(async()=>{
         const dest=input.value.trim(),id=dest.match(/\/folders\/([\w-]+)/)?.[1]||dest
         if(!/^[\w-]{10,180}$/.test(id))throw Error('Hãy nhập ID hoặc đường dẫn thư mục Drive.')
         if(!await notes.ask('Chuyển kho '+r.name+' sang thư mục '+id+'? Chỉ chọn nơi bạn tin cậy. Người có quyền truy cập thư mục có thể đọc các tệp đã mã hóa. Mã cá nhân vẫn giữ nguyên.','Xác nhận chuyển'))return
         let res
         do{
           res=await request('moveBatch',{id:r.id,stamp:r.stamp,destination:id})
           notice.textContent='Đã kiểm tra '+res.copied+' / '+res.total+' tệp · Giữ cửa sổ này mở.'
         }while(!res.done)
         await list()
         notice.textContent='Đã chuyển kho '+r.name+'. Bản gốc vẫn nằm trên Drive.'
       }))
     }
     for(const r of out.rows){
       const row=document.createElement('div');row.className='box'
       row.innerHTML='<strong></strong><small></small><label>Giữ số bản<input type="number" min="1" max="30" aria-label="Số bản giữ lại"></label><div class="row"><button class="soft">Lưu giới hạn</button><button class="link"></button></div>'
       row.querySelector('strong').textContent=r.name+(r.locked?' · Đã khóa':' · Hoạt động')
       row.querySelector('small').textContent=r.id+' · v'+r.rev+' · '+(r.time?new Date(r.time).toLocaleString('vi-VN'):'Chưa sao lưu')
       const limit=row.querySelector('input');limit.value=r.limit
       let quota
       if(out.media===5){
         const box=document.createElement('div')
         box.style.cssText='display:grid;gap:6px;margin:12px 0'
         box.innerHTML='<small></small><progress style="width:100%;accent-color:var(--blue)"></progress><label>Hạn mức kho (MB)<input type="number" min="1" max="1000000" step="1" inputmode="numeric" aria-label="Hạn mức kho (MB)"></label>'
         quota=box.querySelector('input');quota.value=r.quotaMB
         const bar=box.querySelector('progress')
         bar.max=r.quotaMB*1e6;bar.value=r.used||0;bar.hidden=r.used==null
         box.querySelector('small').textContent=r.used==null?'Không đọc được dung lượng':('Đã dùng '+(r.used/1e6).toLocaleString('vi-VN',{maximumFractionDigits:3})+' / '+r.quotaMB+' MB · Ảnh và các bản lưu')
         const level=[100,90,80].find(n=>r.used>=r.quotaMB*10000*n)
         if(level)label(box,'Cảnh báo '+level+'% · '+(level===100?'Đã đầy hoặc vượt hạn mức':'Sắp đầy'))
         row.insertBefore(box,row.querySelector('.row'))
       }
       const toggle=row.querySelector('.link');toggle.textContent=r.locked?'Mở khóa':'Khóa'
       const update=(locked,n)=>run(async()=>{
         if(!Number.isInteger(n)||n<1||n>30)throw Error('Chọn từ 1 đến 30 bản.')
         const quotaMB=quota&&locked===r.locked?Number(quota.value):undefined
         if(quota&&locked===r.locked&&(!Number.isInteger(quotaMB)||quotaMB<1||quotaMB>1000000))throw Error('Hạn mức từ 1 đến 1.000.000 MB, nhập số nguyên.')
         await request('update',{id:r.id,locked,limit:n,quotaMB});await list()
       })
       toggle.onclick=async()=>{if(await notes.ask(toggle.textContent+' kho của '+r.name+'?',toggle.textContent))update(!r.locked,r.limit)}
       row.querySelector('.soft').onclick=()=>update(r.locked,Number(limit.value))
       const savedKey=storageKey(r.id,auth)
       const area=document.createElement('div')
       area.className='tokenTools'
       row.append(area)
       let timeout
       function hide(){
         clearTimeout(timeout)
         area.innerHTML='<button class="soft viewToken"></button><small></small>'
         const exists=!!localStorage.getItem(savedKey)
         const show=area.querySelector('button')
         show.textContent=exists?'Xem UE2':'Lưu UE2 có sẵn'
         area.querySelector('small').textContent=exists?'Đã lưu mã hóa trong trình duyệt này.':'Chưa lưu UE2 trên trình duyệt này.'
         show.onclick=async()=>{
           const master=auth
           if(!master)return
           area.innerHTML='<textarea rows="3" aria-label="Token UE2" autocomplete="off" spellcheck="false" placeholder="Dán token UE2 gốc"></textarea><small role="status"></small><div class="row"><button class="soft tokenMain"></button><button class="link hideKey">Đóng</button></div>'
           const box=area.querySelector('textarea'),message=area.querySelector('small'),main=area.querySelector('.tokenMain')
           area.querySelector('.hideKey').onclick=hide
           box.readOnly=exists
           const clear=document.createElement('button')
           clear.textContent='Quên UE2 trên máy này'
           clear.onclick=async()=>{if(await notes.ask('Chỉ xóa bản lưu UE2 trong trình duyệt này? Token vẫn có hiệu lực.','Quên UE2')){localStorage.removeItem(savedKey);hide()}}
           if(exists){
             main.textContent='Sao chép UE2';main.disabled=true
             area.append(clear)
             try{
               const code=await decrypt(await adminKey(master,r.id),JSON.parse(localStorage.getItem(savedKey)))
               await checkToken(code,r.id,master)
               if(auth!==master||!box.isConnected)return
               box.value=code;main.disabled=false
               message.textContent='Tự ẩn sau 30 giây. Ai có UE2 có thể đọc và ghi dữ liệu.'
               timeout=setTimeout(hide,30000)
               main.onclick=async()=>{try{await navigator.clipboard.writeText(box.value);message.textContent='Đã sao chép UE2.'}catch{box.select();message.textContent='Hãy chọn Sao chép.'}}
             }catch{message.textContent='Không mở được bản lưu. Nếu ADMIN đã đổi, hãy quên bản này rồi nhập lại UE2 gốc.'}
           }else{
             message.textContent='Chỉ lưu trên máy riêng. Cần giữ bản dự phòng khi đổi ADMIN hoặc xóa dữ liệu trình duyệt.'
             main.textContent='Lưu UE2'
             main.onclick=async()=>{
               const code=box.value.replace(/\s/g,'')
               try{
                 await checkToken(code,r.id,master)
                 if(r.rev){
                   const parts=code.split('.')
                   const res=await fetch('https://script.google.com/macros/s/'+master[1]+'/exec',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:'pull',token:parts[2]}),signal:AbortSignal.timeout(45000)})
                   const result=await res.json()
                   if(!result.ok)throw Error('Không kiểm tra được kho. Hãy kiểm tra kết nối hoặc trạng thái khóa.')
                   await decrypt(parts[3],result.data)
                 }
                 if(auth!==master||!box.isConnected)return
                 await remember(code,r.id,master);hide()
               }catch(e){message.textContent=e.message}
             }
           }
         }
       }
       hide()
       const remove=document.createElement('button')
       remove.className='removeUser';remove.textContent='Xóa người dùng'
       remove.setAttribute('aria-label','Xóa người dùng '+r.name)
       row.append(remove)
       remove.onclick=()=>{
         if(!out.canDelete||!r.stamp){
           remove.textContent='Cần cập nhật UniEase-v4.gs trong Apps Script'
           return
         }
         const box=document.createElement('div')
         box.className='removeConfirm'
         box.innerHTML=`<strong></strong><small>Token UE2 và mã cá nhân sẽ mất hiệu lực. Không thể mở khóa lại. Bản trên thiết bị vẫn còn.</small>
          <label><input type="radio" name="mode" value="keep" checked>Giữ thư mục trên Drive</label>
          <label><input type="radio" name="mode" value="trash">Chuyển cả thư mục vào thùng rác Drive</label>
          <small class="consequence"></small>
          <div class="row"><button class="soft cancel">Hủy</button><button class="confirmDelete">Xác nhận xóa</button></div>
          <small role="alert"></small>`
         box.querySelector('strong').textContent='Xóa '+r.name+' · '+r.id+'?'
         const effect=box.querySelector('.consequence')
         const refreshEffect=()=>{effect.textContent=box.querySelector(':checked').value==='keep'?'Bản sao vẫn được mã hóa. Muốn giữ dữ liệu dùng được, hãy xuất JSON trước khi xóa.':'Mọi tệp trong thư mục, kể cả tệp thêm thủ công, sẽ vào thùng rác. Khôi phục thư mục không khôi phục tài khoản.'}
         box.onchange=refreshEffect;refreshEffect()
         for(const el of users.querySelectorAll('.removeConfirm'))el.querySelector('.cancel').click()
         const actions=row.querySelector('.row')
         actions.hidden=true;remove.hidden=true;limit.disabled=true
         row.append(box)
         box.querySelector('.cancel').onclick=()=>{box.remove();actions.hidden=remove.hidden=limit.disabled=false;remove.focus()}
         box.querySelector('.confirmDelete').onclick=()=>run(async()=>{
           const mode=box.querySelector(':checked').value
           const msg=box.querySelector('[role=alert]')
           msg.textContent='Đang xóa…'
           let result
           try{
             result=await request('removeUser',{id:r.id,stamp:r.stamp,mode,confirmId:r.id})
             if(result.removed!==r.id||result.mode!==mode)throw Error('Chưa xác nhận được kết quả. Tải lại danh sách.')
           }catch(e){
             msg.textContent=e.name==='Error'?e.message:'Chưa xác nhận được kết quả. Tải lại danh sách trước khi thử lại.'
             throw e
           }
           clearTimeout(timeout);row.remove();localStorage.removeItem(savedKey)
           notice.textContent='Đã xóa '+r.name+'. '+(mode==='keep'?'Đã giữ thư mục.':'Thư mục đã vào thùng rác Drive.')+(result.pending?' Mã đã mất quyền truy cập nhưng chưa dọn hết liên kết.':'')
           notice.scrollIntoView?.({block:'nearest'})
         })
         box.querySelector('.cancel').focus()
       }
       storageTools(row,r)
       users.append(row)
     }
     notice.textContent=out.rows.length+' kho · '+(out.media===5?'Hạn mức gồm ảnh và các bản lưu.':'Cập nhật UniEase-v5.gs để quản lý dung lượng.')
   }
   access.onclick=()=>run(async()=>{
     if(!field.hidden){
       const {parts,message}=parse()
       if(!parts){field.setAttribute('aria-invalid','true');throw Error(message)}
       auth=parts
     }
     await list()
   })
 }
 return {encrypt,decrypt,admin}
})()
