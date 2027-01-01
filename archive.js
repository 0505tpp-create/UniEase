// UniEase portable ZIP v1. JPEG and encrypted payloads are already compressed.
// Store entries verbatim so the archive can be read offline without dependencies.
const archives=(()=>{
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true})
 const fail=(ok,msg='ZIP không đúng định dạng UniEase hoặc đã hỏng.')=>{if(!ok)throw Error(msg)}
 const crcTable=Uint32Array.from({length:256},(_,i)=>{
   for(let bit=0;bit<8;bit++)i=(i>>>1)^((i&1)?0xedb88320:0)
   return i>>>0
 })
 function crc(bytes){let c=0xffffffff;for(let j=0;j<bytes.length;j++)c=crcTable[(c^bytes[j])&255]^(c>>>8);return (~c)>>>0}
 async function sha(bytes){
   const hash=await crypto.subtle.digest('SHA-256',bytes)
   return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
 }
 function head(...fields){
   const a=new Uint8Array(fields.reduce((n,f)=>n+(Array.isArray(f)?4:2),0)),v=new DataView(a.buffer)
   let n=0
   for(const f of fields)if(Array.isArray(f)){v.setUint32(n,f[0],true);n+=4}else{v.setUint16(n,f,true);n+=2}
   return a
 }
 function writer(type){
   const content=[],directory=[],files=[],seen=new Set(),now=new Date()
   const date=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate()
   const time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1)
   let pos=0
   async function add(path,value){
     fail(!seen.has(path));seen.add(path)
     const name=enc.encode(path),b=ArrayBuffer.isView(value)&&value.BYTES_PER_ELEMENT===1?value:enc.encode(JSON.stringify(value))
     const common=[20,2048,0,time,date,[crc(b)],[b.length],[b.length],name.length,0]
     const h=head([0x04034b50],...common)
     content.push(h,name,b)
     directory.push(head([0x02014b50],20,...common,0,0,0,[path.endsWith('/')?16:0],[pos]),name)
     pos+=h.length+name.length+b.length
     if(path!=='manifest.json')files.push({path,bytes:b.length,sha256:await sha(b)})
   }
   async function finish(){
     if(type!=='docx')await add('manifest.json',{type,version:1,algorithm:'SHA-256',files})
     const len=directory.reduce((n,b)=>n+b.length,0),count=seen.size
     fail(count<65535&&pos+len+22<4294967295,'Kho vượt giới hạn ZIP chuẩn (4 GB hoặc 65.534 mục). Hãy sao lưu từng tài khoản.')
     return new Blob([...content,...directory,head([0x06054b50],0,0,count,count,[len],[pos],0)],{type:'application/zip'})
   }
   return {add,finish}
 }
 async function parse(file,format='UniEase.notes'){
   const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer),end=bytes.length-22
   const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
   fail(end>=0&&u32(end)===0x06054b50&&!u16(end+20)&&!u32(end+4)&&u16(end+8)===u16(end+10))
   const entries=new Map(),start=u32(end+16)
   fail(start+u32(end+12)===end)
   let dir=start,pos=0
   for(let i=0;i<u16(end+10);i++){
     fail(dir+46<=end&&pos+30<=start&&u32(dir)===0x02014b50&&u32(dir+42)===pos&&u32(pos)===0x04034b50)
     const size=u32(pos+18),n=u16(pos+26),at=pos+30+n
     fail(u16(pos+6)===2048&&!u16(pos+8)&&!u16(pos+28)&&!u16(dir+30)&&!u16(dir+32)&&at+size<=start&&dir+46+n<=end)
     for(let j=0;j<26;j++)fail(bytes[pos+4+j]===bytes[dir+6+j])
     const path=dec.decode(bytes.subarray(pos+30,at))
     fail(!entries.has(path)&&path===dec.decode(bytes.subarray(dir+46,dir+46+n))&&size===u32(pos+22))
     const data=bytes.subarray(at,at+size)
     fail(crc(data)===u32(pos+14),'Tệp ZIP bị lỗi. Không thay đổi ghi chú.')
     entries.set(path,data);pos=at+size;dir+=46+n
   }
   fail(dir===end&&pos===start)
   const read=key=>{fail(entries.has(key));return JSON.parse(dec.decode(entries.get(key)))}
   const m=read('manifest.json')
   fail(m.type===format&&m.version===1&&m.algorithm==='SHA-256','Hãy chọn đúng loại ZIP do UniEase tạo.')
   const remaining=new Set(entries.keys());remaining.delete('manifest.json')
   for(const f of m.files){
     fail(remaining.delete(f.path)&&entries.get(f.path).length===f.bytes&&await sha(entries.get(f.path))===f.sha256,'Có tệp bị thiếu hoặc sai mã kiểm tra SHA-256.')
   }
   fail(!remaining.size)
   if(format==='UniEase.drugs')return {entries,read}
   const meta=read('metadata.json'),active=read('notes.json'),trash=read('trash.json'),folders=read('folders.json')
   fail(meta.app==='UniEase'&&meta.version===1&&meta.bookVersion===3&&entries.get('images/')?.length===0&&entries.size===6+meta.images)
   fail(active.length===meta.active&&trash.length===meta.trash&&active.every(n=>!n.deletedAt)&&trash.every(n=>n.deletedAt))
   const notes=[...active,...trash],ids=new Set(notes.flatMap(n=>n.photos)),images=[]
   fail(ids.size===meta.images&&folders.length===meta.folders)
   for(const id of ids){
     fail(/^[a-f0-9]{64}$/.test(id))
     const ext=['webm','ogg','mp4'].find(e=>entries.has('audio/'+id+'.'+e)),pdf=entries.has('documents/'+id+'.pdf'),b=entries.get(ext?'audio/'+id+'.'+ext:pdf?'documents/'+id+'.pdf':'images/'+id+'.jpg');fail(b?.length)
     let str=''
     for(let i=0;i<b.length;i+=16384)str+=String.fromCharCode(...b.subarray(i,i+16384))
     images.push({id,src:(ext?'data:audio/'+ext+';base64,':pdf?'data:application/pdf;base64,':'data:image/jpeg;base64,')+btoa(str)})
   }
   return {app:'so-tay',version:3,notes,folders,images,graves:meta.graves,exportedAt:meta.created}
 }
 async function pack(book,progress=()=>{},source="device"){
   const w=writer('UniEase.notes'),active=book.notes.filter(n=>!n.deletedAt),trash=book.notes.filter(n=>n.deletedAt)
   await w.add('notes.json',active);await w.add('folders.json',book.folders);await w.add('trash.json',trash)
   await w.add('metadata.json',{app:'UniEase',version:1,bookVersion:book.version,created:new Date().toISOString(),source,active:active.length,trash:trash.length,folders:book.folders.length,images:book.images.length,graves:book.graves})
   await w.add('images/',new Uint8Array())
   let i=0
   for(const im of book.images){
     progress('Đang đóng gói tệp '+(++i)+' / '+book.images.length)
     fail(/^[a-f0-9]{64}$/.test(im.id)&&await sha(enc.encode(im.src))===im.id)
     const t=atob(im.src.split(',')[1]),b=new Uint8Array(t.length)
     for(let j=0;j<t.length;j++)b[j]=t.charCodeAt(j)
     const ext=/^data:audio\/(webm|ogg|mp4);/.exec(im.src)?.[1];await w.add(ext?'audio/'+im.id+'.'+ext:im.src.startsWith('data:application/pdf;')?'documents/'+im.id+'.pdf':'images/'+im.id+'.jpg',b)
   }
   return w.finish()
 }
 function save(blob,label){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download='UniEase-'+label+'-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.zip'
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 function open(){
   if(modal.open&&panel.inert)return
   show(-1,'<section id="archiveBox"><strong>Sao lưu ghi chú</strong><button class="primary" id="exportZip">Tải bản ZIP về máy</button><button class="soft" id="readZip">Khôi phục từ ZIP</button><input hidden id="zipFile" type="file" accept=".zip,application/zip"><small id="zipStatus" role="status"></small></section>')
   const status=$('#zipStatus'),box=$('#archiveBox')
   const report=t=>{status.textContent=t}
   const work=async fn=>{
     if(box.inert)return
     box.inert=true
     try{await fn()}catch(e){report(e.name==='QuotaExceededError'?'Bộ nhớ không đủ. Dữ liệu cũ vẫn còn.':e.name==='Error'?e.message:'Không xử lý được tệp ZIP. Kiểm tra tệp và bộ nhớ máy.')}
     finally{box.inert=false}
   }
   $('#exportZip').onclick=()=>work(async()=>{
     report('Đang chuẩn bị…')
     const {book}=await (await loadBook()).complete()
     const blob=await pack(book,report)
     save(blob,'Ghi-chu')
     report('Đã tạo ZIP · '+book.notes.length+' ghi chú kể cả thùng rác · '+book.images.length+' tệp. Kiểm tra tệp đã tải trước khi xóa dữ liệu.')
   })
   const picker=$('#zipFile')
   $('#readZip').onclick=()=>picker.click()
   picker.onchange=()=>work(async()=>{
     const file=picker.files[0];picker.value='';if(!file)return
     report('Đang kiểm tra dữ liệu và ảnh…')
     const api=await loadBook(),guard=localStorage.getItem('uniease1'),book=await parse(file)
     await api.validate(book)
     fail(box.isConnected&&modal.open,'Hãy mở lại Sao lưu ghi chú.')
     if(!await notes.ask('Đã kiểm tra ZIP · '+book.notes.filter(n=>!n.deletedAt).length+' ghi chú · '+book.images.length+' tệp · '+book.folders.length+' thư mục · '+book.notes.filter(n=>n.deletedAt).length+' trong thùng rác.\nThay toàn bộ ghi chú trên máy bằng bản này? Công việc và tùy chọn được giữ nguyên. Drive chưa thay đổi.','Thay ghi chú trên máy'))return report('Đã giữ nguyên ghi chú.')
     fail(guard===localStorage.getItem('uniease1'),'Ghi chú vừa thay đổi. Hãy chọn lại tệp.')
     const current=JSON.parse(guard||'null')||data
     await api.replaceAll({...current,book})
     Object.assign(data,JSON.parse(localStorage.getItem('uniease1')))
     render();report('Đã khôi phục trên thiết bị. Hãy kiểm tra trước khi đồng bộ.')
   })
 }
 window.archive49={pack,writer,readNotes:file=>parse(file)};return {open,pack,parse,writer,save}
})()
