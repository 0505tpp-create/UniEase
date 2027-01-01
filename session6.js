// Shared workstations use a separate in-memory notebook, including attachments.
(()=>{
 const embedded=window.frameElement?.id==='bookFrame'
 if(embedded? !parent.tempBook6 : new URLSearchParams(location.search).get('session')!=='temporary')return
 const mem=embedded?parent.tempBook6:new Map()
 window.tempBook6=mem
 Object.defineProperty(window,'localStorage',{value:{get length(){return mem.size},key:i=>[...mem.keys()][i]??null,getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k),clear:()=>mem.clear()}})
 if(embedded)return
 let last=Date.now(),locked=false
 window.touch6=()=>{if(!locked)last=Date.now()}
 for(const event of ['pointerdown','keydown','wheel'])addEventListener(event,touch6,true)
 setInterval(()=>{
 if(Date.now()-last<300000||locked||!window.notesSession6?.())return
 locked=true
 const d=document.createElement('dialog'),b=document.createElement('button')
 d.style='position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#fff8ea;margin:0;display:grid;place-items:center'
 b.textContent='Phiên tạm đã nghỉ · Xác nhận mã cá nhân'
 d.append(b);document.body.append(d);d.oncancel=e=>e.preventDefault();d.showModal()
 b.onclick=async()=>{if(await notes.resume6()){d.remove();locked=false;touch6()}}
 },5000)
 addEventListener('beforeunload',e=>{
 const b=JSON.parse(localStorage.getItem('uniease1')||'{}').book
 if(b?.notes.length&&!window.ending6){e.preventDefault();e.returnValue=true}
 })
 addEventListener('pagehide',e=>{if(e.persisted)location.reload()})
})()
