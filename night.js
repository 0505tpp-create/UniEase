// Only presentation changes in the same-origin clinical views.
function skinTool56(doc){
 if(!doc?.body||doc.getElementById('ueSkin56'))return
 const cs=getComputedStyle(document.body)
 const [base,paper,line,accent,fg,muted,wash]=['base','paper','line','blue','fg','muted','wash'].map(k=>cs.getPropertyValue('--'+k).trim())
 if(!base)return
 const native=!!doc.querySelector('.find,.outputHeader,#drugSearch')||/\/(emed|hospital|truyendich)(\.html)?$/.test(toolPath67(doc))
 // Retain distinct warning, success and danger hues on dark backgrounds.
 function tone(value,role){
  const rgb=value.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
  if(!rgb){
   if(role==='bg'&&/^rgba\(255, 255, 255, 0\.[5-9]/.test(value))return paper
   return value
  }
  const [r,g,b]=rgb.slice(1).map(Number),lo=Math.min(r,g,b),hi=Math.max(r,g,b)
  const warm=r>g+12&&r>b+15,green=g>r+15&&g>b-6
  if(role==='border')return lo>150?line:value
  if(role==='bg'){
   if(lo>=185)return warm?'#462827':green?'#10392f':lo>244?paper:wash
   if(b>r+50&&b>g+18)return wash
   return value
  }
  if(warm)return g>b+45?'#ffce85':'#ffaaaa'
  if(green)return '#8ee3bf'
  if(b>r+55&&b>g+20)return accent
  return hi<94?fg:lo<180?muted:fg
 }
 function tune(rules){
  for(const rule of rules){
   if(rule.cssRules)tune(rule.cssRules)
   if(!rule.selectorText||!rule.style)continue
   const s=rule.style
   for(const [prop,kind] of [['background-color','bg'],['color','fg'],['border-top-color','border'],['border-bottom-color','border'],['border-left-color','border'],['border-right-color','border']]){
    const old=s.getPropertyValue(prop)
    if(!old)continue
    const next=tone(old,kind)
    if(old!==next)s.setProperty(prop,next,s.getPropertyPriority(prop))
   }
   if(s.backgroundImage.includes('gradient')&&/rgb\(\d+, \d+, \d+\)/.test(s.backgroundImage)){
    s.backgroundImage=s.backgroundImage.replace(/rgb\(\d+, \d+, \d+\)/g,c=>tone(c,'bg'))
   }
  }
 }
 if(!native)for(const sheet of doc.styleSheets){
  if(sheet.ownerNode?.tagName==='STYLE')try{tune(sheet.cssRules)}catch{}
 }
 const style=doc.createElement('style')
 style.id='ueSkin56'
 style.textContent=`
 html:root,html:root body{
 color-scheme:dark;--page:${base};--bg:${base};--paper:${paper};--card:${paper};--panel:${paper};--field:${base};--soft:${wash};--wash:${wash};--tint:${wash};
 --text:${fg};--ink:${fg};--sub:${muted};--dim:${muted};--muted:${muted};--mute:${muted};--line:${line};--border:${line};--blue:${accent};--accent:${accent};--accent2:${accent};--navy:${accent};--primary-light:${wash};
 --th:${wash};--box:${paper};--hl:#10392f;--hlt:#8ee3bf;--redsoft:#422127;--redbg:#422127;--red2:#ffb2b2;--yellowsoft:#392d15;
 --vdp-card:${paper}!important;--vdp-border:${line}!important;--vdp-text:${fg}!important;--vdp-muted:${muted}!important;--vdp-primary:${accent}!important;--vdp-btn-text:${base}!important;
 background:${base}!important;color:${fg}!important
 }
 html body :is(.app-header,.card,.panel,.form-card,.calc-card,.input-card,.result-card,.modal-content,dialog){background:${paper}!important;color:${fg};border-color:${line}}
 html body :is(input:not([type=radio],[type=checkbox],[type=range],[type=color],[type=button],[type=submit]),select,textarea,option){background-color:${base}!important;color:${fg}!important;border-color:${line}}
 html body :is(input,textarea)::placeholder{color:${muted};opacity:1}
 html body :is(.calc-btn,.action-btn.primary,button.primary:not(.menu-item),.filters [aria-pressed=true],.nav-item.active,.btn-primary,.tab.active){background:${accent}!important;color:${base}!important;border-color:${accent}!important}
 html body :is(.app-header h1,.app-header .header-sub1){color:${fg}!important}
 html body :is(button,summary,a,input,select):focus-visible{outline:2px solid ${accent};outline-offset:1px}
 html body :is(.card-title,.fx b,.tab-btn:not(.active)){color:${accent}!important}
 html body .tab-btn:not(.active){background:${paper}!important}
 html body .menu-item.primary{background:#422127!important;color:#ffb2b2!important}
 html body :is(.menu-item.primary .mi-a,.menu-item.primary .mi-t span,.side a.danger-link .n,.step.hot,.grp){color:#ffb2b2!important}
 html body .menu-item.primary .mi-n{background:#a91f29!important;color:#fff!important}
 html body .beta-pill{background:${wash};color:${fg}}
 html body a{color:${accent}}
 html body [style*="background:#fff;" i],html body [style*="background: white;" i]{background:${paper}!important;color:${fg}!important}
 `
 doc.head.append(style)
 const nested=f=>{try{if(f.contentDocument?.body)skinTool56(f.contentDocument)}catch{}}
 doc.querySelectorAll('iframe').forEach(nested)
 doc.addEventListener('load',e=>{if(e.target.tagName==='IFRAME')nested(e.target)},true)
}
