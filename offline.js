// Change the revision when editing files manually.
const revision='ue88-photo-pack'
const scope=self.registration.scope
const prefix='uniease-static:'+encodeURIComponent(scope)+':'
const version=prefix+revision
const speech77=["book/voice/lex77.bin", "book/voice/data77.json", "book/voice/player77.js", "book/voice/ort-wasm-simd-threaded.mjs", "book/voice/ort.wasm.min.js", "book/voice/assets77.js", "book/voice/speech77.js"]
const core=[...speech77,"book/pdf.min.mjs","book/pdf.worker.min.mjs","book/ocr74.js","soft71.js","book/upgrade7.css","book/upgrade7.js","book/vendor/fsrs.js","book/plus6.js","book/plus6.css","session6.js","bridge6.js","tool-backup.js", "archive.js", "book/app.js", "book/index.html", "book/knowledge.js", "book/manage.js", "book/pin.js", "book/styles.css", "fonts/Bold.woff", "fonts/BoldItalic.woff", "fonts/Italic.woff", "fonts/Regular.woff", "icon180.png", "icon192.png", "icon512.png", "index.html", "library73.js", "manifest.webmanifest", "motion63.js", "night.js", "notes.js", "recent.css", "recent.js", "serif.css", "tools/guide.js", "tools/hospital.js", "ui68.css", "ui68.js", "vault-29.js", "vintage.css"]
const models=['book/vendor/engine75.js','book/vendor/english75.js']
const allowed=new Set([...speech77,...models,"book/ocr74.js","soft71.js","book/upgrade7.css","book/upgrade7.js","book/vendor/fsrs.js","book/pdf.min.mjs","book/pdf.worker.min.mjs","book/plus6.js","book/plus6.css","session6.js","bridge6.js","tool-backup.js", "archive.js", "book/app.js", "book/index.html", "book/knowledge.js", "book/manage.js", "book/pin.js", "book/styles.css", "fonts/Bold.woff", "fonts/BoldItalic.woff", "fonts/Italic.woff", "fonts/Regular.woff", "icon180.png", "icon192.png", "icon512.png", "index.html", "library73.js", "manifest.webmanifest", "motion63.js", "night.js", "notes.js", "recent.css", "recent.js", "serif.css", "tools/article/bai/tang-kali-mau-chan-doan-xu-tri.html", "tools/bomtiemdien.html", "tools/bunatri.html", "tools/catalog.js", "tools/dieuchinhnatri.html", "tools/emed-dose.js", "tools/emed-img/001.png", "tools/emed-img/002.png", "tools/emed-img/003.png", "tools/emed-img/004.png", "tools/emed-img/005.png", "tools/emed-img/006.png", "tools/emed-img/007.png", "tools/emed-img/008.png", "tools/emed-img/009.png", "tools/emed-img/010.png", "tools/emed-img/011.png", "tools/emed-img/012.png", "tools/emed-img/013.png", "tools/emed-img/014.jpg", "tools/emed-img/015.png", "tools/emed-img/016.png", "tools/emed-img/017.png", "tools/emed-img/018.png", "tools/emed-img/019.png", "tools/emed-img/020.png", "tools/emed-img/021.png", "tools/emed-img/022.png", "tools/emed-img/023.png", "tools/emed-img/024.png", "tools/emed-img/025.png", "tools/emed-img/026.png", "tools/emed-img/027.png", "tools/emed-img/028.png", "tools/emed-img/029.png", "tools/emed-img/030.png", "tools/emed-img/031.png", "tools/emed-img/032.png", "tools/emed-img/033.png", "tools/emed-img/034.png", "tools/emed-img/035.png", "tools/emed-img/036.png", "tools/emed-img/037.png", "tools/emed-img/038.png", "tools/emed-img/039.png", "tools/emed-img/040.png", "tools/emed-img/041.png", "tools/emed-img/042.png", "tools/emed-img/043.png", "tools/emed-img/044.png", "tools/emed-img/045.png", "tools/emed-img/046.png", "tools/emed-img/047.png", "tools/emed-img/048.png", "tools/emed-img/049.png", "tools/emed-img/050.png", "tools/emed-img/051.png", "tools/emed-img/052.png", "tools/emed-img/053.png", "tools/emed-img/054.png", "tools/emed-img/055.png", "tools/emed-img/056.png", "tools/emed-img/057.png", "tools/emed-img/058.png", "tools/emed-img/059.png", "tools/emed-img/060.png", "tools/emed-img/061.png", "tools/emed-img/062.png", "tools/emed-img/063.png", "tools/emed-img/064.png", "tools/emed-img/065.png", "tools/emed-img/066.png", "tools/emed-img/067.png", "tools/emed-img/068.png", "tools/emed-img/069.png", "tools/emed-img/070.png", "tools/emed-img/071.png", "tools/emed-img/072.png", "tools/emed-img/073.png", "tools/emed-img/074.png", "tools/emed-img/075.png", "tools/emed-img/076.png", "tools/emed-img/077.png", "tools/emed-img/078.png", "tools/emed-img/079.png", "tools/emed-img/080.png", "tools/emed-img/081.png", "tools/emed-img/082.png", "tools/emed-img/083.png", "tools/emed-img/084.png", "tools/emed-img/085.png", "tools/emed-img/086.png", "tools/emed-img/087.png", "tools/emed-img/088.png", "tools/emed-img/089.png", "tools/emed-img/090.png", "tools/emed-img/091.png", "tools/emed-img/092.png", "tools/emed-img/093.png", "tools/emed-img/094.png", "tools/emed-img/095.jpg", "tools/emed-img/096.png", "tools/emed-img/097.png", "tools/emed-img/098.png", "tools/emed-img/099.png", "tools/emed-img/100.png", "tools/emed-img/101.png", "tools/emed-img/102.png", "tools/emed-img/103.png", "tools/emed-img/104.png", "tools/emed-img/105.png", "tools/emed-img/106.png", "tools/emed-refs.webp", "tools/emed.html", "tools/guide.js", "tools/hakali.html", "tools/hospital.html", "tools/hospital.js", "tools/khangsinh.html", "tools/khimaudongmach.html", "tools/kskn.html", "tools/mlct.html", "tools/phanve-98ebde9b2125.jpeg", "tools/phanve.html", "tools/tangkali-97b0538a1c46.png", "tools/tangkali.html", "tools/thangdiem.html", "tools/truyendich.html", "ui68.css", "ui68.js", "vault-29.js", "vintage.css"])
const absolute=name=>new URL(name,scope).href
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(core.map(name=>new Request(absolute(name),{cache:'no-cache'})))
  await Promise.allSettled(models.map(async name=>{
   const r=await fetch(absolute(name),{cache:'reload'})
   if(r.ok&&/javascript/i.test(r.headers.get('content-type')||''))await cache.put(absolute(name),r)
  }))
 })())
})
// Wait for old tabs to close before retiring their cache.
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name)
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||req.headers.has('range')||!req.url.startsWith(scope))return
 const url=new URL(req.url)
 const retry75=url.searchParams.has("retry75")
 url.search='';url.hash=''
 let name=url.href.slice(scope.length)
 if(!name||name==='book/')name+='index.html'
 if(!allowed.has(name))return
 const key=absolute(name)
 const work=(async()=>{
  const cache=await caches.open(version).catch(()=>null)
  const found=cache&&await cache.match(key).catch(()=>null)
  if(found&&!(retry75&&models.includes(name)))return {response:found}
  const response=await fetch(req)
  if(models.includes(name)&&!/javascript/i.test(response.headers.get("content-type")||""))return {response}
  if(cache&&response.status===200&&!response.redirected&&response.type==='basic'&&!/no-store|private/i.test(response.headers.get('cache-control')||'')){
   return {response,write:cache.put(key,response.clone()).catch(()=>{})}
  }
  return {response}
 })()
 event.respondWith(work.then(x=>x.response))
 event.waitUntil(work.then(x=>x.write).catch(()=>{}))
})
