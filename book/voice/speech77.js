'use strict'
importScripts('ort.wasm.min.js','assets77.js?v=88')
const H=768,Q=16,V=1024,cacheName='uniease-voice-turbo77'
let meta,dict,te,ae,pre,step,ac,codec,initializing,tokenRanks
const f32=(a,d)=>new ort.Tensor('float32',a,d)
const i64=a=>new ort.Tensor('int64',BigInt64Array.from(a,BigInt),[1,a.length])
const key=f=>new URL('pack/'+f,location.href).href
async function read(f){
 const spec=voiceFiles77.find(s=>s.file===f)
 const legacy=await oldPack78(key(f))
 if(legacy)return new Uint8Array(await legacy.arrayBuffer())
 const bytes=new Uint8Array(spec.size)
 let at=0
 for(const part of spec.parts){
  const chunk=await part78('get',partKey78(part))
  if(!chunk||chunk.byteLength!==part.size)throw Error('Thiếu '+part.file+'. Hãy tải tiếp hoặc nhập lại gói ZIP.')
  bytes.set(new Uint8Array(chunk),at);at+=chunk.byteLength
 }
 return bytes
}
async function init(){
 const lex=await fetch('lex77.bin')
 dict=await new Response(lex.body.pipeThrough(new DecompressionStream('gzip'))).json()
 meta=await (await fetch('data77.json')).json()
 tokenRanks=new Map(meta.tokenizer.merges.map(([x,y],i)=>[x+' '+y,i]))
 ort.env.wasm.numThreads=1
 ort.env.wasm.proxy=false
 ort.env.wasm.wasmPaths={mjs:new URL('ort-wasm-simd-threaded.mjs',location.href).href}
 ort.env.wasm.wasmBinary=await read('ort-wasm-simd-threaded.wasm')
 const weights=await read('vieneu_v3_heads.npz')
 function matrix(start,count){
  const dv=new DataView(weights.buffer)
  const i=start+30+dv.getUint16(start+26,true)+dv.getUint16(start+28,true)
  const p=i+10+dv.getUint16(i+8,true)
  return new Float32Array(weights.buffer.slice(p,p+count*4))
 }
 te=matrix(0,419*H);ae=matrix(1287358,Q*V*H)
 async function load(name,path,data){
  return ort.InferenceSession.create(await read(name+'.onnx'),{
   executionProviders:['wasm'],executionMode:'sequential',enableMemPattern:false,
   ...(data?{externalData:[{path,data}]}:{})
  })
 }
 let path='vieneu_backbone_shared.data',shared=await read(path)
 pre=await load('vieneu_prefill',path,shared)
 step=await load('vieneu_decode_step',path,shared)
 shared=null
 ac=await load('vieneu_acoustic_cached')
 path='moss_audio_tokenizer_decode_shared.data'
 codec=await load('moss_audio_tokenizer_decode_step',path,await read(path))
}
const viWords={"an": "ˈaːn", "a": "ˈaː", "i": "ˈi", "hi": "hˈi", "my": "mˈi", "the": "tˈɛ", "to": "t̪ˈɔ", "at": "ˈaːɜt̪", "in": "ˈin", "on": "ˈəːn", "he": "hˈɛ", "y": "ˈi", "me": "mˈɛ", "can": "kˈaːn", "may": "mˈaj", "day": "zˈaj", "do": "zˈɔ", "no": "nˈɔ", "so": "sˈɔ", "it": "ˈiɜt̪", "that": "tˈə6t̪", "say": "sˈaj", "not": "nˈoɜt̪", "man": "mˈaːn", "be": "bˈɛ", "ben": "bˈen", "tan": "t̪ˈaːn", "ten": "t̪ˈen", "am": "ˈaːm"}
const nums='không một hai ba bốn năm sáu bảy tám chín'.split(' ')
function number(n){
 if(n.length>4||/^0./.test(n))return [...n].map(x=>nums[x]).join(' ')
 const x=+n,t=Math.floor(x/10)%10,h=Math.floor(x/100)%10,u=x%10
 if(x<10)return nums[x]
 const parts=[]
 if(x>=1000)parts.push(nums[Math.floor(x/1000)],'nghìn')
 if(h||x>=1000&&x%100)parts.push(nums[h],'trăm')
 if(t>1)parts.push(nums[t],'mươi')
 else if(t===1)parts.push('mười')
 else if(u)parts.push('lẻ')
 if(u)parts.push(t>1&&u===1?'mốt':t&&u===5?'lăm':nums[u])
 return parts.join(' ')
}
function phonemes(text){
 const units={kg:'ki lô gam',mg:'mi li gam',ml:'mi li lít',mcg:'mi crô gam','µg':'mi crô gam',mmhg:'mi li mét thủy ngân',mmol:'mi li môn'}
 const viet=text.normalize('NFC').toLowerCase()
 .replace(/(\d+)[.,](\d+)/g,(_,a,b)=>number(a)+' phẩy '+[...b].map(x=>nums[x]).join(' '))
 .replace(/(\d)\s*[-–]\s*(?=\d)/g,'$1 đến ').replace(/-(?=\d)/g,' âm ')
 .replace(/≤/g,' nhỏ hơn hoặc bằng ').replace(/≥/g,' lớn hơn hoặc bằng ').replace(/</g,' nhỏ hơn ').replace(/>/g,' lớn hơn ')
 .replace(/\d+/g,x=>' '+number(x)+' ').replace(/%/g,' phần trăm ').replaceAll('/',' trên ')
 .replace(/[\p{L}]+/gu,w=>units[w]&&Object.hasOwn(units,w)?units[w]:w)
 return viet.replace(/[\p{L}]+/gu,(w,i)=>{
  if(Object.hasOwn(viWords,w)){
   const near=viet.slice(Math.max(i-14,0),i).split(/[.!?,;:]/).pop()+' '+viet.slice(i+w.length,i+w.length+14).split(/[.!?,;:]/)[0]
   if(/[à-ỹ]/.test(near)&&!/(?:^| )(?:the|and|you|hello|with|my|is|not|have|are|it|what|how|your|this|in|can|blood|pressure|world)(?: |$)/.test(near))return viWords[w]
  }
  return Object.hasOwn(dict,w)?dict[w]:w
 }).replace(/\s+/g,' ').replace(/ +([.,!?;:])/g,'$1').trim()
}
const bytes=Array.from({length:256},(_,i)=>i).filter(i=>i>32&&i<127||i>=161&&i<=172||i>=174)
const alphabet=Array.from({length:256},(_,i)=>String.fromCharCode(bytes.includes(i)?i:256+i-bytes.filter(b=>b<i).length))
function tokenize(ph){
 const ids=[16,3],encoder=new TextEncoder()
 for(const [s] of ph.matchAll(/'s|'t|'re|'ve|'m|'ll|'d|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/giu)){
  const a=Array.from(encoder.encode(s),i=>alphabet[i])
  while(a.length>1){
   let best=Infinity,j=-1
   for(let i=0;i<a.length-1;i++){
    const rank=tokenRanks.get(a[i]+' '+a[i+1])
    if(rank<best){best=rank;j=i}
   }
   if(j<0)break
   a.splice(j,2,a[j]+a[j+1])
  }
  for(const p of a)ids.push(meta.tokenizer.vocab[p]??43)
 }
 ids.push(4);return ids
}
function embed(dst,pos,id,codes,anchor){
 for(let j=0;j<H;j++){
  let v=te[id*H+j]+anchor[j]
  if(codes)for(let k=0;k<Q;k++)v+=ae[(k*V+codes[k])*H+j]
  dst[pos*H+j]=v
 }
}
async function run(session,feed){
 const result=await session.run(feed)
 return session.outputNames.map(name=>result[name])
}
function past(out,count){
 const feed={}
 for(let i=0;i<count;i++){
  feed['past_k_'+i]=out[1+i]
  feed['past_v_'+i]=out[1+count+i]
 }
 return feed
}
function pick(hidden,start,channel,previous){
 const table=channel<0?te:ae,base=channel<0?0:channel*V*H
 let max=-Infinity,best=0
 const logits=new Float32Array(channel<0?419:V)
 for(let i=0;i<logits.length;i++){
  let x=0
  const p=base+i*H
  for(let j=0;j<H;j++)x+=table[p+j]*hidden[start+j]
  if(previous?.includes(i))x=x>0?x/1.2:x*1.2
  logits[i]=x
  if(x>max){max=x;best=i}
 }
 if(channel<0)return best
 const top=[]
 for(let k=0;k<25;k++){
  top.push([best,Math.exp((logits[best]-max)/.8)])
  logits[best]=-Infinity;best=0
  for(let i=1;i<V;i++)if(logits[i]>logits[best])best=i
 }
 let r=Math.random()*.95*top.reduce((s,x)=>s+x[1],0)
 for(const [i,p] of top)if((r-=p)<=0)return i
 return top[0][0]
}
function decoder(){
 const state={},links=[]
 function pair(input,output,shape,dtype='int32',val=0){
  const size=shape.reduce((a,b)=>a*b,1)
  state[input]=new ort.Tensor(dtype,dtype==='int32'?new Int32Array(size).fill(val):new Float32Array(size),shape)
  links.push([input,output])
 }
 for(const x of meta.stream.transformer_offsets)pair(x.input_name,x.output_name,x.shape)
 for(const x of meta.stream.attention_caches){
  pair(x.offset_input_name,x.offset_output_name,x.offset_shape)
  for(const t of ['keys','values'])pair(x['cached_'+t+'_input_name'],x['cached_'+t+'_output_name'],x.cache_shape,'float32')
  pair(x.cached_positions_input_name,x.cached_positions_output_name,x.positions_shape,'int32',-1)
 }
 return async frames=>{
  const length=frames.length
  const d=await codec.run({...state,audio_codes:new ort.Tensor('int32',Int32Array.from(frames.flat()),[1,length,Q]),audio_code_lengths:new ort.Tensor('int32',Int32Array.of(length),[1])})
  for(const [a,b] of links)state[a]=d[b]
  const y=d.audio,mono=new Float32Array(d.audio_lengths.data[0])
  for(let i=0;i<mono.length;i++)for(let j=0;j<y.dims[1];j++)mono[i]+=y.data[i+j*y.dims[2]]/y.dims[1]
  return mono
 }
}
async function speak({text,voice,job}){
 const {anchor,codes}=meta.voices[voice],ph=phonemes(text),ids=tokenize(ph),T=ids.length+codes.length
 const emb=new Float32Array(T*H)
 ids.forEach((id,i)=>embed(emb,i,id,null,anchor))
 codes.forEach((row,i)=>embed(emb,ids.length+i,7,row,anchor))
 let out=await run(pre,{inputs_embeds:f32(emb,[1,T,H])})
 const decode=decoder(),history=Array.from({length:Q},()=>[]),frames=[]
 const empty=f32(new Float32Array(0),[1,8,0,96])
 const max=Math.min(300,Math.max(32,Math.ceil(ph.length*1.8+12)))
 for(let t=0;t<max;t++){
  const h=out[0].data,head=new Float32Array(2*H)
  head.set(h.subarray(h.length-H));head.set(te.subarray(5*H,6*H),H)
  let local=await run(ac,{token_emb:f32(head,[1,2,H]),position_ids:i64([0,1]),past_k_0:empty,past_v_0:empty})
  const end=pick(local[0].data,0,-1)===6,row=[]
  for(let k=0;k<Q;k++){
   if(k){
    const p=((k-1)*V+row[k-1])*H
    local=await run(ac,{...past(local,1),token_emb:f32(ae.subarray(p,p+H),[1,1,H]),position_ids:i64([k+1])})
   }
   const n=pick(local[0].data,k?0:H,k,history[k])
   row.push(n);history[k].push(n);if(history[k].length>64)history[k].shift()
  }
  frames.push(row)
  if(end||frames.length===10||t===max-1){
   const pcm=await decode(frames)
   frames.length=0
   postMessage({job,pcm},[pcm.buffer])
  }
  if(end)break
  const next=new Float32Array(H)
  embed(next,0,5,row,anchor)
  out=await run(step,{...past(out,12),inputs_embeds:f32(next,[1,1,H]),position_ids:i64([T+t])})
 }
}
onmessage=async({data})=>{
 try{
  await (initializing??=init())
  if(data.text)await speak(data)
  postMessage({job:data.job,done:true})
 }catch(e){postMessage({job:data.job,error:String(e?.message||e).slice(0,300)})}
}
