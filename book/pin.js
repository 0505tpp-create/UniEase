'use strict'
window.pin49=(()=>{
 const key='uniease.pin.49',read=()=>JSON.parse(localStorage.getItem(key)||'null')
 // Only the notebook iframe inherits UniEase's PIN session. A cross-origin
 // embedding page has no accessible frameElement and must never be queried.
 if(window.frameElement?.id==='bookFrame'&&window.parent.pin49)return window.parent.pin49
 let unlocked=false,timer,gate=null,failures=0
 const listeners=new Set()
 function notify(){for(const f of listeners)f()}
 function touch(){
  if(!unlocked)return
  clearTimeout(timer);timer=setTimeout(lock,(read()?.minutes||5)*60000)
 }
 function lock(){
  unlocked=false;clearTimeout(timer);notify()
  if(read()?.app)promptPin(true)
 }
 async function hash(pin,salt){
  const enc=new TextEncoder()
  const k=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits'])
  const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:600000},k,256)
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
 }
 function promptPin(required=false){
  if(!read()||unlocked)return Promise.resolve(true)
  if(gate)return gate
  gate=new Promise(resolve=>{
   const d=document.createElement('dialog')
   d.setAttribute('aria-label','Nhập PIN');d.style.cssText='position:fixed;inset:0;margin:auto;padding:24px;width:min(350px,90vw);border-radius:20px;border:0;background:#fff;color:#162645;box-shadow:0 0 0 200vmax #101725;max-height:92dvh'
   d.innerHTML='<form style="display:grid;gap:14px;font:16px system-ui"><strong style="font-size:21px">UniEase · Đã khóa</strong><input style="font:20px system-ui;padding:12px;color:#172744;background:#f3f6ff;border-radius:10px;border:1px solid #cad5ea" type="password" inputmode="numeric" autocomplete="off" placeholder="Nhập PIN" maxlength="12" required autofocus><small style="color:#ac2334" role="alert"></small><button style="background:#315de5;color:white;border-radius:12px;min-height:46px">Mở khóa</button></form>'
   const form=d.querySelector('form'),input=d.querySelector('input'),msg=d.querySelector('small'),btn=d.querySelector('button')
   function end(ok){gate=null;d.remove();resolve(ok)}
   d.oncancel=e=>{e.preventDefault();if(!required&&!read()?.app)end(false)}
   if(!required&&!read()?.app){const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Hủy';cancel.style='background:white;color:#315de5;padding:10px';cancel.onclick=()=>end(false);form.append(cancel)}
   form.onsubmit=async e=>{
    e.preventDefault();if(btn.disabled)return;btn.disabled=true
    try{
     const cfg=read()
     if(!cfg||await hash(input.value,cfg.salt)===cfg.verifier&&read()?.verifier===cfg.verifier){
      if(!d.isConnected)return
      failures=0;unlocked=true;touch();end(true);notify();return
     }
     failures++;msg.textContent='PIN chưa đúng.';input.value='';input.focus()
     if(failures>=5){msg.textContent='Thử lại sau 30 giây.';await new Promise(r=>setTimeout(r,30000));msg.textContent=''}
    }catch{msg.textContent='Không thể kiểm tra PIN.'}finally{btn.disabled=false}
   }
   document.body.append(d);d.showModal()
  })
  return gate
 }
 function write(cfg){
  if(cfg)localStorage.setItem(key,JSON.stringify(cfg));else localStorage.removeItem(key)
  unlocked=!!cfg;touch();notify()
 }
 for(const event of ['pointerdown','keydown','wheel','touchstart'])document.addEventListener(event,touch,{passive:true,capture:true})
 window.addEventListener('storage',e=>{if(e.key===key||!e.key){if(gate)location.reload();else lock()}})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&unlocked&&read()?.onHide)lock()})
 if(read()?.app)promptPin(true)
 return {read,hash,write,lock,ask:promptPin,touch,subscribe:f=>listeners.add(f),get locked(){return !unlocked&&!!read()}}
})()
