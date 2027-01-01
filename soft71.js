// Shared press states for the app shell, notebook, and same-origin tool documents.
const soft71=(()=>{
 const root=':is(body.softUI,html[data-scheme="softUI"] body,html[data-tool-soft] body)'
 const controls='button,a[href],summary,[role=button],[role=tab],[role=checkbox],[role=radio],[role=switch],[role=option],[role=menuitem],[role=link],[aria-haspopup],[onclick],label[for],label:has(input:is([type=radio],[type=checkbox],[type=file])),input:is([type=radio],[type=checkbox],[type=button],[type=submit],[type=reset],[type=file],[type=color],[type=range]),.clickable,.collapsible-head,.collapsible>.card-head,.hist-item,.suggestions .item,.search-suggest .item,.sym-toggle,.check-item,.checkline,.toggle-row,.amr-more,.seg,.pick6,.note-body [data-file],.note-body [data-kind=cloze],#noteBody[contenteditable=false]>:is(h1,h2,h3,h4),.note-body ul.checklist>li,.docTab,[data-ue-click]'
 const target=root+' :is('+controls+'):not(:disabled,[aria-disabled=true],[inert] *,[hidden],.disabled,.ueSwitch label,.ueCheck label)'
 const fields=root+' :is(input:not([type]),input:is([type=password],[type=number],[type=email],[type=search],[type=text],[type=date],[type=datetime-local],[type=time],[type=tel],[type=url]),textarea,select):not(:disabled,[readonly],[hidden],.note-title,.finder input,.search input)'
 const css=`
 ${root}{
 --u71-up:2px 3px 5px #29473f40,-2px -2px 5px #ffffffed;
 --u71-over:3px 4px 7px #29473f4d,-3px -3px 6px #fff;
 --u71-in:inset 3px 3px 6px #233f374f,inset -3px -3px 6px #ffffffc9;
 --u71-down:inset 3px 4px 7px #142d2861,inset -2px -2px 4px #ffffff9c;
 }
 ${target}{box-shadow:var(--u71-up)!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
 ${root} :is(summary,a[href]:not(.primary,.secondary),.card-head,.collapsible-head,.check-item,.checkline,.toggle-row,.pick6,[role=button]:not(button),.sym-toggle){border-radius:9px}
 ${root} summary{padding:9px 12px;margin-block:6px;background:#edf1ee;color:#155e54}
 ${root} :is(.finder,.search):focus-within,${fields}:focus{outline:2px solid #176359!important;outline-offset:2px;box-shadow:var(--u71-in)!important}
 ${fields},${root} :is(.finder,.search){box-shadow:var(--u71-in)!important}
 ${root} :is(.finder,.search) input{box-shadow:none!important}
 ${root} :is([type=radio],[type=checkbox],[type=range]){accent-color:#176359}
 ${root} input[type=file]::file-selector-button{border:0;border-radius:8px;padding:7px;background:#edf1ee;color:#155e54;box-shadow:var(--u71-up)}
 ${root} :is(.note-body a,.note-body [data-kind=cloze],.note-body ul.checklist>li,#noteBody[contenteditable=false]>:is(h1,h2,h3,h4)){--u71-up:1px 2px 3px #29473f2b,-1px -1px 3px #ffffffdc;border-radius:5px}
 ${root} :is(.map7,svg) [data-id]{cursor:pointer;filter:drop-shadow(1px 2px 1px #29473f40)}
 ${root} svg [data-id]:active{filter:brightness(.85)}
 ${root} :is([role=switch],[role=checkbox])>*{box-shadow:1px 2px 4px #213e3759,-1px -1px 3px #ffffff69}
 ${root} :is(.primary,.new-button,[role=switch][aria-checked=true]){--u71-in:inset 2px 3px 5px #001c1a77,inset -2px -2px 4px #ffffff45;--u71-down:inset 4px 5px 8px #001c1a88,inset -2px -2px 5px #ffffff52}
 @media(hover:hover) and (pointer:fine){${target}:hover{box-shadow:var(--u71-over)!important}}
 ${target}:is(.active,.selected,.checked,.on,.is-active,.is-selected,[aria-pressed=true],[aria-expanded=true],[aria-selected=true],[aria-checked=true],[aria-current=page],:checked,details[open]>summary,.nav-row.active>.nav-main,label:has(input:checked)){box-shadow:var(--u71-in)!important}
 ${target}:is(:active,[data-ue-press]){box-shadow:var(--u71-down)!important}
 ${root} [data-ue-press]{box-shadow:var(--u71-down)!important}
 ${root} :is(button,a,summary,[role=button],[role=tab]):focus-visible{outline:2px solid #176359;outline-offset:3px}
 ${root} :is(button,input,select,textarea,[role=button]):is(:disabled,[aria-disabled=true]){box-shadow:none!important;cursor:default}
 ${root} :is(.ueSwitch,.ueCheck){border-radius:12px;padding:6px 10px;box-shadow:var(--u71-up)!important}
 ${root} :is(.ueSwitch,.ueCheck):has(:active,[data-ue-press]){box-shadow:var(--u71-down)!important}
 ${root} #panel :is(.ueSwitch,.ueCheck) label{box-shadow:none!important}
 ${root} #app input.note-title:not([readonly]){border-radius:9px;padding-inline:8px;box-shadow:var(--u71-in)!important}
 ${root} #app #noteBody[contenteditable=true]:focus{outline:1px solid #17635955;outline-offset:5px;border-radius:5px}
 ${root} :is(.finder,.search) input:focus{outline:none!important}
 ${root} #bookShell button[title="Cửa sổ nổi"]{min-width:34px;border-radius:10px}
 @media(prefers-reduced-motion:no-preference){html[data-ue-motion] ${target}{transition:box-shadow 85ms ease-out,background-color 100ms ease-out!important}}
 `
 const docs=new WeakSet()
 function mount(doc){
  if(!doc?.head||docs.has(doc)||doc.getElementById("depth71"))return
  docs.add(doc)
  const style=doc.createElement('style');style.id='depth71';style.textContent=css;doc.head.append(style)
  const win=doc.defaultView
  let held,timeout
  const release=()=>{clearTimeout(timeout);held?.removeAttribute('data-ue-press');held=null}
  const enabled=()=>doc.body?.matches(root)
  function press(e){
   release()
   if(!enabled()||!e.target?.closest||e.button>0||e.target.closest?.(':disabled,[aria-disabled=true],[inert]'))return
   let x=e.target.closest?.(controls)
   if(!x){
    for(let node=e.target;node&&node!==doc.body;node=node.parentElement){
     if(typeof node.onclick==='function'||win.getComputedStyle(node).cursor==='pointer'){x=node;break}
    }
    if(x)x.setAttribute('data-ue-click','')
   }
   if(!x)return
   held=x;x.setAttribute('data-ue-press','');timeout=setTimeout(release,3000)
  }
  doc.addEventListener('pointerdown',press,{capture:true,passive:true})
  doc.addEventListener('keydown',e=>{if(!e.repeat&&['Enter',' '].includes(e.key)&&!e.target.matches('input,textarea,[contenteditable=true]'))press(e)},true)
  for(const ev of ['pointerup','keyup'])doc.addEventListener(ev,()=>{clearTimeout(timeout);timeout=setTimeout(release,76)},true)
  for(const ev of ['pointercancel','scroll','visibilitychange'])doc.addEventListener(ev,release,true)
  win.addEventListener('blur',release)
 }
 return {mount}
})()

if(window===window.top && document.getElementById("noteBody"))soft71.mount(document)
