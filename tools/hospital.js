const Hospital=(()=>{
const wiki=["Abacavir","Acyclovir","Adefovir dipivoxil","Albendazol","Amikacin","Amoxicillin ± acid clavulanic","Ampicillin ± sulbactam","Amphotericin B","Anidulafungin","Artesunat","Atazanavir","Azithromycin","Aztreonam","Caspofungin","Cefaclor","Cefadroxil","Cefalexin","Cefazolin","Cefdinir","Cefepim","Cefixim","Cefoperazon + sulbactam","Cefoperazon","Cefotaxim","Cefpodoxim","Cefprozil","Ceftazidim + avibactam","Ceftazidim","Ceftolozan + tazobactam","Ceftriaxon","Cefuroxim","Ciprofloxacin","Clarithromycin","Clindamycin","Cloramphenicol","Cloroquin","Cloxacillin","Colistin","Daptomycin","Dolutegravir","Doxycyclin","Efavirenz","Elbasvir + grazoprevir","Emtricitabine + tenofovir disoproxil fumarate","Entecavir","Ertapenem","Erythromycin","Ethambutol","Fluconazol","Foscarnet","Fosfomycin","Ganciclovir","Gentamicin","Imipenem + cilastatin + relebactam","Imipenem + cilastatin","Isoniazid","Itraconazol","Ivermectin","Lamivudin","Ledipasvir + sofosbuvir","Ledipasvir","Levofloxacin","Linezolid","Lopinavir + ritonavir","Mebendazol","Meropenem","Metronidazol","Micafungin","Moxifloxacin","Nevirapin","Nitrofurantoin","Norfloxacin","Nystatin","Ofloxacin","Oseltamivir","Oxacillin","Penicillin G","Penicillin V","Piperacillin + tazobactam","Posaconazol","Praziquantel","Primaquin","Pyrazinamid","Quinin sulfat","Ribavirin","Rifampicin","Ritonavir","Saquinavir","Secnidazol","Sofosbuvir + velpatasvir","Sofosbuvir","Spiramycin","Streptomycin","Teicoplanin","Tenofovir alafenamide","Tenofovir disoproxil fumarate","Ticarcillin + clavulanat","Tigecyclin","Tobramycin","Triclabendazol","Trimethoprim + sulfamethoxazol","Valacyclovir","Valganciclovir","Vancomycin","Voriconazol","Zidovudin"],packs=[["Dobutamin","dobutamin",["250mg/5ml"]],["Noradrenalin","noradrenalin",["1mg/1ml","4mg/4ml","5mg/5ml"]],["Adrenalin","adrenalin",["1mg/1ml"]],["Lidocain 2%","lidocain",["40mg/2ml"]],["Amiodarone","amiodarone",["150mg/3ml"]],["Octreotide (XHTH do vỡ giãn TMTQ)","octreotide",["100mcg/1ml"]],["Diaphylin (Aminophylline)","diaphylin",["240mg/5ml"]],["Terbutalin","terbutalin",["1mg/1ml"]],["Nicardipine","nicardipine",["10mg/10ml"]],["Nitroglycerin","nitroglycerin",["5mg/5ml"]],["Esomeprazole (XHTH do loét)","esomeprazole",["40mg"]],["Pantoprazole (XHTH do loét)","pantoprazole",["40mg"]],["Midazolam","midazolam",["15 mg / 3 mL · 5 mg/mL","5 mg / 1 mL · 5 mg/mL","10 mg / 2 mL · 5 mg/mL","50 mg / 10 mL · 5 mg/mL","2 mg / 2 mL · 1 mg/mL","5 mg / 5 mL · 1 mg/mL","10 mg / 10 mL · 1 mg/mL","50 mg / 50 mL · 1 mg/mL","10 mg / 5 mL · 2 mg/mL","50 mg / 25 mL · 2 mg/mL","100 mg / 50 mL · 2 mg/mL"]],["Fentanyl","fentanyl",["100 mcg / 2 mL · 50 mcg/mL","250 mcg / 5 mL · 50 mcg/mL","500 mcg / 10 mL · 50 mcg/mL","1000 mcg / 20 mL · 50 mcg/mL"]],["Atropine","atropine",["0,25 mg / 1 mL · 0,25 mg/mL","0,6 mg / 1 mL · 0,6 mg/mL","1 mg / 1 mL · 1 mg/mL","8 mg / 20 mL · 0,4 mg/mL"]],["Digoxin","digoxin",["500 mcg / 2 mL · 250 mcg/mL"]]]
const key='uniease.formulary.1', fields=['Mã thuốc','Biệt dược','Hoạt chất','Hàm lượng / quy cách','Dạng bào chế','Đường dùng','Nhà sản xuất','Ghi chú']
const fold=s=>s.trim().normalize('NFC').toLowerCase().replace(/\s+/g,' ')
const search=s=>fold(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')
function validate(a){
 if(!Array.isArray(a)||a.length!==fields.length)throw Error('Cần đủ 8 cột theo mẫu.')
 return a.map((v,i)=>{
  if(typeof v!=='string'||v.length>500||/^[\s]*[=+@-]|[\x00-\x1f]/.test(v))throw Error('Kiểm tra cột '+fields[i]+' (tối đa 500 ký tự, không dùng công thức hoặc xuống dòng).')
  if(!v.trim()&&i<6)throw Error('Thiếu '+fields[i])
  return v.trim()
 })
}
function read(){const a=JSON.parse(localStorage.getItem(key)||'[]');return a.map(validate)}
function safe(){try{return read()}catch{return []}}
function wikiId(a){return wiki.findIndex(n=>fold(n)===fold(a[2]))+1}
function pack(a){
 if(!['tĩnh mạch','iv','tiêm tĩnh mạch','truyền tĩnh mạch'].includes(fold(a[5])))return
 const d=packs.find(([n])=>fold(n)===fold(a[2]))
 if(!d)return
 const strength=v=>fold(v.split(' · ')[0]).replace(/ /g,'').replace(',','.').replace(/[μµ]g/g,'mcg')
 const i=d[2].findIndex(x=>strength(x)===strength(a[3])&&(a[3].includes(' · ')?x===a[3]:true))
 if(i>=0)return {id:d[1],i,label:d[2][i]}
}
function csv(a){return '\uFEFF'+[fields,...a].map(row=>row.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n')}
function parse(s,old){
 const lines=s.replace(/^\uFEFF/,'').split(/\r\n?|\n/).filter(l=>l.trim())
 if(!lines.length)throw Error('Chưa có dữ liệu.')
 const sep=['\t',';',','].find(k=>lines[0].split(k).length===8)
 if(!sep)throw Error('Cần hàng tiêu đề và 8 cột theo mẫu.')
 const seen=new Set(old.map(r=>fold(r[0])))
 const result=[]
 for(const [n,l] of lines.entries()){
  const row=[];let cell='',quote=false
  for(let i=0;i<l.length;i++){
   if(l[i]==='"'){if(quote&&l[i+1]==='"'){cell+='"';i++}else quote=!quote}
   else if(!quote&&l[i]===sep){row.push(cell);cell=''}
   else cell+=l[i]
  }
  row.push(cell)
  if(!n){if(row.some((x,i)=>x.trim()!==fields[i])||row.length!==8)throw Error('Hàng tiêu đề chưa đúng mẫu.');continue}
  try{
   if(quote)throw Error('Dấu ngoặc kép chưa đóng.')
   const a=validate(row),id=fold(a[0])
   if(seen.has(id))throw Error('Trùng mã thuốc '+a[0])
   seen.add(id);result.push(a)
  }catch(e){throw Error('Dòng '+(n+1)+' · '+e.message)}
 }
 if(!result.length)throw Error('Chưa có dòng thuốc dưới tiêu đề.')
 return result
}
return {key,read,safe,fields,validate,search,fold,pack,packs,wiki,wikiId,parse,csv}
})()
