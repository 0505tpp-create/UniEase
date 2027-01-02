'use strict'
const base77=new URL('.',document.currentScript.src)
const store77='uniease-voice-turbo77', key77=f=>new URL('pack/'+f,base77).href
const total77=voiceFiles77.reduce((n,f)=>n+f.size,0)
const mb77=n=>(n/1e6).toFixed(1).replace('.',',')+' MB'
const supported77=()=>isSecureContext&&window.indexedDB&&crypto.subtle&&window.Worker&&window.WebAssembly&&window.DecompressionStream
async function have78(){
 const keys=new Set(await part78('getAllKeys'))
 for(const spec of voiceFiles77){
  if(spec.parts.every(p=>keys.has(partKey78(p))))continue
  if(await oldPack78(key77(spec.file)))for(const p of spec.parts)keys.add(partKey78(p))
 }
 return keys
}
async function size77(){
 const keys=await have78()
 return voiceFiles77.flatMap(f=>f.parts).reduce((sum,p)=>sum+(keys.has(partKey78(p))?p.size:0),0)
}
async function import77(file){
 const wanted=new Map(voiceFiles77.flatMap(f=>[f,...f.parts]).map(f=>[f.file,f.size]))
 const tail=new DataView(await file.slice(Math.max(0,file.size-65557)).arrayBuffer())
 let e=tail.byteLength-22
 while(e>=0&&(tail.getUint32(e,true)!==0x06054b50||e+22+tail.getUint16(e+20,true)!==tail.byteLength))e--
 if(e<0)throw Error('Tệp ZIP chưa tải đủ hoặc không đúng định dạng. Chọn nguyên tệp ZIP đã tải về.')
 const offset=tail.getUint32(e+16,true),length=tail.getUint32(e+12,true)
 if(length>8000000||offset+length>file.size)throw Error('Không đọc được bảng tệp ZIP. Hãy chọn bản gốc.')
 const cd=new DataView(await file.slice(offset,offset+length).arrayBuffer()),entries=new Map()
 for(let i=0;i+46<=length;){
  if(cd.getUint32(i,true)!==0x02014b50)throw Error('Cấu trúc ZIP bị hỏng.')
  const n=cd.getUint16(i+28,true),name=new TextDecoder().decode(new Uint8Array(cd.buffer,i+46,n)).split(/[\\/]/).pop()
  if(wanted.has(name)&&wanted.get(name)===cd.getUint32(i+24,true)){
   const method=cd.getUint16(i+10,true),at=cd.getUint32(i+42,true),size=cd.getUint32(i+20,true)
   if(cd.getUint16(i+8,true)&1||![0,8].includes(method))throw Error('Cần ZIP không mật khẩu, dạng Store hoặc Deflate.')
   entries.set(name,async()=>{
    const h=new DataView(await file.slice(at,at+30).arrayBuffer())
    if(h.getUint32(0,true)!==0x04034b50)throw Error('Không đọc được '+name)
    const start=at+30+h.getUint16(26,true)+h.getUint16(28,true)
    if(start+size>offset)throw Error('Tệp ZIP thiếu dữ liệu ở '+name)
    const stream=file.slice(start,start+size).stream()
    return method===8?stream.pipeThrough(new DecompressionStream('deflate-raw')):stream
   })
  }
  i+=46+n+cd.getUint16(i+30,true)+cd.getUint16(i+32,true)
 }
 if(!voiceFiles77.every(f=>entries.has(f.file)||f.parts.every(p=>entries.has(p.file))))throw Error('ZIP không đủ bộ giọng. Chọn VieNeu-Turbo-INT8.zip hoặc UniEase-OneCode-SoftUI-v7.8.zip, không dùng ZIP sao lưu ghi chú.')
 return entries
}
async function install77(file,signal,report){
 const entries=file?await import77(file):null,keys=await have78()
 let completed=0
 const needed=p=>!keys.has(partKey78(p))
 for(const s of voiceFiles77)for(const p of s.parts)if(!needed(p))completed+=p.size
 report(completed)
 async function streamParts(stream,parts){
  if(!stream)throw Error('Không đọc được dữ liệu gói giọng.')
  const reader=stream.getReader()
  const abortRead=()=>reader.cancel().catch(()=>{})
  signal.addEventListener('abort',abortRead,{once:true})
  let i=0,at=0,bytes=new Uint8Array(parts[0].size)
  try{
   while(true){
    if(signal.aborted)throw new DOMException('Đã dừng','AbortError')
    const {value,done}=await reader.read()
    if(signal.aborted)throw new DOMException('Đã dừng','AbortError')
    if(done)break
    for(let start=0;start<value.length;){
     const p=parts[i]
     if(!p)throw Error('Dữ liệu dài hơn dự kiến.')
     const n=Math.min(bytes.length-at,value.length-start)
     bytes.set(value.subarray(start,start+n),at);at+=n;start+=n
     if(at===bytes.length){
      if(needed(p)){
       const digest=await crypto.subtle.digest('SHA-256',bytes)
       const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
       if(hash!==p.sha)throw Error('Dữ liệu không khớp ở '+p.file+'. Vui lòng dùng gói ZIP gốc.')
       if(signal.aborted)throw new DOMException('Đã dừng','AbortError')
       await part78('put',bytes.buffer,partKey78(p))
       keys.add(partKey78(p));completed+=p.size;report(completed)
      }
      i++;at=0
      if(i<parts.length)bytes=new Uint8Array(parts[i].size)
     }
    }
   }
   if(i!==parts.length)throw Error('Tệp chưa đủ dữ liệu. Hãy thử lại.')
  }finally{signal.removeEventListener('abort',abortRead);await reader.cancel().catch(()=>{})}
 }
 for(const spec of voiceFiles77){
  if(!spec.parts.some(needed))continue
  if(entries?.has(spec.file)){
   await streamParts(await entries.get(spec.file)(),spec.parts)
   continue
  }
  for(const p of spec.parts){
   if(!needed(p))continue
   if(signal.aborted)throw new DOMException('Đã dừng','AbortError')
   if(entries){await streamParts(await entries.get(p.file)(),[p]);continue}
   let stream
   for(let i=0;i<2&&!stream;i++){
    const ctl=new AbortController(),stop=()=>ctl.abort()
    signal.addEventListener('abort',stop,{once:true})
    const timer=setTimeout(stop,60000)
    try{
     const r=await fetch(new URL('packs/'+p.file,base77),{signal:ctl.signal,cache:'no-store',credentials:'same-origin'})
     if(!r.ok||r.headers.get('content-type')?.includes('text/html'))throw Error('HTTP '+r.status)
     stream=r.body
    }catch(err){
     if(signal.aborted)throw new DOMException('Đã dừng','AbortError')
     if(i)throw Error('Không tải được book/voice/packs/'+p.file+' ('+(err.name==='AbortError'?'quá thời gian':err.message)+'). Kiểm tra thư mục packs trên trang hoặc nhập gói ZIP.')
    }finally{clearTimeout(timer);signal.removeEventListener('abort',stop)}
   }
   await streamParts(stream,[p])
  }
 }
}
function pack77(box,onReady=()=>{},standalone=false){
 const fold=el('details','pack77'),summary=el('summary','','Giọng AI ngoại tuyến · VieNeu'),status=el('p'),bar=el('progress'),line=el('div','packButtons77'),picker=el('input')
 fold.open=standalone
 picker.type='file';picker.hidden=true;picker.accept='.zip,application/zip,application/x-zip-compressed,application/octet-stream'
 bar.max=total77;status.setAttribute('role','status')
 const get=cmd('Tải gói AI',()=>load()),add=cmd('Nhập gói ZIP',()=>picker.click()),remove=cmd('Xóa gói AI',clear),abort=cmd('Hủy tải',()=>controller?.abort())
 get.className='primary';add.className=abort.className='secondary';remove.className='danger'
 line.append(get,add,abort,remove)
 fold.append(summary,status,bar,line,picker,el('small','','Việt và Anh cùng một giọng. Tải trực tiếp từ UniEase hoặc nhập nguyên tệp VieNeu-Turbo-INT8.zip hay UniEase-OneCode-SoftUI-v7.8.zip. Giữ cửa sổ mở khi tải. Nội dung đọc được xử lý trên thiết bị. Máy yếu có thể phải chờ giữa các đoạn.'))
 box.append(fold)
 picker.onchange=()=>{const file=picker.files[0];if(file)load(file)}
 let controller=null,dead=false,ready=false
 function show(bytes,busy,msg){
  ready=!busy&&bytes===total77
  get.hidden=add.hidden=busy||ready;abort.hidden=!busy;remove.hidden=busy||!bytes
  get.textContent=bytes?'Tải tiếp':'Tải gói AI'
  get.setAttribute('aria-label',get.textContent);get.title=get.textContent
  bar.value=bytes;bar.hidden=!busy&&!bytes
  summary.textContent='Giọng AI ngoại tuyến · '+(ready?'Đã cài':mb77(total77))
  status.textContent=msg||(ready?'VieNeu Turbo INT8 · '+mb77(total77)+' trên máy':mb77(bytes)+' / '+mb77(total77))
 }
 async function refresh(msg,choose=false){
  try{
   if(!supported77())throw Error('Cần trang HTTPS, IndexedDB, WebAssembly và trình duyệt hỗ trợ giải nén.')
   const size=await size77()
   if(dead)return
   show(size,false,msg);onReady(ready,choose)
  }catch(err){
   status.textContent='Chưa mở được kho giọng trên máy. '+err.message+' Bạn vẫn có thể dùng giọng hệ thống.'
   line.hidden=bar.hidden=true
  }
 }
 async function load(file){
  if(controller)return
  controller=new AbortController()
  show(0,true,'Đang kiểm tra dữ liệu…')
  let error=''
  try{
   await install77(file,controller.signal,bytes=>show(bytes,true,(file?'Đang nhập ':'Đang tải ')+mb77(bytes)+' / '+mb77(total77)))
   if(await size77()!==total77)throw Error('Chưa lưu đủ dữ liệu. Bấm Tải tiếp hoặc nhập lại ZIP.')
   if(!dead){prefs.mode76='ai';savePref()}
  }catch(e){
   error=e.name==='AbortError'?'Đã dừng. Các tệp hoàn chỉnh được giữ lại.':e.name==='QuotaExceededError'?'Máy chưa đủ chỗ trống. Giải phóng dung lượng rồi tải tiếp.':e.name==='NotReadableError'?'Chưa đọc được tệp. Hãy lưu ZIP về máy rồi chọn lại.':(file?'Nhập ZIP':'Tải gói AI')+' · '+(e.message||e.name)
   }finally{picker.value='';controller=null;if(!dead)await refresh(error,!error)}
 }
 async function clear(){
  if(controller||!confirm('Xóa dữ liệu giọng AI trên thiết bị này? Các ghi chú vẫn được giữ nguyên.'))return
  try{await part78("clear");try{await caches.delete(store77)}catch{}if(prefs.mode76==='ai'){prefs.mode76='vi';savePref()}await refresh('Đã xóa gói AI.')}
  catch{status.textContent='Chưa xóa được gói. Hãy đóng tab khác rồi thử lại.'}
 }
 show(0,true,'Đang kiểm tra…')
 refresh()
 const obs=new MutationObserver(()=>{if(!$('dialog').open||!fold.isConnected)dispose()})
 obs.observe($('dialog'),{attributes:true,attributeFilter:['open']});obs.observe($('dialogContent'),{childList:true})
 function dispose(){dead=true;controller?.abort();obs.disconnect()}
 return {fold,dispose,lock(on){for(const x of [get,add,remove])x.disabled=on}}
}
function wav77(chunks){
 const n=chunks.reduce((s,a)=>s+a.length,0)
 const buffer=new ArrayBuffer(44+2*n),view=new DataView(buffer)
 const tag=(i,s)=>{for(const c of s)view.setUint8(i++,c.charCodeAt(0))}
 tag(0,'RIFF');view.setUint32(4,36+n*2,true);tag(8,'WAVEfmt ');view.setUint32(16,16,true)
 view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,48000,true);view.setUint32(28,96000,true);view.setUint16(32,2,true);view.setUint16(34,16,true)
 tag(36,'data');view.setUint32(40,n*2,true)
 let j=44
 for(const a of chunks)for(const v of a){view.setInt16(j,Math.round(32767*Math.max(-1,Math.min(1,v))),true);j+=2}
 return URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}))
}
function playAI77(input,voice,rate,update,finish){
 const parts=chunks73(input).filter(x=>/[\p{L}\d]/u.test(x))
 if(!parts.length)throw Error('Chưa có chữ để đọc.')
 const audio=new Audio(),worker=new Worker(new URL('speech77.js?v=88',base77))
 let dead=false,paused=false,generated=0,playing=0,url='',queued='',chunks=[],timer
 function report(){
  update((paused?'Tạm dừng':url?'Đang đọc':'Đang tạo giọng AI')+' · '+voice+' · '+(playing+1)+' / '+parts.length,paused)
 }
 function dispose(){
  if(dead)return
  dead=true;clearTimeout(timer);worker.terminate();audio.onended=audio.onerror=null
  audio.pause();audio.removeAttribute('src');audio.load()
  for(const u of [url,queued,silent])if(u)URL.revokeObjectURL(u)
  chunks=[]
 }
 function end(msg){if(!dead){dispose();finish(msg)}}
 const silent=wav77([new Float32Array(480)])
 audio.src=silent;audio.play().catch(()=>{})
 function pump(){
  if(dead||paused)return
  if(!url&&queued){
   url=queued;queued='';audio.src=url
   audio.onended=()=>{
    if(dead||!url||!audio.ended)return
    URL.revokeObjectURL(url);url='';playing++
    if(playing===parts.length)return end('Đã đọc xong.')
    pump()
   }
   audio.onerror=()=>end('Không phát được âm thanh trên thiết bị này.')
   resume()
  }
  if(!timer&&!queued&&generated<parts.length){
   timer=setTimeout(()=>end('Tạo giọng quá lâu. Hãy thử đoạn ngắn hơn hoặc chọn giọng hệ thống.'),180000)
   worker.postMessage({job:generated,text:parts[generated],voice})
  }
  report()
 }
 function resume(){
  audio.playbackRate=Number(rate.value)
  audio.play().catch(()=>{if(!dead&&!paused){paused=true;update('Bấm Tiếp tục để cho phép phát âm thanh.',true)}})
 }
 worker.onmessage=({data})=>{
  if(dead||data.job!==generated)return
  if(data.error)return end('Lỗi giọng AI · '+data.error)
  if(data.pcm)chunks.push(data.pcm)
  if(data.done){
   if(!chunks.length)return end('Chưa tạo được âm thanh.')
   clearTimeout(timer);timer=null;generated++;queued=wav77(chunks);chunks=[];pump()
  }
 }
 worker.onerror=e=>end('Không chạy được giọng AI. '+(e.message||'Thử đóng các tab khác hoặc dùng giọng hệ thống.'))
 pump()
 return {dispose,toggle(){paused=!paused;if(paused)audio.pause();else{if(url)resume();pump()}report()},speed(){audio.playbackRate=Number(rate.value)}}
}
