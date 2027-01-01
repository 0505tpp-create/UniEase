const motion63=(()=>{
 const key='uniease.motion',reduce=matchMedia('(prefers-reduced-motion: reduce)'),running=new Map()
 let enabled=true
 try{enabled=localStorage.getItem(key)!=='off'}catch{}
 const duration=()=>data.vintage?135:data.night55?95:115
 function pop(el){
  if(!el?.animate||!enabled||reduce.matches)return
  running.get(el)?.cancel()
  const a=el.animate([{scale:'.92'},{scale:'1'}],{duration:duration(),easing:'ease-out'})
  running.set(el,a)
  a.onfinish=a.oncancel=()=>{if(running.get(el)===a)running.delete(el)}
 }
 const css=`
 @keyframes ueTitle63{from{transform:translateX(6px);opacity:.75}}
 @keyframes ueLift63{from{transform:translateY(5px);opacity:.75}}
 @keyframes ueCheck62{from{transform:scale(.8)}}
 dialog::backdrop{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
 :root[data-ue-motion] :is(#viewer[open] #toolTitle,#mlctBox[open]>.row>strong,#app[data-screen=editor] #crumb,#app[data-screen=list] #sectionTitle,#detail>.row:first-child>.blue,#nav .active svg){animation:ueTitle63 var(--ue-time) ease-out}
 :root[data-ue-motion] :is(#bookShell[open]>.row>strong,#modal[open] #title,#sortSheet[open] #sortTitle,#dialog[open] .dialog-head){animation:ueLift63 var(--ue-time) ease-out}
 :root[data-ue-motion] :is(.med>button,.grid>button,.visitMain,#noteList>button,.item,#nav button,.appearance52 button,.quick54){transition:scale 85ms ease-out}
 :root[data-ue-motion] :is(.med>button,.grid>button,.visitMain,#noteList>button,.item,#nav button,.appearance52 button,.quick54):active{scale:.985}
 #nMsg[data-success]::before{content:'✓';display:inline-grid;place-items:center;border-radius:50%;background:#187552;color:white;width:1.35em;height:1.35em;margin-right:.45em}
 :root[data-ue-motion] #nMsg[data-success]::before{animation:ueCheck62 125ms ease-out}
 :root[data-ue-still] :is(.med>button,.grid>button,.visitMain,#noteList>*,.item,#nav button,dialog){transition:none!important;animation:none!important}
 .motionOption62{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:46px;cursor:pointer;font-weight:600;padding:0 6px}
 .motionOption62 input[type=checkbox]{flex:none;width:22px;height:22px;min-height:0;accent-color:var(--blue);margin:0}
 `
 function apply(doc){
  if(doc?.head){if(doc!==document&&doc.defaultView?.frameElement?.id!=="bookFrame"&&data.softUI)doc.documentElement.setAttribute("data-tool-soft","");soft71.mount(doc)}
  if(!doc?.head)return
  const root=doc.documentElement
  root.toggleAttribute('data-ue-motion',enabled&&!reduce.matches)
  root.toggleAttribute('data-ue-still',!enabled||reduce.matches)
  root.style.setProperty('--ue-time',duration()+'ms')
  if(doc.getElementById('ueMotion62'))return
  const style=doc.createElement('style');style.id='ueMotion62';style.textContent=css;doc.head.append(style)
  for(const frame of doc.querySelectorAll('iframe'))frame.addEventListener('load',()=>{
   const child=frame.contentDocument
   if(child?.URL!=='about:blank')apply(child)
  })
  doc.getElementById('pinBtn')?.addEventListener('click',e=>pop(e.currentTarget))
 }
 function refresh(doc=document){
  if(!doc?.head)return
  apply(doc)
  for(const f of doc.querySelectorAll('iframe'))if(f.contentDocument?.getElementById('ueMotion62'))refresh(f.contentDocument)
  if(!enabled||reduce.matches){for(const a of running.values())a.cancel();running.clear()}
 }
 function toggle(on){enabled=on;try{localStorage.setItem(key,on?'on':'off')}catch{}refresh()}
 reduce.addEventListener?.('change',()=>refresh())
 apply(document)
 return {get enabled(){return enabled},toggle,refresh,pop}
})()
