'use strict';
/* HOME MEDICINE: local inventory of home medicines. Records and photos live only in IndexedDB. */
const DB_NAME='home-medicine-inventory',DB_VERSION=1,STORE='products';
const $=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('hm-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('hm-'+k,JSON.stringify(v))}catch{}}};
let db,products=[],lang=store.get('lang','uz')==='ru'?'ru':'uz';
const T=()=>I18N[lang],t=(k,...a)=>{const v=I18N[lang][k];return typeof v==='function'?v(...a):v??k};
const esc=(s='')=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* ---------- database (same name, version and store as before) ---------- */
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(STORE)){const s=d.createObjectStore(STORE,{keyPath:'id'});s.createIndex('name','name');s.createIndex('barcode','barcode');s.createIndex('expiry','expiry')}};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
// Second database: only a cache (records without photos + small thumbnails). It can be deleted and is rebuilt from the main one.
let cdb=null;
function openCache(){return new Promise(resolve=>{try{const r=indexedDB.open('home-medicine-cache',1);r.onupgradeneeded=()=>r.result.createObjectStore('light',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null)}catch{resolve(null)}})}
const ask1=q=>new Promise((resolve,reject)=>{q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
const getFull=id=>ask1(db.transaction(STORE).objectStore(STORE).get(id));
// One transaction for the whole change: either everything is written or nothing is
function write(fn,d=db,st=STORE){return new Promise((resolve,reject)=>{const x=d.transaction(st,'readwrite');x.oncomplete=()=>resolve();x.onabort=x.onerror=()=>reject(x.error||Error('IndexedDB'));fn(x.objectStore(st))})}
const cwrite=fn=>cdb?write(fn,cdb,'light').catch(()=>{}):Promise.resolve();
const dirty=ids=>store.set('dirty',ids);
const sig=ph=>ph.length?ph[0].length+ph[0].slice(-32):'';
const isCut=s=>/^data:image\/(webp|png)/.test(s||'');
async function thumbOf(src){try{const cut=isCut(src);const im=new Image();im.src=src;await im.decode();const k=Math.min(1,(cut?320:480)/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const x=c.getContext('2d');if(!cut){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(im,0,0,c.width,c.height);return cut?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.78)}catch{return src}}
async function lighten(p,old){const ph=fullPhotos(p),{photos,thumb,thumbFor,shoot,...l}=p;l._n=ph.length;l._s=sig(ph);l._c=isCut(ph[0]);l._t=!ph.length?'':thumb&&thumbFor===l._s?thumb:old&&old._s===l._s?old._t:await thumbOf(ph[0]);return l}
let LM=null;
function place1(l){LM=null;const i=products.findIndex(x=>x.id===l.id);i<0?products.push(l):products[i]=l}
async function put(p){dirty([...store.get('dirty',[]),p.id]);await write(s=>s.put(p));const l=await lighten(p,find(p.id));await cwrite(s=>s.put(l));place1(l);dirty(store.get('dirty',[]).filter(x=>x!==p.id))}
async function remove(id){await write(s=>s.delete(id));await cwrite(s=>s.delete(id));products=products.filter(p=>p.id!==id);LM=null}
// Reads the cache and rebuilds only records that are missing in it or were interrupted while saving
async function load(){const ids=new Set(await ask1(db.transaction(STORE).objectStore(STORE).getAllKeys())),bad=new Set(store.get('dirty',[]));let c=[];try{if(cdb)c=await ask1(cdb.transaction('light').objectStore('light').getAll())}catch{}
 const extra=c.filter(l=>!ids.has(l.id));if(extra.length)await cwrite(s=>extra.forEach(l=>s.delete(l.id)));products=c.filter(l=>ids.has(l.id)&&!bad.has(l.id));const have=new Set(products.map(p=>p.id)),todo=[...ids].filter(i=>!have.has(i));await rebuild(todo);dirty([])}
async function rebuild(ids){let n=0;for(const id of ids){const f=await getFull(id);if(!f)continue;const l=await lighten(f);await cwrite(s=>s.put(l));place1(l);if(++n%40===0)render()}}
const refresh=async()=>render();
async function guarded(fn){try{await fn();return true}catch(e){toast(t('saveFail')+(e?.name==='QuotaExceededError'?t('full'):e?.message||e));return false}}
function makeId(){return 'HM-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase()}
function seed(){return [
{id:'HL-005',name:'Shprits bir martalik 5 ml',brand:'HEALTH LINE',category:'Tibbiy buyum',manufacturer:'СП ООО HEALTH LINE, O‘zbekiston',barcode:'4780016400020',volume:'5 ml',needle:'22G × 1¼″; 0,7 × 32 mm',sterile:'Sterile EO',quantity:8,unit:'шт.',remaining:'8 dona',production:'',expiry:'2030-12-31',expiryEstimated:true,expiryPrecision:'year',shelfLife:'5 yil (qadoqda ko‘rsatilgan)',storage:'+5…+40 °C (qadoqda)',purpose:'Bir martalik steril tibbiy shprits.',notes:'8 dona — foydalanuvchi tasdiqlagan EXP faqat yil: 2030. Oy va kun qadoqdagi markirovkadan aniqlashtirilmagan; sana 31.12.2030 texnik ko‘rsatkich sifatida kiritilgan, faqat yil tasdiqlangan.',photos:[],created:Date.now()-1000,updated:Date.now()-1000},
{id:'HL-002',name:'Shprits bir martalik 2 ml',brand:'HEALTH LINE',category:'Tibbiy buyum',manufacturer:'MCHJ HEALTH LINE (qadoqdagi yozuv)',barcode:'4780016400198',volume:'2 ml',needle:'23G × 1¼″; 0,6 × 32 mm',sterile:'Sterile EO',quantity:5,unit:'шт.',remaining:'5 dona',production:'2025-09',expiry:'2030-09-30',shelfLife:'5 yil (foydalanuvchi aytgan)',storage:'+5…+40 °C (qadoqda)',purpose:'Bir martalik tibbiy shprits.',notes:'Sentyabr 2030 — 2025-09 + 5 yil bo‘yicha hisoblangan taxminiy oxirgi oy. Aniq EXP kuni qadoqdan tasdiqlanishi kerak. Sana hozircha hisoblangan.',photos:[],created:Date.now(),updated:Date.now(),expiryEstimated:true},
{id:'UKM-KIDDI-2ML-003',name:'Shprits bir martalik Kiddi 2 ml',brand:'Kiddi',category:'Tibbiy buyum',manufacturer:'UZ-KOREA MEDICAL CO., LTD.',barcode:'',volume:'2 ml',needle:'25G × 1″ (0,5 × 25 mm)',sterile:'Sterile EO; Luer-A Slip',quantity:3,unit:'шт.',remaining:'3 dona',production:'2024-02',expiry:'2029-02-28',shelfLife:'5 yil (qadoqdagi sanalardan hisoblangan)',storage:'Qadoqda ko‘rsatilgan sharoitga rioya qilish',purpose:'Bir martalik steril shprits.',notes:'Rasmda 3 dona ko‘rinadi. Ishlab chiqarilgan sana 02.2024, yaroqlilik muddati 02.2029 deb o‘qildi. EXP oyining oxirgi kuni sifatida 28.02.2029 kiritildi; aniq sana/markirovkani tekshirish kerak. Shtrix-kod raqamlari xira, qayta surat kerak. Suratlar ushbu yozuvga hali biriktirilmagan.',photos:[],created:Date.now(),updated:Date.now(),expiryEstimated:true},
{id:'HL-5ML-2031-001',name:'Shprits bir martalik 5 ml',brand:'HEALTH LINE',category:'Tibbiy buyum',manufacturer:'СП ООО HEALTH LINE, O‘zbekiston',barcode:'4780016400020',volume:'5 ml',needle:'22G × 1¼″; 0,7 × 32 mm',sterile:'Sterile EO',quantity:1,unit:'шт.',remaining:'1 dona',production:'',expiry:'2031-12-31',expiryEstimated:true,expiryPrecision:'year',shelfLife:'5 yil (qadoqda ko‘rsatilgan)',storage:'+5…+40 °C (qadoqda)',purpose:'Bir martalik steril tibbiy shprits.',notes:'1 dona — foydalanuvchi alohida tasdiqlagan EXP faqat yil: 2031. Oy va kun qadoqdagi markirovkadan aniqlashtirilmagan; sana 31.12.2031 texnik ko‘rsatkich sifatida kiritilgan, faqat yil tasdiqlangan.',photos:[],created:Date.now(),updated:Date.now()},
{id:'HL-NAV-5ML-2031-11-003',name:'Shprits bir martalik 5 ml',brand:'HEALTH LINE',category:'Tibbiy buyum',manufacturer:'NAVBAHOR SANOAT, O‘zbekiston',barcode:'4780016404400',volume:'5 ml',needle:'22G × 1¼″; 0,7 × 32 mm',sterile:'Sterile EO',quantity:3,unit:'шт.',remaining:'3 dona',production:'2026-11',expiry:'2031-11-30',expiryEstimated:true,expiryPrecision:'month',shelfLife:'5 yil (qadoqda ko‘rsatilgan)',storage:'+5…+40 °C (qadoqda)',purpose:'Bir martalik steril tibbiy shprits.',notes:'Alohida partiya: 3 dona. Foydalanuvchi tasdiqlagan ishlab chiqarish 11.2026 va EXP 11.2031. Oy/yil tasdiqlangan, aniq kun ko‘rsatilmagan; 30.11.2031 — texnik sana, interfeysda faqat 11.2031 ko‘rsatiladi. Shtrix-kod 4780016404400 deb o‘qildi; EAN-13 nazorat raqami mos keladi. Qadoqda NAVBAHOR SANOAT va HEALTH LINE yozuvlari bor.',photos:[],created:Date.now(),updated:Date.now()},
{id:'CYCLOFERON-2ML-371123',name:'Циклоферон — раствор для инъекций',brand:'Циклоферон',category:'Dori vositasi',manufacturer:'ООО «НТФФ Полисан», Россия',barcode:'4603191002202',volume:'2 ml; 125 mg/ml',needle:'Ампула 2 мл',sterile:'Steril eritma',quantity:3,unit:'ampula',remaining:'3 ampula',production:'',expiry:'2028-10-31',expiryEstimated:true,expiryPrecision:'month',shelfLife:'',storage:'0–25 °C; yorug‘likdan himoyalangan joyda',batch:'371123',purpose:'Meglumin akridonatsetat. Vena ichiga yoki mushak ichiga yuborish uchun eritma. Retsept bo‘yicha.',notes:'Foydalanuvchi tasdiqladi: 3 ta alohida ampula, har biri 2 ml. Qadoqda: 125 mg/ml; seriya 371123; yaroqlilik muddati 10.2028 (oy/yil, aniq kun ko‘rsatilmagan); ishlab chiqaruvchi — ООО «НТФФ Полисан», Rossiya; saqlash 0–25 °C, yorug‘likdan himoyalangan joyda; bolalardan yiroqda; shifokor ko‘rsatmasi bo‘yicha, retsept bilan. Ishlab chiqarilgan sana va saqlash muddati qadoqda ko‘rsatilmagan. Suratlar hozircha yozuvga biriktirilmagan.',photos:[],created:Date.now(),updated:Date.now()}
]}

/* ---------- categories, units, dates ---------- */
const subcategoryMap={'Dori vositasi':['Tabletkalar','Kapsulalar','Ampulalar','Flakonlar','Tomchilar','Eritmalar','Sirop','Kukunlar','Shamchalar','Ingalyatorlar','Spreylar','Mazlar','Boshqa'],'Antibiotik':['Tabletkalar','Kapsulalar','Ampulalar','Flakonlar','Suspenziyalar','Boshqa'],'Vitamin':['Tabletkalar','Kapsulalar','Ampulalar','Sirop','Eritmalar','Tomchilar','Boshqa'],'Tibbiy buyum':['Shpritslar','Ignalar','Tizimlar','Kateterlar','Qo‘lqoplar','Niqoblar','Termometrlar','Bintlar va bog‘lamlar','Shprits va tizimlar','Tibbiy asboblar','Testlar','Sarf materiallari','Boshqa'],'Bog‘lov materiali':['Bintlar','Doka','Paxta','Leykoplastir','Plastirlar','Elastik bint','Steril salfetkalar','Boshqa'],'Antiseptik':['Spirt','Vodorod peroksidi','Yod va brilliant yashil','Eritmalar','Spreylar','Salfetkalar','Boshqa'],'Maz / krem':['Mazlar','Kremlar','Gellar','Boshqa'],'Sirop / suyuqlik':['Sirop','Eritmalar','Tomchilar','Boshqa'],'BAQ / qo‘shimcha':['Kapsulalar','Tabletkalar','Kukunlar','Suyuqliklar','O‘simlik choylari','Boshqa'],'Asbob va jihoz':['Tonometrlar','Termometrlar','Glyukometrlar','Pulsoksimetrlar','Ingalyatorlar','Tibbiy asboblar','Boshqa'],'Parvarish vositasi':['Kremlar','Mazlar','Gellar','Gigiyena vositalari','Boshqa'],'Bolalar uchun':['Sirop','Tomchilar','Shamchalar','Kremlar','Gigiyena vositalari','Boshqa'],'Boshqa':['Boshqa']};
const UNITS=['шт.','qadoq','ampula','tabletka','kapsula','flakon','tube','banka','boshqa'];
const TINT={'Tibbiy buyum':'#7cc6ff','Dori vositasi':'#ff9f8f','Antibiotik':'#6fe0a0','Vitamin':'#ffb45e','BAQ / qo‘shimcha':'#a5dd80','Antiseptik':'#5fe0be','Maz / krem':'#67dfd6','Sirop / suyuqlik':'#e2a26c','Parvarish vositasi':'#ffa5cb','Bog‘lov materiali':'#86b4ff','Asbob va jihoz':'#b39dff','Bolalar uchun':'#ffc0a8','Boshqa':'#d3b08a'};
const CAT_ICON={'Tibbiy buyum':'syringe','Dori vositasi':'pill','Antibiotik':'microbe','Vitamin':'tangerine','BAQ / qo‘shimcha':'herb','Antiseptik':'alcohol','Maz / krem':'tube','Sirop / suyuqlik':'syrup','Parvarish vositasi':'lotion-bottle','Bog‘lov materiali':'adhesive-bandage','Asbob va jihoz':'stethoscope','Bolalar uchun':'baby-bottle','Boshqa':'package'};
const SUB_ICON={'Shpritslar':'syringe','Ignalar':'sewing-needle','Tizimlar':'iv','Shprits va tizimlar':'iv','Kateterlar':'iv','Qo‘lqoplar':'gloves','Niqoblar':'mask','Testlar':'test-tube','Tibbiy asboblar':'scissors','Sarf materiallari':'package','Bintlar va bog‘lamlar':'gauze','Bintlar':'gauze','Doka':'gauze','Elastik bint':'gauze','Paxta':'cotton','Paxta va doka':'cotton','Leykoplastir':'plasterroll','Plastirlar':'adhesive-bandage','Steril salfetkalar':'sponge','Salfetkalar':'sponge','Termometrlar':'thermometer','Tonometrlar':'tonometer','Glyukometrlar':'glucometer','Pulsoksimetrlar':'tonometer','Ingalyatorlar':'inhaler','Ampulalar':'ampoule','Tabletkalar':'blister','Kapsulalar':'pill','Flakonlar':'vial','Suspenziyalar':'syrup','Tomchilar':'dropper','Eritmalar':'vial','Suyuqliklar':'droplet','Sirop':'syrup','Kukunlar':'sachet','Shamchalar':'suppository','Spreylar':'spray','Spirt':'alcohol','Vodorod peroksidi':'alcohol','Yod va brilliant yashil':'dropper','Mazlar':'tube','Kremlar':'tube','Gellar':'tube','Gigiyena vositalari':'soap','O‘simlik choylari':'herb'};
const med=(n,c='')=>{const i=Math.max(0,MED.indexOf(n));return `<i class="med ${c}" aria-hidden="true" style="background-position:${(i%MED_COLS)*100/(MED_COLS-1)}% ${Math.floor(i/MED_COLS)*100/(MED_ROWS-1)}%"></i>`};
// Words in a product name -> category and subcategory (Uzbek and Russian)
const RULES=[[/shprits|шприц/,'Tibbiy buyum','Shpritslar'],[/leykoplast|лейкопласт/,'Bog‘lov materiali','Leykoplastir'],[/plastir|пластыр/,'Bog‘lov materiali','Plastirlar'],[/elastik bint|эластичн/,'Bog‘lov materiali','Elastik bint'],[/(^| )bint|(^| )бинт/,'Bog‘lov materiali','Bintlar'],[/(^| )doka|марл/,'Bog‘lov materiali','Doka'],[/paxta|(^| )вата/,'Bog‘lov materiali','Paxta'],[/salfetka|салфетк/,'Bog‘lov materiali','Steril salfetkalar'],[/qo'lqop|перчатк/,'Tibbiy buyum','Qo‘lqoplar'],[/niqob|маск[аи]/,'Tibbiy buyum','Niqoblar'],[/kateter|катетер/,'Tibbiy buyum','Kateterlar'],[/tonometr|тонометр/,'Asbob va jihoz','Tonometrlar'],[/termometr|термометр|градусник/,'Asbob va jihoz','Termometrlar'],[/gl[yu]+kometr|глюкометр/,'Asbob va jihoz','Glyukometrlar'],[/pulsoksimetr|пульсоксиметр/,'Asbob va jihoz','Pulsoksimetrlar'],[/ingalyator|nebulayzer|ингалятор|небулайзер/,'Asbob va jihoz','Ingalyatorlar'],[/peroksid|перекис/,'Antiseptik','Vodorod peroksidi'],[/(^| )spirt|(^| )спирт|xlorgeksidin|хлоргексидин/,'Antiseptik','Spirt'],[/(^| )yod( |$)|(^| )йод( |$)|зеленка/,'Antiseptik','Yod va brilliant yashil'],[/ampul|ампул/,'Dori vositasi','Ampulalar'],[/tablet|таблет/,'Dori vositasi','Tabletkalar'],[/kapsul|капсул/,'Dori vositasi','Kapsulalar'],[/sirop|сироп/,'Sirop / suyuqlik','Sirop'],[/tomchi|капли/,'Dori vositasi','Tomchilar'],[/shamcha|суппозитор|свечи/,'Dori vositasi','Shamchalar'],[/(^| )krem|(^| )крем/,'Maz / krem','Kremlar'],[/(^| )gel( |$)|(^| )гель/,'Maz / krem','Gellar'],[/(^| )maz( |$)|(^| )мазь/,'Maz / krem','Mazlar'],[/sprey|спрей/,'Dori vositasi','Spreylar'],[/flakon|флакон/,'Dori vositasi','Flakonlar'],[/vitamin|витамин/,'Vitamin','']];
const ruleOf=s=>{const n=norm(s);return RULES.find(x=>x[0].test(n))};
const label=v=>lang==='ru'?(VAL_RU[v]||v):v;
const norm=s=>String(s??'').toLowerCase().replace(/[‘’ʻʼ`´]/g,"'").replace(/ё/g,'е').replace(/\s+/g,' ').trim();
// Typed text -> value already used in the data (case, apostrophes and Russian label do not create duplicates)
const canon=(v,list)=>list.find(x=>norm(x)===norm(v)||norm(VAL_RU[x])===norm(v))||v.trim();
const uniq=a=>[...new Set(a.filter(Boolean))];
const catOf=p=>p.category||'Boshqa';
const allCats=()=>uniq([...Object.keys(subcategoryMap),...products.map(catOf)]);
const allSubs=()=>uniq([...Object.values(subcategoryMap).flat(),...products.map(p=>p.subcategory)]);
function subOf(p){return p.subcategory||ruleOf((p.name||'')+' '+(p.volume||'')+' '+(p.unit||''))?.[2]||'Boshqa'}
const iconOf=p=>SUB_ICON[subOf(p)]||CAT_ICON[catOf(p)]||'package';
const catIcon=c=>CAT_ICON[c]||'package',subIcon=(s,c)=>SUB_ICON[s]||catIcon(c);
const tintOf=p=>TINT[catOf(p)]||'#9db0a8';
const unitKey=u=>{const n=norm(u);return !n||['dona','шт','шт.','штук'].includes(n)?'шт.':u.trim()};
const unitLabel=u=>UNIT[lang][unitKey(u)]||unitKey(u);
const hasQty=p=>p.quantity!==null&&p.quantity!==undefined&&p.quantity!==''&&Number.isFinite(Number(p.quantity));
const num=n=>String(Math.round(Number(n)*1000)/1000).replace('.',',');
function unitTotals(items){const m={};items.forEach(p=>{if(hasQty(p)){const u=unitKey(p.unit);m[u]=(m[u]||0)+Number(p.quantity)}});return m}
const totalsText=items=>Object.entries(unitTotals(items)).map(([u,n])=>num(n)+' '+unitLabel(u)).join(' · ');
function stockOf(p){if(!hasQty(p))return 'unknown';const q=Number(p.quantity),m=p.minQty===null||p.minQty===undefined||p.minQty===''?1:Number(p.minQty);return q<=0?'none':q<=m?'low':'has'}
// The stored expiry date is the last day of the known period; precision says how much of it is real
// The old form cleared the "estimated" flag on every save; these two starter dates were never confirmed to the day
const MONTH_ONLY={'HL-002':'2030-09-30','UKM-KIDDI-2ML-003':'2029-02-28'};
const estimated=p=>!!p.expiryEstimated||!p.expiryPrecision&&MONTH_ONLY[p.id]===p.expiry;
const precOf=p=>!p.expiry?'':p.expiryPrecision||(estimated(p)?'month':'day');
const assumed=p=>!!p.expiry&&(p.expiryAssumed??(estimated(p)&&!p.expiryPrecision));
function expText(p){if(!p.expiry)return '';const [y,m,d]=p.expiry.split('-'),k=precOf(p);return (assumed(p)?'~':'')+(k==='year'?y:k==='month'?m+'.'+y:d+'.'+m+'.'+y)}
const daysLeft=p=>Math.floor((new Date(p.expiry+'T23:59:59')-new Date())/864e5);
function expState(p){if(!p.expiry||isNaN(new Date(p.expiry+'T12:00:00')))return 'unknown';const d=daysLeft(p);return d<0?'expired':d<=30?'soon30':d<=90?'soon':'ok'}
const EXP_ICON={ok:'check',soon:'clock',soon30:'triangle-alert',expired:'bad',unknown:'unknown'};
const expMatch=(p,f)=>{const s=expState(p);return s===f||(f==='soon'&&s==='soon30')};
const ymText=v=>!v?'':/^\d{4}-\d{2}$/.test(v)?v.slice(5)+'.'+v.slice(0,4):v;
const fullPhotos=p=>Array.isArray(p?.photos)?p.photos:[];
const find=id=>products.find(p=>p.id===id);

/* ---------- series: one product with different expiry dates is stored as separate records and shown together or apart ---------- */
const lotKeys=new WeakMap(),lotKey=p=>{let k=lotKeys.get(p);if(!k)lotKeys.set(p,k=[norm(p.name),norm(p.volume),norm(makerOf(p)),unitKey(p.unit)].join('|'));return k};
const joinOn=()=>S.lots!=='split';
const byExp=(a,b)=>(a.expiry||'9')<(b.expiry||'9')?-1:(a.expiry||'9')>(b.expiry||'9')?1:0;
const lotMap=()=>{if(LM)return LM;LM=new Map();for(const p of products){const k=lotKey(p);LM.has(k)?LM.get(k).push(p):LM.set(k,[p])}for(const l of LM.values())l.sort(byExp);return LM};
const lotsOf=p=>lotMap().get(lotKey(p))||[p];
// The joined row shows the whole quantity and the earliest date among the series that are still in stock
function joined(list){if(!joinOn())return list;const m=new Map();for(const p of list){const k=lotKey(p);m.has(k)?m.get(k).push(p):m.set(k,[p])}
 return [...m.values()].map(l=>{if(l.length<2)return l[0];l=[...l].sort(byExp);const f=l.find(p=>stockOf(p)!=='none')||l[0],q=l.filter(hasQty),mins=l.map(p=>p.minQty).filter(x=>x!=null&&x!=='').map(Number);return {...f,quantity:q.length?q.reduce((a,p)=>a+Number(p.quantity),0):null,minQty:mins.length?Math.max(...mins):null,created:Math.max(...l.map(p=>p.created||0)),_lots:l.length}})}
const lotsWord=n=>lang!=='ru'?t('lots'):n%10===1&&n%100!==11?'серия':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'серии':'серий';
const lotTag=p=>p._lots?`<span class="lt" title="${p._lots} ${lotsWord(p._lots)}">${ico('layers')}${p._lots}<span class="sr"> ${lotsWord(p._lots)}</span></span> `:'';

/* ---------- catalogue ---------- */
const F0={cat:'',sub:'',types:[],exp:[],stock:[],vol:[],maker:[],brand:[]};
const typeKey=p=>catOf(p)+'\t'+subOf(p),brandOf=p=>p.brand||'—',makerOf=p=>String(p.manufacturer||'').replace(/\s*\([^)]*\)/g,'').trim()||'—';
// "5ml", "5,0 мл" and "5 ml" are one volume. If the field is empty, the size is taken from the name.
const VU={ml:['ml',0,1],'мл':['ml',0,1],l:['l',0,1e3],'л':['l',0,1e3],mkg:['mkg',1,.001],'мкг':['mkg',1,.001],mg:['mg',1,1],'мг':['mg',1,1],g:['g',1,1e3],'г':['g',1,1e3],gr:['g',1,1e3],'гр':['g',1,1e3],kg:['kg',1,1e6],'кг':['kg',1,1e6],mm:['mm',2,1],'мм':['mm',2,1],sm:['sm',2,10],cm:['sm',2,10],'см':['sm',2,10],m:['m',2,1e3],'м':['m',2,1e3],'%':['%',3,1]};
const VRU={ml:'мл',l:'л',mkg:'мкг',mg:'мг',g:'г',kg:'кг',mm:'мм',sm:'см',m:'м'};
const vre=/(\d+(?:[.,]\d+)?)\s*(ml|мл|mkg|мкг|mg|мг|mm|мм|sm|cm|см|kg|кг|gr|гр|g|г|l|л|m|м|%)(?![a-zа-я])/;
const vols=new WeakMap();
function volOf(p){let v=vols.get(p);if(v)return v;const raw=volShort(p),m=raw.toLowerCase().match(vre)||(!raw&&String(p.name||'').toLowerCase().match(vre));
 if(m){const n=+m[1].replace(',','.'),u=VU[m[2]];v={k:n+' '+u[0],r:u[1]*1e10+n*u[2]}}else v=raw?{k:raw.toLowerCase(),r:9e10}:{k:'—',r:null};vols.set(p,v);return v}
const volKey=p=>volOf(p).k,volLabel=k=>k==='—'?t('noVol'):k.replace(/^(\d+)(?:\.(\d+))? (\S+)$/,(_,a,b,u)=>a+(b?','+b:'')+' '+(lang==='ru'&&VRU[u]||u));
// Main facts in one short line: "2 мл · 125 мг/мл · №5"
const loc=x=>lang==='ru'?String(x).replace(/(^|[\d\s/])(ml|mkg|mg|kg|mm|sm|g|l)(?=$|[\s/;,.)])/gi,(_,a,u)=>a+(VRU[u.toLowerCase()]||u)):String(x);
const spec=p=>{const v=String(p.volume||'').split(';').map(x=>loc(x.trim())).filter(Boolean);if(!v.length&&volKey(p)!=='—')v.push(volLabel(volKey(p)));if(p.packSize)v.push('№'+num(p.packSize));return v.join(' · ')};
const volRank=k=>{const p=products.find(x=>volKey(x)===k);return p?volOf(p).r??1e12:1e12};
let F={...F0},S={sort:'added',dir:1,group:'none',view:'tile',closed:[],lots:'join',...store.get('view',{})};
const SORTS={added:['num',p=>p.created||p.updated||0,1],name:['text',p=>p.name,0],qty:['num',p=>hasQty(p)?Number(p.quantity):null,1],expiry:['expiry',p=>p.expiry||null,0],category:['text',p=>label(catOf(p)),0],sub:['text',p=>label(subOf(p)),0],brand:['text',p=>p.brand||null,0],maker:['text',p=>makerOf(p)==='—'?null:makerOf(p),0],volume:['num',p=>volOf(p).r,0]};
if(!SORTS[S.sort])S.sort='added';
const GROUPS={none:null,category:catOf,sub:subOf,volume:volKey,maker:makerOf,expiry:expState,brand:brandOf};
if(!(S.group in GROUPS))S.group='none';
const VIEWS=['big','tile','small','list','dense'],isList=()=>S.view==='list'||S.view==='dense';if(!VIEWS.includes(S.view))S.view='tile';
const hays=new WeakMap();
const hay=p=>{let h=hays.get(p);if(!h)hays.set(p,h=hay0(p));return h};
const hay0=p=>norm([p.name,p.brand,p.manufacturer,p.barcode,catOf(p),label(catOf(p)),subOf(p),label(subOf(p)),p.volume,volLabel(volKey(p)),spec(p),spec(p).replace(/ · /g,' '),p.needle,p.batch,p.purpose,p.notes,p.simple?.ru?.helps,p.simple?.uz?.helps].join(' '));
function pass(p,skip,words){if(skip!=='types'&&(F.cat&&catOf(p)!==F.cat||F.sub&&subOf(p)!==F.sub||F.types.length&&!F.types.includes(typeKey(p))))return false;
 if(skip!=='exp'&&F.exp.length&&!F.exp.some(e=>expMatch(p,e)))return false;for(const [k,f] of KEYS)if(k!==skip&&F[k].length&&!F[k].includes(f(p)))return false;if(!words.length)return true;const h=hay(p);return words.every(w=>h.includes(w))}
// A small last series is not a shortage while other series of the same product are in stock
const stockAll=p=>{if(!joinOn())return stockOf(p);const l=lotsOf(p);return l.length<2?stockOf(p):stockOf(joined(l)[0])};
const KEYS=[['stock',p=>stockAll(p)],['vol',p=>volKey(p)],['maker',makerOf],['brand',brandOf]],query=()=>norm($('search').value).split(' ').filter(Boolean);
function visible(){const words=query();
 const a=joined(products.filter(p=>pass(p,'',words)));
 const [,val]=SORTS[S.sort],k=S.dir?-1:1;
 return a.map((p,i)=>[p,val(p),i]).sort((x,y)=>{const a=x[1],b=y[1];if(a==null||a===''||b==null||b==='')return (a==null||a==='')-(b==null||b==='')||x[2]-y[2];const c=typeof a==='number'?a-b:String(a).localeCompare(String(b),lang,{numeric:true});return c*k||x[2]-y[2]}).map(x=>x[0])}
const dirWord=(k,d)=>T()['d_'+(k==='added'?'added':SORTS[k][0])][d?1:0],dirText=()=>dirWord(S.sort,S.dir);
const expBadge=(p,s)=>`<span class="exp is-${s}" title="${t(s)}">${ico(EXP_ICON[s])}<span class="sr">${t(s)}</span>${esc(expText(p)||'EXP ?')}</span>`;
const qtyHtml=(p,st)=>`<span class="qty ${st==='none'?'zero':st==='low'?'low':''}">${hasQty(p)?num(p.quantity):'?'}</span>`;
const zoomAttr=p=>`data-act="zoom" data-id="${esc(p.id)}" data-i="0" aria-label="${t('zoom')}: ${esc(p.name)}"`;
const infoAttr=p=>`data-act="info" data-id="${esc(p.id)}" aria-label="${t('info')}: ${esc(p.name)}"`;
const thumb=p=>`<img ${p._c?'class="cut" ':''}data-id="${esc(p.id)}" alt="" decoding="async">`;
const volShort=p=>String(p.volume||'').split(';')[0].trim();
function shot(p){return p._n?`<button class="shot" type="button" ${zoomAttr(p)}>${thumb(p)}${p._n<2?'':`<span class="count">${ico('images')}${p._n}</span>`}</button>`
 :`<button class="shot nophoto" type="button" data-act="addphoto" data-id="${esc(p.id)}" aria-label="${t('addPhoto')}: ${esc(p.name)}" title="${t('addPhoto')}">${med(iconOf(p))}<span class="count">${ico('camera')}</span></button>`}
function card(p){const s=expState(p),st=stockOf(p),tint=`style="--tint:${tintOf(p)}"`;
 if(S.view==='dense')return `<article class="line slim x-${s}" ${tint}><button class="main" type="button" ${infoAttr(p)}>${med(iconOf(p))}<span class="nm">${esc(p.name)}</span><small class="sp">${lotTag(p)}${esc(spec(p))}</small>${qtyHtml(p,st)}<span class="u">${esc(unitLabel(p.unit))}</span><span class="ex is-${s}">${s==='ok'?'':ico(EXP_ICON[s])}<span class="sr">${t(s)}</span>${esc(expText(p)||'—')}</span></button></article>`;
 if(S.view==='list'){const mk=makerOf(p);return `<article class="line x-${s}" ${tint}><button class="pic" type="button" ${p._n?zoomAttr(p):infoAttr(p)+' tabindex="-1"'}>${p._n?thumb(p):med(iconOf(p))}</button><button class="main" type="button" ${infoAttr(p)}><span class="tx"><span class="nm">${esc(p.name)}</span><span class="l2"><span class="v">${lotTag(p)}${esc(spec(p))}</span><span class="mk">${mk==='—'?'':esc(mk)}</span></span></span>${qtyHtml(p,st)}<span class="u">${esc(unitLabel(p.unit))}</span><span class="ex is-${s}">${s==='ok'?'':ico(EXP_ICON[s])}<span class="sr">${t(s)}</span>${esc(expText(p)||'—')}</span></button></article>`}
 if(S.view==='small')return `<article class="mini x-${s}" ${tint}><button class="pic ${p._n?'':'nophoto'}" type="button" ${p._n?zoomAttr(p):infoAttr(p)+' tabindex="-1"'}>${p._n?thumb(p):med(iconOf(p))}</button>${s==='ok'?'':`<span class="flag is-${s}" title="${t(s)}">${ico(EXP_ICON[s])}</span>`}<button class="main" type="button" ${infoAttr(p)}><span class="q">${qtyHtml(p,st)}<span class="u">${esc(unitLabel(p.unit))}</span></span><span class="nm">${esc(p.name)}</span><span class="spec">${lotTag(p)}${esc(spec(p))}</span></button></article>`;
 return `<article class="card x-${s}" ${tint}><div style="position:relative">${shot(p)}${expBadge(p,s)}</div>
<button class="more" type="button" ${infoAttr(p)} title="${t('info')}"><span>${ico('info')}</span></button>
<div class="body"><h3>${esc(p.name)}</h3><p class="spec">${lotTag(p)}${esc(spec(p))}</p><div class="row">${qtyHtml(p,st)}<span class="u">${esc(unitLabel(p.unit))}</span><span class="vol" title="${esc(label(catOf(p)))}">${p._n?med(iconOf(p)):''}<span>${esc(p.brand&&!norm(p.name).includes(norm(p.brand))?p.brand:'')}</span></span></div></div></article>`}
// Long catalogues are drawn in portions while scrolling
const PAGE={big:16,dense:160,tile:40,small:100,list:120};let parts=[],shown=0;
function paint(root){root.querySelectorAll('img[data-id]:not([src])').forEach(im=>{im.src=find2.get(im.dataset.id)?._t||''})}
let find2=new Map();
function fill(){const l=$('list');l.querySelector('.tail')?.remove();const n=Math.min(parts.length,Math.max(shown,l.childElementCount));const from=l.childElementCount;if(n>from){l.insertAdjacentHTML('beforeend',parts.slice(from,n).join(''));paint(l)}if(n<parts.length){l.insertAdjacentHTML('beforeend','<div class="tail"></div>');tailIO.observe(l.lastElementChild)}}
const tailIO=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){tailIO.disconnect();shown+=PAGE[S.view];fill()}},{rootMargin:'1200px'});
function counts(list=joined(products)){const c={},s={};list.forEach(p=>{const k=catOf(p),b=subOf(p);c[k]=(c[k]||0)+1;(s[k]??={})[b]=(s[k][b]||0)+1});return {c,s}}
const byCount=(list,n)=>[...list].sort((a,b)=>(n[b]||0)-(n[a]||0));
const subsOf=(c,n)=>byCount(uniq([...(subcategoryMap[c]||[]),...Object.keys(n.s[c]||{})]),n.s[c]||{});
const typesWord=n=>lang!=='ru'?t('types'):n%10===1&&n%100!==11?'вид':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'вида':'видов';
function strip(){const n=counts(),b=(act,v,icon,name,k,on)=>`<button class="cat" type="button" data-act="${act}" data-v="${esc(v)}" aria-pressed="${!!on}"><span class="ring">${icon}${k?`<b>${k}</b>`:''}</span><span class="nm">${esc(name)}</span></button>`;
 let h;if(!F.cat)h=b('menu','cats',ico('layout-grid'),t('allCats'),0)+`<span class="hurt">${b('ill','',med('stethoscope'),it('title'),0)}</span>`+byCount(allCats(),n.c).map(c=>`<span style="--tint:${TINT[c]||'#9db0a8'}">${b('cat',c,med(catIcon(c)),label(c),n.c[c],F.types.some(x=>x.startsWith(c+'\t')))}</span>`).join('');
 else h=b('cat','',ico('left'),t('all'),0)+`<span style="--tint:${TINT[F.cat]||'#9db0a8'}">${b('sub1','',med(catIcon(F.cat)),label(F.cat),n.c[F.cat],!F.sub)}</span>`+subsOf(F.cat,n).map(s=>`<span style="--tint:${TINT[F.cat]||'#9db0a8'}">${b('sub1',s,med(subIcon(s,F.cat)),label(s),(n.s[F.cat]||{})[s],F.sub===s)}</span>`).join('');
 $('cats').innerHTML=h}
let stripKey='';
function render(){LM=null;document.body.dataset.view=isList()?'list':S.view;find2=new Map(products.map(p=>[p.id,p]));const a=visible(),words=$('search').value.trim(),extra=['types','exp','stock','vol','maker','brand'].filter(k=>F[k].length),nf=Object.values(F).filter(v=>v.length).length;
 strip();const key=F.cat+'|'+S.view;if(key!==stripKey){stripKey=key;$('cats').scrollLeft=0}
 const all=joined(products),ec={};['expired','soon30','soon','unknown'].forEach(k=>ec[k]=joined(products.filter(p=>expMatch(p,k))).length);
 const chip=k=>{const n=ec[k]||0;return `<button class="chip ${n?'':'nil'}" type="button" data-act="exp" data-v="${k}" aria-pressed="${F.exp.includes(k)}"><span class="${F.exp.includes(k)||!n?'':'is-'+k}">${ico(EXP_ICON[k])}</span><b>${n}</b>${t(k)}</button>`};
 $('summary').innerHTML=`<span class="chip stat"><b>${all.length}</b>${typesWord(all.length)}</span>`+Object.entries(unitTotals(products)).map(([u,n])=>`<span class="chip stat"><b>${num(n)}</b>${esc(unitLabel(u))}</span>`).join('')+'<span class="sep"></span>'+['expired','soon30','soon','unknown'].map(chip).join('');
 $('filterBtn').innerHTML=ico('sliders-horizontal')+(nf?`<b>${nf}</b>`:'');
 $('sortRow').innerHTML=`<button type="button" data-act="menu" data-v="sort" aria-haspopup="menu" aria-label="${t('sort')}: ${t('s_'+S.sort)}, ${dirText()}">${ico(S.dir?'arrow-down':'arrow-up')}${t('s_'+S.sort)}</button><button type="button" data-act="menu" data-v="group" aria-haspopup="menu" aria-label="${t('group')}: ${t('g_'+S.group)}">${ico('layers')}<span class="gl">${t('g_'+S.group)}</span></button><button type="button" class="vbtn" data-act="menu" data-v="views" aria-haspopup="menu" aria-label="${t('view')}: ${t('v_'+S.view)}">${ico('v-'+S.view)}${t('view')}${ico('down')}</button>`;
 const tag=(k,name)=>F[k].length>3?`<button class="chip" type="button" data-act="unfilter" data-k="${k}">${t('f_'+k)}: ${F[k].length}${ico('x')}</button>`:F[k].map(v=>`<button class="chip" type="button" data-act="unfilter" data-k="${k}" data-v="${esc(v)}" aria-label="${t('reset')}: ${esc(name(v))}">${esc(name(v))}${ico('x')}</button>`).join('');
 $('active').innerHTML=extra.length||words||F.cat?`<span class="chip stat">${esc(t('found',a.length))}${F.cat&&totalsText(a)?' · '+esc(totalsText(a)):''}</span>`+tag('types',v=>typeName(v))+tag('exp',t)+tag('stock',v=>t('st_'+v))+tag('vol',volLabel)+tag('maker',v=>v)+tag('brand',v=>v)+(nf>1||extra.some(k=>F[k].length>1)?`<button class="chip" type="button" data-act="reset">${t('reset')}</button>`:''):'';
 // Column headers of the compact list: sorting and filtering in one small menu, as in a spreadsheet
 $('cols').innerHTML=!isList()?'':Object.entries(COLS).map(([k,c])=>{const on=c.key==='types'?F.types.length||F.cat:F[c.key].length;return `<button type="button" class="c-${k}${on?' on':''}" data-act="menu" data-v="col-${k}" aria-haspopup="menu">${t('c_'+k)}${S.sort===c.sort?ico(S.dir?'arrow-down':'arrow-up'):on?ico('funnel'):ico('down')}</button>`}).join('');
 const g=GROUPS[S.group];parts=[];
 if(!g)parts=a.map(card);else{const m=new Map();a.forEach(p=>{const k=g(p);m.has(k)?m.get(k).push(p):m.set(k,[p])});const name=k=>S.group==='expiry'?t(k):S.group==='volume'?volLabel(k):label(k),ord=['expired','soon30','soon','ok','unknown'],gi=k=>S.group==='category'?med(catIcon(k)):S.group==='sub'?med(subIcon(k)):'';
  [...m].sort((x,y)=>S.group==='expiry'?ord.indexOf(x[0])-ord.indexOf(y[0]):S.group==='volume'?volRank(x[0])-volRank(y[0]):(x[0]==='—')-(y[0]==='—')||name(x[0]).localeCompare(name(y[0]),lang)).forEach(([k,i])=>{const id=S.group+'\t'+k,shut=S.closed.includes(id);
   parts.push(`<h2 class="group" style="--tint:${S.group==='category'?TINT[k]||'#9db0a8':S.group==='sub'?tintOf(i[0]):'#9db0a8'}"><button type="button" data-act="fold" data-v="${esc(id)}" aria-expanded="${!shut}">${gi(k)}<span>${esc(name(k))}</span><small>${i.length} ${typesWord(i.length)}${totalsText(i)?' · '+esc(totalsText(i)):''}</small>${ico('down')}</button></h2>`);
   if(shut)return;const subs=S.group==='category'?new Map():null;if(subs)i.forEach(p=>{const b=subOf(p);subs.has(b)?subs.get(b).push(p):subs.set(b,[p])});
   if(subs?.size>1)[...subs].sort((x,y)=>label(x[0]).localeCompare(label(y[0]),lang)).forEach(([b,q])=>parts.push(`<h3 class="subgroup">${med(subIcon(b,k))}${esc(label(b))}<small>${esc(totalsText(q)||q.length)}</small></h3>`,...q.map(card)));
   else parts.push(...i.map(card))})}
 const l=$('list'),none=products.length>0;l.className='grid v-'+S.view+(S.view==='dense'?' v-list':S.view==='big'?' v-tile':'');l.innerHTML='';shown=Math.max(shown,PAGE[S.view]);
 if(parts.length)fill();else l.innerHTML=`<div class="void">${F.cat?med(F.sub?subIcon(F.sub,F.cat):catIcon(F.cat)):''}<b>${t(none?'none':'empty')}</b>${t(none?'noneHint':'emptyHint')}<br><button class="solid" type="button" data-act="add">${ico('plus')}${t('add')}</button>${none?`<button class="ghost" type="button" data-act="reset">${t('reset')}</button>`:''}</div>`;
 if(!$('backupView').hidden)renderBackup()}
// New query, filter or order: start from the first portion again
const fresh=()=>{shown=0;render();if(isList()){if(scrollY)scrollTo(0,0);return}const y=$('bar').offsetTop;if(scrollY>y&&$('searchRow').getBoundingClientRect().top<=1)scrollTo(0,$('searchRow').offsetTop)};
function chrome(){document.documentElement.lang=lang;document.title='HOME MEDICINE · '+t('title');$('pageTitle').textContent=t('title');$('search').placeholder=t('search');$('search').setAttribute('aria-label',t('search'));$('searchIcon').innerHTML=ico('search');
 $('langBtn').textContent=t('other');$('helpBtn').innerHTML=ico('unknown');$('helpBtn').title=t('help');$('helpBtn').setAttribute('aria-label',t('help'));$('filterBtn').title=t('filters');$('filterBtn').setAttribute('aria-label',t('filters'));$('addTop').innerHTML=ico('plus')+t('add');
 const b=!$('backupView').hidden,tab=(v,i,on)=>`<button type="button" data-act="${v==='catalog'?v:'view'}" data-v="${v}" ${v==='catalog'?'aria-haspopup="menu" ':''}${on?'aria-current="page"':''}>${ico(i)}${t(v)}</button>`;
 $('tabs').innerHTML=tab('catalog','layout-grid',!b)+tab('backup','archive',b);
 $('dock').innerHTML=tab('catalog','layout-grid',!b)+`<button class="solid" type="button" data-act="add">${ico('plus')}${t('add')}</button>`+tab('backup','archive',b)}
let catalogY=0;
function view(v){const b=v==='backup',was=!$('backupView').hidden;if(!was&&b)catalogY=scrollY;$('backupView').hidden=!b;$('catalogView').hidden=b;chrome();if(b){renderBackup();scrollTo(0,0)}else scrollTo(0,was?catalogY:0)}

/* ---------- dialogs ---------- */
// Focus goes to the window itself, so no button is outlined when it opens
const show=d=>{if(!d.open){d.tabIndex=-1;d.showModal();d.focus({preventScroll:true})}};
const head=(title,extra='')=>`<div class="sh-head"><h2>${esc(title)}</h2>${extra}<button class="ghost sq" type="button" data-act="close" aria-label="${t('close')}" title="${t('close')}">${ico('x')}</button></div>`;
function ask(title,text,ok,cancel,danger=true,onok){return new Promise(done=>{const d=$('ask');d.innerHTML=`<h2>${esc(title)}</h2><p>${esc(text)}</p><div><button class="ghost" type="button" value="">${esc(cancel)}</button><button class="${danger?'danger':'solid'}" type="button" value="1">${esc(ok)}</button></div>`;let r=false;d.querySelectorAll('button').forEach(b=>b.onclick=()=>{r=!!b.value;if(r)onok?.();d.close()});d.onclose=()=>done(r);show(d);d.querySelector('button').focus()})}
let toastTimer;
function toast(msg,undo){const e=$('toast');e.innerHTML=`<p>${esc(msg)}</p>${undo?`<button type="button">${t('undo')}</button>`:''}`;try{e.hidePopover();}catch{}try{e.showPopover()}catch{}if(undo)e.querySelector('button').onclick=()=>{try{e.hidePopover()}catch{}undo()};clearTimeout(toastTimer);toastTimer=setTimeout(()=>{try{e.hidePopover()}catch{}},undo?7000:3500)}
/* ---------- small context menus ---------- */
const typeName=v=>label(v.split('\t')[1]==='Boshqa'?v.split('\t')[0]:v.split('\t')[1]);
const COLS={type:{sort:'sub',key:'types'},name:{sort:'name',key:'brand'},vol:{sort:'volume',key:'vol'},maker:{sort:'maker',key:'maker'},qty:{sort:'qty',key:'stock'},exp:{sort:'expiry',key:'exp'}};
// Nothing ticked means "show everything"; ticking shows only the ticked ones
const curTypes=()=>F.types.length?F.types:F.cat?uniq(products.filter(p=>catOf(p)===F.cat&&(!F.sub||subOf(p)===F.sub)).map(typeKey)):[];
let M=null;
const mi=(act,d,text,{on,icon='',sub='',cls=''}={})=>`<button class="mi ${cls}" type="button" data-act="${act}" ${d} ${on===undefined?'':`aria-pressed="${!!on}"`}>${icon}<span>${esc(text)}</span>${sub?`<small>${esc(sub)}</small>`:''}</button>`;
const box=on=>`<i class="box ${on===2?'part':on?'on':''}">${on===2?ico('minus'):on?ico('check'):''}</i>`;
function checks(key){const words=query(),raw=products.filter(p=>pass(p,key,words)),base=joined(raw);const row=(v,name,n,icon='')=>{const on=F[key].includes(v);return mi('tick',`data-k="${key}" data-v="${esc(v)}"`,name,{on,icon:box(on)+icon,sub:String(n)})},cnt=f=>{const m={};base.forEach(p=>{const k=f(p);m[k]=(m[k]||0)+1});return m};
 const none=key==='types'?!curTypes().length:!F[key].length,all=mi('tickall',`data-k="${key}"`,t('all'),{on:none,icon:box(none)});
 if(key==='types'){const n=counts(base),cur=curTypes();return all+byCount(Object.keys(n.c),n.c).map(c=>{const ks=Object.keys(n.s[c]).map(b=>c+'\t'+b),k=ks.filter(x=>cur.includes(x)).length,st=k===ks.length?1:k?2:0;
   return mi('tick',`data-k="types" data-v="${esc(c)}"`,label(c),{on:st===1,icon:box(st)+med(catIcon(c)),sub:String(n.c[c]),cls:'b'})+(ks.length>1||ks[0]!==c+'\tBoshqa'?byCount(ks.map(x=>x.split('\t')[1]),n.s[c]).map(b=>{const v=c+'\t'+b,on=cur.includes(v);return mi('tick',`data-k="types" data-v="${esc(v)}"`,label(b),{on,icon:box(on)+med(subIcon(b,c)),sub:String(n.s[c][b]),cls:'child'})}).join(''):'')}).join('')}
 if(key==='exp'){const n={};raw.forEach(p=>n[expState(p)]=1);return all+['expired','soon30','soon','ok','unknown'].filter(k=>n[k]||F.exp.includes(k)).map(k=>row(k,t(k),joined(raw.filter(p=>expMatch(p,k))).length,`<span class="is-${k}">${ico(EXP_ICON[k])}</span>`)).join('')}
 if(key==='stock'){const n=cnt(stockAll);return all+['has','low','none','unknown'].filter(k=>n[k]||F.stock.includes(k)).map(k=>row(k,t('st_'+k),n[k]||0)).join('')}
 const n=cnt(KEYS.find(x=>x[0]===key)[1]),ks=uniq([...Object.keys(n),...F[key]]);ks.sort((a,b)=>key==='vol'?volRank(a)-volRank(b):(a==='—')-(b==='—')||a.localeCompare(b,lang,{numeric:true}));
 return (ks.length>10?`<input class="mq" type="search" placeholder="${t('find')}" aria-label="${t('find')}" value="${esc(M?.q||'')}" autocomplete="off">`:'')+all+ks.map(k=>row(k,key==='vol'?volLabel(k):k==='—'?t('notSet'):k,n[k]||0)).join('')}
const mfilter=()=>{const i=$('menu').querySelector('.mq');if(!i)return;const q=norm(M.q=i.value);$('menu').querySelectorAll('.mi[data-act=tick]').forEach(b=>b.hidden=!!q&&!norm(b.textContent).includes(q))};
$('menu').addEventListener('input',mfilter);
const sortPair=k=>[0,1].map(d=>mi('order',`data-v="${k}" data-d="${d}"`,dirWord(k,d),{on:S.sort===k&&S.dir===d,icon:ico(d?'arrow-down':'arrow-up')})).join('');
function menuHtml(v){
 if(v==='views')return `<b class="mh">${t('view')}</b>`+VIEWS.map(k=>mi('layout',`data-v="${k}"`,t('v_'+k),{on:S.view===k,icon:ico('v-'+k),sub:S.view===k?'✓':''})).join('')+`<hr><b class="mh">${t('lotsHead')}</b>`+['join','split'].map(k=>mi('lots',`data-v="${k}"`,t('lots_'+k),{on:joinOn()===(k==='join'),icon:ico(k==='join'?'layers':'list'),sub:joinOn()===(k==='join')?'✓':''})).join('');
 if(v==='sort')return `<b class="mh">${t('sort')}</b>`+Object.keys(SORTS).map(k=>mi('pick',`data-k="sort" data-v="${k}"`,t('s_'+k),{on:S.sort===k,icon:S.sort===k?ico(S.dir?'arrow-down':'arrow-up'):'<i class="gap"></i>',sub:S.sort===k?dirText():''})).join('');
 if(v==='group'){const g=GROUPS[S.group];return `<b class="mh">${t('group')}</b>`+Object.keys(GROUPS).map(k=>mi('pick',`data-k="group" data-v="${k}"`,t('g_'+k),{on:S.group===k,icon:S.group===k?ico('check'):'<i class="gap"></i>'})).join('')+(g?'<hr>'+mi('foldall','data-v="1"',t('foldAll'),{icon:ico('fold')})+mi('foldall','data-v=""',t('openAll'),{icon:ico('unfold')}):'')+`<hr><b class="mh">${t('showOnly')}</b>`+checks({volume:'vol',maker:'maker',brand:'brand',expiry:'exp'}[S.group]||'types')}
 if(v==='filters')return `<b class="mh">${t('filters')}</b>`+['types','vol','maker','brand','exp','stock'].map(k=>mi('menu',`data-v="f-${k}"`,t('f_'+k),{sub:F[k].length?String(F[k].length):'',cls:'go'})+'').join('')+(Object.values(F).some(x=>x.length)?'<hr>'+mi('reset','',t('reset'),{icon:ico('x')}):'');
 if(v==='catalog'){const n=counts(),all=joined(products).length,has=byCount(allCats().filter(c=>n.c[c]),n.c),none=allCats().filter(c=>!n.c[c]);return `<b class="mh">${t('catalog')}</b>`+mi('ill','data-v=""',it('title'),{icon:med('stethoscope'),cls:'b go'})+mi('go','data-v=""',t('allItems'),{on:!F.cat,icon:ico('layout-grid'),sub:String(all),cls:'b'})+has.map(c=>mi('go',`data-v="${esc(c)}"`,label(c),{on:F.cat===c&&!F.sub,icon:med(catIcon(c)),sub:String(n.c[c]),cls:'b'})+byCount(Object.keys(n.s[c]),n.s[c]).filter(b=>b!=='Boshqa'||Object.keys(n.s[c]).length>1).map(b=>mi('go',`data-v="${esc(c+'\t'+b)}"`,label(b),{on:F.cat===c&&F.sub===b,icon:med(subIcon(b,c)),sub:String(n.s[c][b]),cls:'child'})).join('')).join('')+(none.length?'<hr>'+none.map(c=>mi('go',`data-v="${esc(c)}"`,label(c),{icon:med(catIcon(c)),sub:'0',cls:'nil'})).join(''):'')}
 if(v==='cats'){const n=counts();return `<div class="cgrid">${byCount(allCats(),n.c).map(k=>`<button class="cat" type="button" data-act="cat" data-v="${esc(k)}" style="--tint:${TINT[k]||'#9db0a8'}"><span class="ring">${med(catIcon(k))}${n.c[k]?`<b>${n.c[k]}</b>`:''}</span><span class="nm">${esc(label(k))}</span></button>`).join('')}</div>`}
 if(v.startsWith('f-'))return mi('menu','data-v="filters"',t('f_'+v.slice(2)),{icon:ico('left'),cls:'b'})+'<hr>'+checks(v.slice(2));
 const c=COLS[v.slice(4)];return sortPair(c.sort)+`<hr>${c.key==='brand'?`<b class="mh">${t('brand')}</b>`:''}`+checks(c.key)}
function menu(v,anchor){const e=$('menu'),inside=anchor&&e.contains(anchor);if(anchor&&!inside)M={r:anchor.getBoundingClientRect(),from:anchor.dataset.v};if(!M)return;const same=M.v===v;if(!same)M.q='';const y=same?e.firstElementChild?.scrollTop||0:0;M.v=v;
 e.innerHTML=`<div class="pop ${v==='cats'?'wide-pop':''} ${same?'':'fresh'}" role="menu" tabindex="-1">${menuHtml(v)}</div>`;try{e.showPopover()}catch{}
 mfilter();const p=e.firstElementChild,W=innerWidth,H=innerHeight,r=M.r,below=H-r.bottom-12,above=r.top-12,up=below<240&&above>below;p.style.maxHeight=Math.min(up?above:below,H*.62)+'px';p.style.left=Math.max(8,Math.min(r.left,W-p.offsetWidth-8))+'px';if(up)p.style.bottom=H-r.top+4+'px';else p.style.top=r.bottom+4+'px';p.scrollTop=y;if(!same)p.focus({preventScroll:true})}
const remenu=()=>{if(M)menu(M.v)};
function closeMenu(){if(!M)return;M=null;try{$('menu').hidePopover()}catch{}$('menu').innerHTML=''}
$('menu').addEventListener('click',e=>{if(e.target===$('menu'))closeMenu()});
document.addEventListener('keydown',e=>{if(!M)return;const p=$('menu').firstElementChild;if(e.key==='Escape'){e.preventDefault();closeMenu()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Tab'){e.preventDefault();const b=[...p.querySelectorAll('button:not([hidden]),input')],i=b.indexOf(document.activeElement),d=e.key==='ArrowUp'||e.shiftKey?-1:1;b[(i+d+b.length)%b.length]?.focus()}});
let mw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==mw){mw=innerWidth;closeMenu()}});
function tick(k,v){const cur=k==='types'?curTypes():F[k];let vs=[v];if(k==='types'&&!v.includes('\t'))vs=uniq(products.filter(p=>catOf(p)===v).map(typeKey));const allOn=vs.every(x=>cur.includes(x));if(k==='types')F.cat=F.sub='';F[k]=allOn?cur.filter(x=>!vs.includes(x)):uniq([...cur,...vs]);if(k==='types'&&F.types.length===uniq(products.map(typeKey)).length)F.types=[]}
function panelHelp(){const d=$('panel'),l=(i,x,c='')=>`<div><span class="${c}">${ico(i)}</span><span>${x}</span></div>`;d.innerHTML=head(t('help'))+`<div class="sh-body"><div class="legend">${l('zoom-in',t('h_photo'))}${l('info',t('h_info'))}</div><div class="lab">${t('h_status')}</div><div class="legend">${['ok','soon','soon30','expired','unknown'].map(k=>l(EXP_ICON[k],t(k),'is-'+k)).join('')}</div><div class="legend" style="margin-top:20px">${l('info',t('h_assumed'))}${l('layers',t('h_low'))}${l('lock',t('h_priv'))}${l('triangle-alert',t('h_med'))}</div></div>`;show(d)}

/* ---------- details ---------- */
let detailId=null,draftQty=null,D=null;
async function details(id,keep){const d=$('details');if(!keep||D?.id!==id||keep==='fresh')D=await getFull(id);const p=D;if(!p)return;if(!keep)draftQty=null;const y=keep?d.querySelector('.sh-body')?.scrollTop:0,open=keep?[...d.querySelectorAll('details')].map(x=>x.open):null;detailId=id;
 const s=expState(p),ph=fullPhotos(p),q=draftQty??(hasQty(p)?Number(p.quantity):null),prec=precOf(p),st=stockAll(p);
 const sec=(title,rows,long)=>{rows=rows.filter(r=>r[1]!==''&&r[1]!=null);return rows.length?`<details class="sec"><summary>${title}${ico('down')}</summary><dl class="${long?'long':''}">${rows.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>`:''};
 const log=(p.stockLog||[]).slice(-8).reverse().map(x=>[new Date(x.t).toLocaleDateString('ru-RU'),`${x.from??'?'} → ${x.to??'?'}`]);
 d.innerHTML=head(t('info'),`<button class="ghost sq" type="button" data-act="edit" data-id="${esc(id)}" aria-label="${t('edit')}" title="${t('edit')}">${ico('pencil')}</button>`)+`<div class="sh-body"><div class="gal ${ph.length>1?'multi':''}">${ph.length?ph.map((_,i)=>`<button class="shot" type="button" data-act="zoom" data-id="${esc(id)}" data-i="${i}" aria-label="${t('zoom')}"><img alt=""></button>`).join(''):`<button class="shot nophoto" type="button" data-act="addphoto" data-id="${esc(id)}" style="--tint:${tintOf(p)}">${med(iconOf(p))}<span class="hint">${ico('camera')}${t('addPhoto')}</span></button>`}</div>
${ph.some(isCut)?swatches():''}<h3 class="d-title">${esc(p.name)}</h3>${spec(p)?`<p class="d-spec">${esc(spec(p))}</p>`:''}<p class="d-sub" style="--tint:${tintOf(p)}">${med(iconOf(p))}${esc(uniq([label(catOf(p)),label(subOf(p))]).join(' · '))}</p>
<div class="facts"><div class="fact"><small>${t('quantity')}</small><div class="step">${`<button type="button" data-act="step" data-v="-1" aria-label="${t('minus')}" ${q?'':'disabled'}>${ico('minus')}</button>`}<span class="big" aria-live="polite">${q==null?'?':num(q)} <em>${esc(unitLabel(p.unit))}</em></span><button type="button" data-act="step" data-v="1" aria-label="${t('plus')}">${ico('plus')}</button></div>${q==null?`<p>${t('noQty')}</p>`:st!=='has'&&draftQty==null?`<p class="${st==='none'?'is-expired':'is-soon'}">${t('st_'+st)}</p>`:''}</div>
<div class="fact"><small>EXP</small><div class="big is-${s}">${ico(EXP_ICON[s])}${esc(expText(p)||'—')}</div><p><span class="is-${s}">${t(s)}</span>${assumed(p)?'<br>'+t('p_assumed'):prec==='year'||prec==='month'?'<br>'+t('p_'+prec):''}</p></div>
${draftQty!=null&&draftQty!==(hasQty(p)?Number(p.quantity):null)?`<button class="solid" type="button" data-act="saveqty">${ico('check')}${t('saveQty')}: ${hasQty(p)?num(p.quantity):'?'} → ${num(draftQty)}</button>`:''}</div>
${p.simple?.ban?`<p class="ilred">${ico('triangle-alert')}<span>${esc(p.simple.ban[lang]||p.simple.ban.ru)}</span></p>`:''}${lots(p)}
${leafUrl(p)||leafShot(p)>=0?`<button class="ghost wide-btn" type="button" data-act="leaflet">${ico('leaf')}${t('leaflet')}</button>`:''}
${stepLine(p)}${trList(p,ph)}
${simple(p)}${analogCard(p)}
${sec(t('sec_main'),[[t('brand'),p.brand],[t('manufacturer'),p.manufacturer],[t('volume'),p.volume],[t('needle'),p.needle]]).replace('<details','<details open')}
${sec(t('sec_stock'),[[t('remaining'),p.remaining],[t('packSize'),p.packSize],[t('packs'),p.packs],[t('minQty'),p.minQty],...log])}
${sec(t('sec_dates'),[[t('production'),ymText(p.production)],[t('expiry'),expText(p)],[t('batch'),p.batch],[t('shelfLife'),p.shelfLife]])}
${sec(t('sec_store'),[[t('sterile'),p.sterile],[t('storage'),p.storage]])}
${sec(t('sec_mark'),[[t('barcode'),p.barcode],[t('purpose'),p.purpose]])}
${sec(t('sec_notes'),[['',p.notes]],true)}</div><div class="sh-foot"><button class="danger sq" type="button" data-act="del" data-id="${esc(id)}" aria-label="${t('del')}" title="${t('del')}">${ico('trash')}</button><button class="solid" type="button" data-act="edit" data-id="${esc(id)}">${ico('pencil')}${t('edit')}</button></div>`;
 d.querySelectorAll('.gal img').forEach((im,i)=>{im.src=ph[i];im.classList.toggle('cut',isCut(ph[i]))});d.querySelectorAll('[data-ph]').forEach(im=>{im.src=ph[im.dataset.ph]});if(open)d.querySelectorAll('details').forEach((x,i)=>{if(open[i]!=null)x.open=open[i]});show(d);d.querySelector('.sh-body').scrollTop=y||0}
function lots(p){const l=lotsOf(p);if(l.length<2)return '';const live=l.filter(x=>stockOf(x)!=='none'&&x.expiry&&expState(x)!=='expired');
 return `<section class="lots"><b class="plw">${t('lotsHead')}: ${esc(totalsText(l))}</b>${l.map(x=>{const s=expState(x);return `<button class="lot" type="button" data-act="lot" data-id="${esc(x.id)}" aria-pressed="${x.id===p.id}"><b>${hasQty(x)?num(x.quantity):'?'}</b><span>${esc(unitLabel(x.unit))}<small>${x.batch?esc(t('batchNo')+' '+x.batch):t('noBatch')}</small></span><span class="is-${s}">${ico(EXP_ICON[s])}${esc(expText(x)||'EXP ?')}</span></button>`}).join('')}${live.length>1&&live[0].expiry!==live[1].expiry?`<p>${t('lotsFirst')} ${esc(expText(live[0]))}</p>`:''}<div class="seg" role="group" aria-label="${t('lotsHead')}">${['join','split'].map(k=>`<button type="button" data-act="lots" data-v="${k}" aria-pressed="${joinOn()===(k==='join')}">${t('lots_'+k)}</button>`).join('')}</div></section>`}
// Quantity change made by the owner: keeps a short history and the matching "8 dona" text in step
function withQty(p,to){const from=hasQty(p)?Number(p.quantity):null;if(from===to)return p;const n={...p,quantity:to,stockLog:[...(p.stockLog||[]),{t:Date.now(),from,to}].slice(-50)};const m=String(p.remaining||'').match(/^(\d+)(\s+(?:dona|ampula|шт\.?))$/i);if(m&&Number(m[1])===from&&to!=null)n.remaining=to+m[2];return n}
async function saveQty(){const p=await getFull(detailId);if(!p||draftQty==null)return;if(await guarded(()=>put({...withQty(p,draftQty),updated:Date.now()}))){draftQty=null;await refresh();details(p.id,'fresh');toast(t('saved'))}}
const gone=()=>store.get('deleted-seeds',[]);
async function del(id){const p=await getFull(id);if(!p||!await ask(t('delQ'),t('delT',p.name+(lotsOf(p).length>1?' ('+[p.batch,expText(p)].filter(Boolean).join(', ')+')':'')),t('del'),t('cancel')))return;
 if(!await guarded(()=>remove(id)))return;const isSeed=seed().some(s=>s.id===id);if(isSeed)store.set('deleted-seeds',uniq([...gone(),id]));$('details').close();await refresh();
 toast(t('deleted'),async()=>{if(await guarded(()=>put(p))){store.set('deleted-seeds',gone().filter(x=>x!==id));await refresh()}})}

/* ---------- photos ---------- */
async function readPhoto(file){if(!file.type.startsWith('image/')&&!/\.(jpe?g|png|heic|webp)$/i.test(file.name))throw Error('type');
 const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();const k=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);const s=c.toDataURL('image/jpeg',.85);c.width=c.height=0;if(!s.startsWith('data:image/jpeg'))throw Error('decode');return s}finally{URL.revokeObjectURL(url)}}
async function readPhotos(files){const out=[];let bad=0;for(const f of files){try{out.push(await readPhoto(f))}catch{bad++}}if(bad)toast(t('badPhoto'));return out}
let quickId=null;
$('quickPhoto').onchange=async e=>{const id=quickId,add=await readPhotos([...e.target.files]);e.target.value='';const p=add.length&&await getFull(id);if(!p)return;if(await guarded(()=>put({...p,photos:[...fullPhotos(p),...add],updated:Date.now()}))){await refresh();if($('details').open&&detailId===id)details(id,'fresh');toast(t('photoSaved'))}};

/* ---------- photo background: cut-out photos are transparent, the page paints what is behind them ---------- */
const BGS=['white','grey','mint','sky','sand','rose','green','black'];
let bg=store.get('bg','white');if(!BGS.includes(bg))bg='white';document.documentElement.dataset.bg=bg;
const swatches=()=>`<div class="bgs" role="group" aria-label="${t('photoBg')}">${BGS.map(b=>`<button type="button" data-act="bg" data-v="${b}" aria-pressed="${b===bg}" aria-label="${t('photoBg')}: ${b}"><i class="bg-${b}"></i></button>`).join('')}</div>`;

/* ---------- photo viewer: pinch, drag, double tap, swipe, wheel, keys ---------- */
const V={list:[],i:0,z:1,x:0,y:0,p:new Map()};
// Translation of what is printed on a photo; `tr` is keyed by the photo itself, so deleting or adding photos never mixes them up
const photoText=(p,x)=>{const o=p.tr?.[x.length+x.slice(-24)];const v=o&&typeof o==='object'?o[lang]||o.ru:'';return typeof v==='string'?v:''};
function trList(p,ph){const r=ph.map((x,i)=>[i,photoText(p,x)]).filter(x=>x[1]);return r.length?`<details class="sec trs"><summary>${t('trHead')}${ico('down')}</summary>${r.map(([i,x])=>`<div class="tr"><button type="button" data-act="zoom" data-id="${esc(p.id)}" data-i="${i}" aria-label="${t('zoom')}"><img alt="" data-ph="${i}"></button><p>${esc(x)}</p></div>`).join('')}</details>`:''}
async function openViewer(id,i){const p=await getFull(id);if(!fullPhotos(p).length)return;V.list=fullPhotos(p);V.tr=V.list.map(x=>photoText(p,x));V.i=i;const d=$('viewer');
 d.innerHTML=`<div class="v-head"><b>${esc(p.name)}</b><button class="ghost sq" type="button" data-act="close" aria-label="${t('close')}">${ico('x')}</button></div><div class="v-stage"><img alt="${esc(p.name)}" draggable="false"></div>${V.tr.some(Boolean)?`<details class="v-cap" open><summary>${ico('down')}${t('trHead')}</summary><p></p></details>`:''}${swatches()}<div class="v-foot"><button class="ghost sq" type="button" data-act="vnav" data-v="-1" aria-label="${t('prev')}">${ico('left')}</button><button class="ghost sq" type="button" data-act="vzoom" data-v="-1" aria-label="${t('zoomOut')}">${ico('zoom-out')}</button><span></span><button class="ghost sq" type="button" data-act="vzoom" data-v="1" aria-label="${t('zoomIn')}">${ico('zoom-in')}</button><button class="ghost sq" type="button" data-act="vnav" data-v="1" aria-label="${t('next')}">${ico('right')}</button></div>`;
 const st=d.querySelector('.v-stage');let start=null,lastTap=0;V.p.clear();
 const mid=()=>{const a=[...V.p.values()];return {x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}};
 const begin=()=>{const a=[...V.p.values()];start=a.length>1?{...mid(),z:V.z,ox:V.x,oy:V.y,two:true}:a.length?{x:a[0].x,y:a[0].y,ox:V.x,oy:V.y,at:Date.now()}:null};
 st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);V.p.set(e.pointerId,{x:e.clientX,y:e.clientY});begin()};
 st.onpointermove=e=>{if(!V.p.has(e.pointerId)||!start)return;V.p.set(e.pointerId,{x:e.clientX,y:e.clientY});if(start.two&&V.p.size>1){const m=mid(),r=st.getBoundingClientRect(),z=Math.min(8,Math.max(1,start.z*m.d/start.d)),cx=start.x-r.left-r.width/2,cy=start.y-r.top-r.height/2;V.x=cx-(cx-start.ox)*z/start.z+m.x-start.x;V.y=cy-(cy-start.oy)*z/start.z+m.y-start.y;V.z=z;place()}else if(!start.two){V.x=start.ox+e.clientX-start.x;V.y=V.z>1?start.oy+e.clientY-start.y:0;place(V.z===1)}};
 const up=e=>{if(!V.p.delete(e.pointerId))return;const s=start;if(s&&!s.two&&e.type==='pointerup'){const dx=e.clientX-s.x,dy=e.clientY-s.y;if(V.z===1&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)&&V.list.length>1)return nav(dx<0?1:-1),begin();if(Math.hypot(dx,dy)<10){const n=Date.now();if(n-lastTap<320){lastTap=0;V.z>1?zoomTo(1):zoomTo(3,e)}else lastTap=n}}place();begin()};
 st.onpointerup=st.onpointercancel=up;st.onwheel=e=>{e.preventDefault();zoomTo(V.z*Math.exp(-e.deltaY*.0022),e)};
 nav(0);show(d)}
function nav(k){const n=V.list.length;V.i=(V.i+k+n)%n;V.z=1;V.x=V.y=0;const d=$('viewer');d.querySelector('.v-stage img').src=V.list[V.i];{const c=isCut(V.list[V.i]);d.querySelector('.v-stage').classList.toggle('cutbg',c);d.querySelector('.bgs').hidden=!c}{const c=d.querySelector('.v-cap'),x=V.tr?.[V.i];if(c){c.hidden=!x;const q=c.querySelector('p');q.textContent=x||'';q.scrollTop=0}}d.querySelector('.v-foot span').textContent=(V.i+1)+' / '+n;d.querySelectorAll('[data-act=vnav]').forEach(b=>b.hidden=n<2);place()}
function place(free){const st=$('viewer').querySelector('.v-stage'),im=st.firstElementChild;if(!free){const mx=st.clientWidth*(V.z-1)/2,my=st.clientHeight*(V.z-1)/2;V.x=Math.max(-mx,Math.min(mx,V.x));V.y=Math.max(-my,Math.min(my,V.y))}im.style.transform=`translate(${V.x}px,${V.y}px) scale(${V.z})`}
function zoomTo(z,e){z=Math.min(8,Math.max(1,z));const r=$('viewer').querySelector('.v-stage').getBoundingClientRect(),cx=e?e.clientX-r.left-r.width/2:0,cy=e?e.clientY-r.top-r.height/2:0;V.x=cx-(cx-V.x)*z/V.z;V.y=cy-(cy-V.y)*z/V.z;V.z=z;place()}
$('viewer').onkeydown=e=>{if(e.key==='ArrowRight'&&V.list.length>1)nav(1);else if(e.key==='ArrowLeft'&&V.list.length>1)nav(-1);else if(e.key==='+'||e.key==='=')zoomTo(V.z*1.5);else if(e.key==='-')zoomTo(V.z/1.5)};
$('viewer').addEventListener('close',()=>{$('viewer').innerHTML='';V.list=[]});

/* ---------- add / edit form ---------- */
let E=null;
const PLAIN=['name','brand','manufacturer','barcode','volume','needle','remaining','shelfLife','storage','sterile','batch','purpose','notes'];
function editor(p,pre){const d=$('editor'),x=p||{category:F.cat||'Dori vositasi',subcategory:F.sub,unit:'шт.',...pre};E={p,photos:p?[...fullPhotos(p)]:[],auto:!p&&!F.cat&&!pre};
 const [ey,em,ed]=(x.expiry||'').split('-'),k=precOf(x),[py,pm]=/^\d{4}(-\d{2})?/.test(x.production||'')?x.production.split('-'):[];
 const inp=(id,cls='',a='')=>`<div class="fl ${cls}"><label for="f_${id}">${t(id)}</label><input class="in" id="f_${id}" value="${esc(x[id]??'')}" autocomplete="off" ${a}><p class="err" id="er_${id}"></p></div>`;
 const area=id=>`<div class="fl"><label for="f_${id}">${t(id)}</label><textarea class="in" id="f_${id}">${esc(x[id]??'')}</textarea></div>`;
 const mon=(id,v)=>`<select class="in" id="${id}" aria-label="${t('month')}"><option value="">${t('month')}</option>${t('months').map((m,i)=>{const n=String(i+1).padStart(2,'0');return `<option value="${n}" ${v===n?'selected':''}>${m}</option>`}).join('')}</select>`;
 const n=(id,v,ph)=>`<input class="in" id="${id}" inputmode="numeric" maxlength="${ph==='year'?4:2}" placeholder="${t(ph)}" aria-label="${t(ph)}" value="${esc(v||'')}" autocomplete="off">`;
 const sec=(title,body,open)=>`<details class="sec" ${open?'open':''}><summary>${title}${ico('down')}</summary><div class="f">${body}</div></details>`;
 const units=uniq([...UNITS,unitKey(x.unit||'')]);
 d.innerHTML=head(t(p?'editItem':'newItem'))+`<form class="sh-body" id="form" novalidate><div class="f">
${p?'':`<button class="solid sh-wide" type="button" data-act="shoot">${ico('camera')}${sh_st('btn')}</button>`}
${inp('name','','required')}
<div class="fl"><span class="cap">${t('photos')}</span><div class="thumbs" id="thumbs"></div><input id="f_photos" type="file" accept="image/*" multiple hidden></div>
${inp('quantity','h','inputmode="decimal"')}<div class="fl h"><label for="f_unit">${t('unit')}</label><select class="in" id="f_unit">${units.map(u=>`<option value="${esc(u)}" ${u===unitKey(x.unit||'')?'selected':''}>${esc(unitLabel(u))}</option>`).join('')}</select></div>
<div class="fl"><label for="f_category">${t('category')}</label><select class="in" id="f_category">${allCats().map(c=>`<option value="${esc(c)}" ${c===catOf(x)?'selected':''}>${esc(label(c))}</option>`).join('')}<option value="+">${t('ownCat')}</option></select><input class="in" id="f_newcat" style="margin-top:8px" placeholder="${t('ownCatPh')}" aria-label="${t('ownCatPh')}" hidden><p class="err" id="er_category"></p></div>
<div class="fl"><label for="f_subcategory">${t('subcategory')}</label><input class="in" id="f_subcategory" autocomplete="off" value="${esc(p?label(subOf(p)):x.subcategory?label(x.subcategory):'')}"><div class="sugg" id="sugg"></div></div>
${inp('volume','','placeholder="2 ml; 125 mg/ml"')}${inp('packSize','','inputmode="numeric" placeholder="5"')}</div>
${sec(t('sec_dates'),`<div class="fl"><span class="cap">${t('expiry')}</span><div class="trio">${n('f_ey',ey,'year')}${mon('f_em',k==='year'?'':em)}${n('f_ed',k==='day'?ed:'','day')}</div><p class="err" id="er_expiry"></p><p class="note">${t('dateHint')}</p><label class="check"><input type="checkbox" id="f_assumed" ${assumed(x)?'checked':''}>${t('assumed')}</label></div><div class="fl"><span class="cap">${t('production')}</span><div class="duo">${n('f_py',py,'year')}${mon('f_pm',pm)}</div><p class="err" id="er_production"></p></div>${inp('batch','h')}${inp('shelfLife','h')}`,true)}
${sec(t('sec_mark'),inp('brand','h')+inp('manufacturer','h')+inp('barcode','','inputmode="numeric"')+inp('needle')+area('purpose'))}
${sec(t('sec_store'),inp('sterile')+inp('storage'))}
${sec(t('sec_stock'),inp('remaining')+inp('packs','h','inputmode="numeric"')+inp('minQty','h','inputmode="decimal"'))}
${sec(t('sec_notes'),area('notes'))}</form><div class="sh-foot">${p?`<button class="ghost" type="button" data-act="close">${t('cancel')}</button>`:`<button class="ghost" type="submit" form="form" value="more">${t('saveMore')}</button>`}<button class="solid" type="submit" form="form">${ico('check')}${t('save')}</button></div>`;
 E.dates=['f_ey','f_em','f_ed','f_assumed'].map(val).join('|');E.prod=val('f_py')+'|'+val('f_pm');E.sub=$('f_subcategory').value;
 thumbs();sugg();E.snap=snap();
 $('f_category').onchange=()=>{$('f_newcat').hidden=$('f_category').value!=='+';if(!$('f_newcat').hidden)$('f_newcat').focus();sugg();E.auto=false};$('f_subcategory').oninput=()=>{E.auto=false;sugg()};
 $('f_name').oninput=()=>{if(!E.auto)return;const m=ruleOf($('f_name').value);if(m){$('f_category').value=m[1];$('f_subcategory').value=m[2]?label(m[2]):'';sugg()}};
 $('f_photos').onchange=async e=>{const cur=E,a=await readPhotos([...e.target.files]);if(E!==cur)return;E.photos.push(...a);$('f_photos').value='';thumbs()};
 $('form').onsubmit=submit;show(d);d.querySelector('.sh-body').scrollTop=0;if(document.activeElement?.matches('input'))document.activeElement.blur()}
const val=id=>{const e=$(id);return e.type==='checkbox'?String(e.checked):e.value.trim()};
const snap=()=>[...$('form').querySelectorAll('.in,[type=checkbox]')].map(e=>e.type==='checkbox'?e.checked:e.value).join('\u0001')+'\u0001'+E.photos.length+E.photos.map(s=>s.length+s.slice(-24)).join();
function sugg(){const c=$('f_category').value,v=norm($('f_subcategory').value);$('sugg').innerHTML=uniq([...(subcategoryMap[c]||[]),...products.filter(p=>catOf(p)===c).map(p=>p.subcategory)]).map(s=>`<button class="chip" type="button" data-act="sub" data-v="${esc(label(s))}" aria-pressed="${norm(label(s))===v}">${esc(label(s))}</button>`).join('')}
function thumbs(){$('thumbs').innerHTML=E.photos.map((_,i)=>`<div class="thumb"><img alt=""><button class="cv ${i?'':'on'}" type="button" data-act="cover" data-i="${i}" aria-label="${t(i?'cover':'isCover')}" title="${t(i?'cover':'isCover')}"><span>${ico('star')}</span></button><button class="rm" type="button" data-act="rmphoto" data-i="${i}" aria-label="${t('removePhoto')}" title="${t('removePhoto')}"><span>${ico('x')}</span></button></div>`).join('')+`<button class="pick" type="button" data-act="pickphoto">${ico('camera')}${t('addPhoto')}</button>`;$('thumbs').querySelectorAll('img').forEach((im,i)=>im.src=E.photos[i])}
// Year, year+month or full date. Unknown parts stay unknown: the end of the period is stored with its precision.
function parseDate(y,m,d){if(!y&&!m&&!d)return {v:''};if(!/^(19|20)\d\d$/.test(y)||d&&!m)return null;if(!m)return {v:y+'-12-31',k:'year'};const last=new Date(+y,+m,0).getDate();if(!d)return {v:`${y}-${m}-${last}`,k:'month'};if(!/^\d{1,2}$/.test(d)||+d<1||+d>last)return null;return {v:`${y}-${m}-${d.padStart(2,'0')}`,k:'day'}}
const parseNum=s=>s===''?null:Number(s.replace(',','.'));
async function submit(e){e.preventDefault();const p=E.p,errs={},more=e.submitter?.value==='more';
 const qty=parseNum(val('f_quantity')),packs=parseNum(val('f_packs')),psize=parseNum(val('f_packSize')),min=parseNum(val('f_minQty')),bad=n=>n!==null&&!(n>=0&&Number.isFinite(n));
 let cat=$('f_category').value;if(cat==='+')cat=canon(val('f_newcat'),allCats());
 const exp=parseDate(val('f_ey'),val('f_em'),val('f_ed')),pr=parseDate(val('f_py'),val('f_pm'),'');
 if(!val('f_name'))errs.name=t('e_name');if(bad(qty))errs.quantity=t('e_qty');if(bad(packs))errs.packs=t('e_qty');if(bad(psize))errs.packSize=t('e_qty');if(bad(min))errs.minQty=t('e_qty');if(!cat)errs.category=t('e_cat');if(!exp)errs.expiry=t('e_date');if(!pr)errs.production=t('e_date');
 $('form').querySelectorAll('.err').forEach(x=>x.textContent='');$('form').querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
 const ks=Object.keys(errs);if(ks.length){ks.forEach(k=>{const er=$('er_'+k);er.textContent=errs[k];er.closest('details')?.setAttribute('open','');($('f_'+k)||er.parentElement.querySelector('.in')).setAttribute('aria-invalid','true')});const f=$('form').querySelector('[aria-invalid]');f.focus();f.scrollIntoView({block:'center'});return}
 // Start from the stored record, so fields that are not on the form are never lost
 let n={...(p?await getFull(p.id)||p:{id:makeId(),created:Date.now()})};
 PLAIN.forEach(k=>{n[k]=val('f_'+k)});const text=n.remaining,textSame=text===(p?.remaining||'').trim();
 n=withQty(p?n:{...n,quantity:qty},qty);if(!textSame)n.remaining=text;
 n.unit=$('f_unit').value===unitKey(p?.unit||'')&&p?.unit?p.unit:$('f_unit').value;n.category=cat;n.packs=packs;n.packSize=psize||null;n.minQty=min;n.photos=E.photos;
 const sub=val('f_subcategory');n.subcategory=p&&sub===E.sub?(p.subcategory||subOf(n)):sub?canon(sub,allSubs()):'';if(!n.subcategory)n.subcategory=subOf(n);
 if(!p||E.dates!==['f_ey','f_em','f_ed','f_assumed'].map(val).join('|')){n.expiry=exp.v;const as=!!exp.v&&$('f_assumed').checked;n.expiryPrecision=exp.k||'';n.expiryEstimated=!!exp.v&&(exp.k!=='day'||as);n.expiryAssumed=as}
 if(!p||E.prod!==val('f_py')+'|'+val('f_pm'))n.production=!pr.v?'':pr.k==='year'?pr.v.slice(0,4):pr.v.slice(0,7);
 n.updated=Date.now();n.created=n.created||Date.now();
 if(await guarded(()=>put(n))){E=null;$('editor').close();await refresh();if(more)editor(null,{category:n.category,subcategory:n.subcategory,unit:n.unit});else if($('details').open)details(n.id,'fresh');toast(t('saved'));navigator.storage?.persist?.().catch(()=>{})}}
async function closeEditor(){if(E&&snap()!==E.snap&&!await ask(t('leaveQ'),t('leaveT'),t('leave'),t('stay')))return;E=null;$('editor').close()}
$('editor').addEventListener('cancel',e=>{e.preventDefault();closeEditor()});

/* ---------- backup ---------- */
function renderBackup(){const last=store.get('last-backup',null);$('backupView').innerHTML=`<div class="bk"><h2>${t('b_title')}</h2><p>${t('b_text')}</p><button class="big-act pri" type="button" data-act="export">${ico('download')}<span><b>${t('b_export')}</b><small>${t('b_export2')}</small></span></button><button class="big-act" type="button" data-act="doctor">${med('stethoscope')}<span><b>${gt('list')}</b><small>${gt('list2')}</small></span></button><button class="big-act" type="button" data-act="import">${ico('upload')}<span><b>${t('b_import')}</b><small>${t('b_import2')}</small></span></button><button class="big-act" type="button" data-act="${store.get('key','')?'feed':'paste'}">${ico(store.get('key','')?'rotate':'lock')}<span><b>${t(store.get('key','')?'f_on':'f_off')}</b><small>${t(store.get('key','')?'f_on2':'f_off2')}</small></span></button><dl><dt>${t('b_last')}</dt><dd>${last?new Date(last).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'}):t('b_never')}</dd><dt>${t('b_items')}</dt><dd>${products.length}</dd><dt>${t('b_size')}</dt><dd>${products.reduce((a,p)=>a+(p._n||0),0)}</dd></dl></div>`}
// Records are read one by one, so a large catalogue with photos does not fill the memory
async function backupFile(){const out=[`{"app":"HOME MEDICINE INVENTORY","version":1,"exportedAt":"${new Date().toISOString()}","products":[`];let n=0;for(const p of products){const f=await getFull(p.id);if(f)out.push(new Blob([(n++?',\n':'\n')+JSON.stringify(f)]))}out.push('\n]}');return new File(out,'home-medicine-backup-'+new Date().toLocaleDateString('sv')+'.json',{type:'application/json'})}
async function exportFile(download){toast(t('b_wait'));const file=await backupFile();
 // Installed iPhone apps cannot download files, so the system share sheet is used there
 if(!download&&matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return false;
   // Preparing took longer than the browser allows after a tap: ask for one more tap
   let r=null;if(!await ask(t('b_done'),t('b_export2'),t('save'),t('cancel'),false,()=>{r=navigator.share({files:[file]})}))return false;try{await r}catch(x){if(x.name==='AbortError')return false;saveAs(file)}}}
 else saveAs(file);
 store.set('last-backup',Date.now());if(!$('backupView').hidden)renderBackup();toast(t('b_done'));return true}
function saveAs(file){const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
let I=null;
const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s+'T12:00:00'));
function cleanRecord(r){if(!r||typeof r!=='object'||Array.isArray(r)||typeof r.id!=='string'||!r.id||typeof r.name!=='string'||!r.name.trim())return null;const o={...r};delete o.__proto__;o.photos=(Array.isArray(r.photos)?r.photos:[]).filter(s=>typeof s==='string'&&/^data:image\/(jpeg|jpg|png|webp|gif|heic|heif|avif|bmp)[;,]/i.test(s));
 ['quantity','packs','packSize','minQty'].forEach(k=>{if(k in o&&o[k]!==null)o[k]=o[k]===''||!Number.isFinite(Number(o[k]))||Number(o[k])<0?null:Number(o[k])});
 if('leaflet' in o&&!/^https:\/\/[^\s"'<>]+$/.test(o.leaflet))delete o.leaflet;
 [...PLAIN,'category','subcategory','unit','production'].forEach(k=>{if(k in o&&typeof o[k]!=='string')o[k]=o[k]==null?'':String(o[k])});if(o.expiry&&!isDate(o.expiry))o.expiry='';if(!Array.isArray(o.stockLog))delete o.stockLog;return o}
$('importFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{let d;try{d=JSON.parse(await f.text())}catch{throw Error(t('i_notjson'))}
  if(!d||!Array.isArray(d.products)||d.app&&d.app!=='HOME MEDICINE INVENTORY')throw Error(t('i_notjson'));if(Number(d.version)>1)throw Error(t('i_newer'));
  const map=new Map();let bad=0;d.products.forEach(r=>{const c=cleanRecord(r);c?map.set(c.id,c):bad++});const list=[...map.values()];if(!list.length)throw Error(t('i_none'));I=list;
  const same=list.filter(r=>find(r.id)).length,b=(m,i,c='')=>`<button class="big-act ${c}" type="button" data-act="doimport" data-v="${m}">${ico(i)}<span><b>${t('i_'+m)}</b><small>${t('i_'+m+'2')}</small></span></button>`;
  $('panel').innerHTML=head(t('i_title'))+`<div class="sh-body"><p style="margin-top:0">${esc(t('i_info',list.length,list.length-same,same,list.reduce((a,r)=>a+r.photos.length,0)))}${bad?'<br>'+t('i_bad')+bad:''}</p>${b('merge','layers','pri')}${b('new','plus')}${b('replace','rotate','warn')}</div>`;show($('panel'))
 }catch(err){toast(t('i_fail')+err.message)}};
async function doImport(mode){const list=I;if(!list)return;
 if(mode==='replace'){if(products.length&&!await exportFile(true))return;if(!await ask(t('i_replaceQ'),t('i_replaceT',products.length),t('i_replaceOk'),t('cancel')))return}
 const cur=new Map(products.map(p=>[p.id,p])),todo=[];for(const r of list){const c=cur.get(r.id);if(mode==='new'&&c)continue;todo.push(mode==='merge'&&c?._n&&!r.photos.length?{...r,photos:fullPhotos(await getFull(r.id))}:r)}
 dirty(todo.map(r=>r.id));
 if(!await guarded(()=>write(s=>{if(mode==='replace')s.clear();todo.forEach(r=>s.put(r))})))return dirty([]);
 if(mode==='replace'){products=[];await cwrite(s=>s.clear())}
 I=null;const ids=new Set(todo.map(r=>r.id));store.set('deleted-seeds',mode==='replace'?seed().map(s=>s.id).filter(i=>!ids.has(i)):gone().filter(i=>!ids.has(i)));
 $('panel').close();const n=todo.length,ids2=[...ids];todo.length=list.length=0;await rebuild(ids2);dirty([]);await refresh();toast(t('i_done',n))}

/* ---------- products prepared by Claude: encrypted files in feed/, readable only with the owner's key ---------- */
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
function takeKey(text){const m=String(text).match(/(?:^|[#&]k=)([\w-]{43})(?:$|&)/);if(!m)return false;store.set('key',m[1]);return true}
if(takeKey(location.hash))history.replaceState(null,'',location.pathname+location.search);
// Stock and the owner's own photos always stay; the rest is updated from the prepared record
const MINE=['quantity','remaining','unit','packs','minQty','stockLog','created'];
function mergeFeed(old,inc){if(!old)return {...inc,...(inc.adds?{addsDone:inc.adds.map(x=>x.k)}:{}),created:Date.now(),updated:Date.now()};const n={...old};delete n.shoot;for(const [k,v] of Object.entries(inc))if(!MINE.includes(k)&&k!=='photos'&&v!==''&&v!=null)n[k]=v;MINE.forEach(k=>{if((n[k]==null||n[k]==='')&&inc[k]!=null)n[k]=inc[k]});const before=new Set(old.feedPhotos||[]),sg=x=>x.length+x.slice(-24);n.photos=[...inc.photos,...fullPhotos(old).filter(x=>!before.has(sg(x))&&!inc.photos.includes(x))];n.feedPhotos=inc.photos.map(sg);addStock(n,old,inc);n.updated=Date.now();return n}
// Another pack of the same series: added to the owner's stock once
function addStock(n,old,inc){const seen=old.addsDone||[];for(const x of inc.adds||[])if(!seen.includes(x.k)){const was=n.quantity,now=(Number(was)||0)+Number(x.n);if(n.remaining===`${was} ${n.unit}`)n.remaining=`${now} ${n.unit}`;n.quantity=now}if(inc.adds)n.addsDone=inc.adds.map(x=>x.k)}
let feeding=false;
async function feed(manual){const key=store.get('key','');if(!key||feeding)return;feeding=true;let n=0;try{const get=async f=>{const x=await fetch('./feed/'+f,{cache:'no-store'});if(!x.ok)throw Error('HTTP '+x.status);return x};
  const list=(await (await get('index.json')).json()).items,done=store.get('feed',{}),todo=list.filter(i=>/^[\w-]+$/.test(i.f)&&done[i.f]!==i.r);if(todo.length){const k=await crypto.subtle.importKey('raw',b64(key),'AES-GCM',false,['decrypt']);
   for(const i of todo){const d=new Uint8Array(await (await get(i.f+'.bin?'+i.r)).arrayBuffer());let rec;try{rec=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},k,d.slice(12))))}catch{throw Error(t('f_badkey'))}
    const c=cleanRecord(rec);if(c){const old=await getFull(c.id),m=mergeFeed(old,c);if(!old&&!c.feedPhotos)m.feedPhotos=c.photos.map(x=>x.length+x.slice(-24));await put(m);n++}done[i.f]=i.r;store.set('feed',done)}render();toast(t('f_new',n))}
   else if(manual)toast(t('f_none'))}catch(e){if(manual||String(e?.message)===t('f_badkey'))toast(e.message)}finally{feeding=false;if(!$('backupView').hidden)renderBackup()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db)feed()});

/* ---------- leaflet: opened from the maker's site in a window, nothing is stored ---------- */
const leafUrl=p=>/^https:\/\//.test(p?.leaflet||'')?p.leaflet:'';
// The owner's own photo of the leaflet from the box comes before any link
function leafShot(p){const o=p?.leafPhotos;if(!o||typeof o!=='object')return -1;const l=fullPhotos(p);for(const k of [lang,'ru','uz']){const i=l.findIndex(x=>x.length+x.slice(-24)===o[k]);if(i>=0)return i}return -1}
function leaflet(){const n=leafShot(D);if(n>=0)return openViewer(D.id,n);const u=leafUrl(D);if(!u)return;const pdf=/\.pdf($|\?)/i.test(u),d=$('leaf');d.innerHTML=head(t('leaflet'),`<a class="ghost sq" href="${esc(u)}" target="_blank" rel="noopener noreferrer" aria-label="${t('openTab')}" title="${t('openTab')}">${ico('out')}</a>`)+`<iframe title="${t('leaflet')}" referrerpolicy="no-referrer" src="${esc(pdf?'https://docs.google.com/gview?embedded=1&url='+encodeURIComponent(u):u)}"></iframe>`;show(d)}
$('leaf').addEventListener('close',()=>{$('leaf').innerHTML=''});

/* ---------- plain words, injection places, list for the doctor ---------- */
const gt=k=>G_TXT[lang][k];
function simple(p){const g=p.simple||GUIDE[subOf(p)];if(!g||typeof g!=='object'){const b=pairs(p);return b?`<details class="sec plain" open><summary>${gt('title')}${ico('down')}</summary>${b}</details>`:''}const x=g[lang]||g.ru||g.uz||{},rs=(g.routes||[]).filter(r=>PIC[r]),src=/^https:\/\//.test(g.src||'')?g.src:'';
 return `<details class="sec plain" open><summary>${gt('title')}${ico('down')}</summary>${G_ROWS.filter(([k])=>x[k]).map(([k,i])=>`<div class="pl">${med(i)}<div><b>${gt(k)}</b><p>${esc(x[k])}</p></div></div>`).join('')}${pairs(p)}${rs.length?`<b class="plw">${gt('where')}</b><div class="opts">${rs.map(r=>`<button class="chip" type="button" data-act="route" data-v="${r}">${med(r==='drip'?'iv':'syringe')}${gt(r)}</button>`).join('')}</div>`:''}<p class="warnbox">${ico('triangle-alert')}<span>${gt('warn')}${src?` <a href="${esc(src)}" target="_blank" rel="noopener noreferrer">${gt('src')}</a>`:''}</span></p></details>`}
// "Used together": every example is looked up in the owner's own stock, so buttons appear by themselves when a product is added
function matches(x,self){const me=find(self),k=me?lotKey(me):'';return products.filter(q=>q.id!==self&&lotKey(q)!==k&&(x.m||[]).some(w=>w[0]==='@'?subOf(q)===w.slice(1)&&(!x.min||volOf(q).r==null||volOf(q).r>=x.min):norm([q.name,q.brand,q.purpose].join(' ')).includes(norm(w))))}
function pairs(p){const list=Array.isArray(p.simple?.pairs)?p.simple.pairs:[],nm=x=>x[lang]||x.ru||'';
 const chip=q=>{const st=stockOf(q),e=expState(q);return `<button class="chip have" type="button" data-act="info" data-id="${esc(q.id)}">${med(iconOf(q))}<span>${esc(q.name)}${spec(q)&&!norm(q.name).includes(norm(spec(q)))?' <small>'+esc(spec(q))+'</small>':''}</span>${e==='expired'?`<span class="is-expired">${ico('bad')}</span>`:`<b>${st==='none'?'0':hasQty(q)?num(q.quantity):''}</b>`}${ico('right')}</button>`};
 const row=x=>{const f=joined(matches(x,p.id));return `<div class="pr"><p><b>${esc(nm(x.n||{}))}</b>${x.why?' '+esc(nm(x.why)):''}</p>${f.length?`<div class="opts">${f.slice(0,6).map(chip).join('')}</div>`:`<span class="nohave">${gt('nohave')}</span>`}</div>`},part=(no,k)=>{const h=list.filter(x=>!x.no===!no).map(row).join('');return h?`<b class="plw ${no?'is-soon':''}">${no?ico('triangle-alert'):''}${gt(k)}</b>${h}`:''};
 const from=no=>joined(products.filter(q=>q.id!==p.id&&(q.simple?.pairs||[]).some(x=>!x.no===!no&&matches(x,q.id).some(z=>z.id===p.id)))),tail=(no,k)=>{const b=from(no);return b.length?`<b class="plw ${no?'is-soon':''}">${no?ico('triangle-alert'):''}${gt(k)}</b><div class="opts">${b.map(chip).join('')}</div>`:''};
 return part(0,'pairs')+part(1,'avoid')+tail(0,'back')+tail(1,'backno')}
function route(k){const d=$('panel');d.innerHTML=head(gt(k))+`<div class="sh-body pics">${PIC[k](G_TXT[lang])}<p>${gt(k+'_t')}</p>${k==='iv'?`<p>${gt('cap')}</p>`:''}<p class="warnbox">${ico('triangle-alert')}<span>${gt('warn')}</span></p></div>`;show(d);d.querySelector('.sh-body').scrollTop=0}
const doctorText=()=>gt('lhead')+'\n'+[...products].filter(p=>stockOf(p)!=='none').sort((a,b)=>label(catOf(a)).localeCompare(label(catOf(b)),lang)||a.name.localeCompare(b.name,lang)).map(p=>{const v=spec(p),e=expText(p);return '• '+p.name+(v?', '+v:'')+(hasQty(p)?': '+num(p.quantity)+' '+unitLabel(p.unit):'')+(e?', '+gt('upto')+' '+e:'')+(expState(p)==='expired'?' ('+gt('exp')+')':'')}).join('\n');
function doctor(){const d=$('panel');d.innerHTML=head(gt('list'))+`<div class="sh-body"><pre class="dlist">${esc(doctorText())}</pre></div><div class="sh-foot"><button class="solid" type="button" data-act="copylist">${ico('check')}${gt('copy')}</button></div>`;show(d)}

/* ---------- what hurts: only the products that concern one complaint ---------- */
const it=k=>IL_TXT[lang][k],ru2=(a,i)=>lang==='ru'?a[i]:a[i+1];
function illData(id){const x=ILLS.find(i=>i[0]===id),seen=new Set(),get=k=>{const l=joined(matches({m:GR[k][2]}).filter(p=>stockOf(p)!=='none')).filter(p=>!seen.has(p.id));l.forEach(p=>seen.add(p.id));return {k,l}},name=k=>ru2(GR[k],0),hit=k=>matches({m:GR[k][2]}).some(p=>stockOf(p)!=='none');
 const meds=x[8].map(get),own=joined(products.filter(p=>stockOf(p)!=='none'&&(p.simple?.ills||[]).includes(id))).filter(p=>!seen.has(p.id));own.forEach(p=>seen.add(p.id));
 const inj=[...meds.flatMap(g=>g.l),...own].some(p=>subOf(p)==='Ampulalar'||subOf(p)==='Flakonlar'),sup=x[9].map(get),need=inj?['syr','alco','cotton'].filter(k=>!x[9].includes(k)).map(get):[];
 return {x,own,meds:meds.filter(g=>g.l.length),sup:sup.filter(g=>g.l.length),inj:need.filter(g=>g.l.length),miss:uniq([...x[8],...x[9],...need.map(g=>g.k)]).filter(k=>!hit(k)).map(name),name}}
const illRow=p=>{const s=expState(p);return `<button class="ilr" type="button" ${infoAttr(p)}><span class="pic">${p._n?thumb(p):med(iconOf(p))}</span><span class="tx"><b>${esc(p.name)}</b><small>${esc(spec(p))}</small></span><span class="qy"><b>${hasQty(p)?num(p.quantity):'?'}</b> ${esc(unitLabel(p.unit))}<small class="is-${s}">${esc(expText(p)||'')}</small></span></button>`};
const stepBtn=()=>`<button class="stb" type="button" data-act="steps"><i aria-hidden="true">🎼</i><span>${STEPS[lang].btn}</span>${ico('right')}</button>`;
function stepOf(p){if(p.simple?.ban||expState(p)==='expired')return 0;const c=catOf(p);if(c==='Antibiotik')return 3;if(c==='Vitamin')return 8;const k=Object.keys(STEP_OF).find(k=>matches({m:GR[k][2]}).some(q=>q.id===p.id));return k?STEP_OF[k]:0}
const stepLine=p=>{const n=stepOf(p),x=STEPS[lang];return n?`<button class="stb" type="button" data-act="steps" data-v="${n}"><b class="stn">${n}</b><span>${x.step} ${n}: ${x.list[n-1][1]}</span>${ico('right')}</button>`:''};
function steps(n){const x=STEPS[lang],d=$('panel');d.innerHTML=head(x.title)+`<div class="sh-body"><p class="ilp">${x.intro}</p><p class="ilred">${ico('triangle-alert')}<span>${x.myth}</span></p><ol class="stl">${x.list.map((s,i)=>`<li class="${n===i+1?'on':''}"><b class="stn">${i+1}</b><div><small>${s[0]}</small><b>${s[1]}</b><p>${s[2]}</p></div></li>`).join('')}</ol><h3 class="ilh">${x.ex}</h3>${x.el.map(e=>`<details class="sec"><summary>${e[0]}${ico('down')}</summary><ol class="ste">${e[1].split(' → ').map(t=>`<li>${t}</li>`).join('')}</ol></details>`).join('')}<h3 class="ilh">${x.kinds}</h3><ul class="ilm">${x.kl.map(t=>`<li>${t}</li>`).join('')}</ul><p class="warnbox">${ico('triangle-alert')}<span>${x.warn} <a href="https://www.nhs.uk/conditions/antibiotics/" target="_blank" rel="noopener noreferrer">${x.src}</a></span></p></div><div class="sh-foot"><button class="ghost" type="button" data-act="ill">${it('title')}</button></div>`;show(d);if(n)d.querySelector('.stl .on').scrollIntoView({block:'center'})}
// Steps of one complaint; under each step only what is at home, not expired and not banned
function ownSteps(id){const o=ILL_STEPS[id];if(!o)return '';return `<h3 class="ilh">${STEPS[lang].title}</h3><ol class="stl own">${o.s.map((s,i)=>{const seen=new Set(),l=s[2].flatMap(k=>joined(matches({m:GR[k][2]}).filter(p=>stockOf(p)!=='none'&&expState(p)!=='expired'&&!p.simple?.ban))).filter(p=>!seen.has(p.id)&&seen.add(p.id));return `<li><b class="stn">${i+1}</b><div><p>${esc(ru2(s,0))}</p>${l.map(illRow).join('')}</div></li>`}).join('')}</ol>${o.src?`<p class="note"><a href="${o.src}" target="_blank" rel="noopener noreferrer">${lang==='ru'?'Источник':'Manba'}: NHS</a></p>`:''}`}
// Same substance under other names. Nothing for combined products: they have no simple analog
const anFind=text=>{const t=String(text||'').toLowerCase();return ANALOGS.filter(a=>t.includes(a[0]))};
function anList(l){if(!l.length)return '';const ru=lang==='ru';return `<p class="ilk">🔁 ${ru?'Аналоги (то же вещество)':'O‘xshashlari (bir xil modda)'}</p><ul class="ilm">${l.map(a=>`<li><b>${esc(a[ru?1:2])}:</b> ${esc(a[ru?3:4])}</li>`).join('')}</ul><p class="note">${ru?'Названия из баз аптек Узбекистана (декабрь 2026), наличие может меняться. Формы и дозы разные: сверьте на коробке вещество, дозировку и возраст. Два лекарства с одним веществом вместе не принимать.':'Nomlar O‘zbekiston dorixonalari bazalaridan (2026-yil dekabr), mavjudligi o‘zgarishi mumkin. Shakl va dozalar har xil: qutidan modda, doza va yoshni solishtiring. Bir xil moddali ikki dorini birga ichmang.'}</p>`}
function analogCard(p){const text=(p.name||'')+' '+(p.purpose||''),l=anFind(text);return l.length!==1||String(p.purpose||'').includes('+')||!['Dori vositasi','Dori'].includes(catOf(p))?'':anList(l)}
// For orientation only: home care, pharmacy without prescription, and prescription-only in red
function planBox(id,a){const m=ILL_MORE[id];if(!m)return '';const ru=lang==='ru',g=i=>esc(ru2(m,i)),x=a.x,ok=p=>expState(p)!=='expired'&&!p.simple?.ban&&stockOf(p)!=='none',seen=new Set(),mine=[...a.own,...a.meds.flatMap(q=>q.l)].filter(p=>ok(p)&&!seen.has(p.id)&&seen.add(p.id)),li=(n,h,b)=>`<li><b class="stn">${n}</b><div><p><b>${h}</b></p>${b}</div></li>`,p=s=>`<p class="ilp">${s}</p>`;
return `<h3 class="ilh">${ru?'Что делать по порядку':'Tartib bilan nima qilish kerak'}</h3><ol class="stl own">${li(1,ru?'Сначала дома':'Avval uyda',p(g(0)))}${li(2,ru?'Если не помогло: из вашей аптечки':'Yordam bermasa: uydagi dorilardan',mine.length?mine.map(illRow).join('')+p(ru?'Это всё, что подходит по теме, а не «пить всё». Выберите одно, откройте карточку и инструкцию: кому нельзя и сколько. Не уверены: спросите фармацевта.':'Bular mavzuga mos dorilar, hammasini ichish emas. Bittasini tanlang, yo‘riqnomani o‘qing.'):p(ru?'Подходящего годного в аптечке нет.':'Aptechkada mos yaroqli dori yo‘q.'))}${li(3,ru?'Нет дома: можно купить без рецепта':'Uyda yo‘q bo‘lsa: retseptsiz olish mumkin',p(g(2)))}${li(4,ru?'Не проходит или хуже: к врачу':'O‘tmasa yoki yomonlashsa: shifokorga',p(esc(ru2(x,4))))}${li(5,ru?'Только по рецепту, самим не покупать':'Faqat retsept bilan, o‘zingiz olmang',`<p class="ilred">${ico('triangle-alert')}<span>${g(4)}</span></p>`)}</ol>${anList(anFind(m[2]))}<p class="note">${ru?'Детям, беременным, кормящим и при хронических болезнях сначала спросить врача.':'Bolalar, homilador, emizikli va surunkali kasalligi borlar avval shifokordan so‘rasin.'}</p>`}
function moreInfo(id){const m=ILL_MORE[id];if(!m)return '';const ru=lang==='ru',g=i=>esc(ru2(m,i));return `<h3 class="ilh">${ru?'Для ориентира':'Ma’lumot uchun'}</h3><p class="ilk">🏠 ${ru?'Дома':'Uyda'}</p><p class="ilp">${g(0)}</p><p class="ilk">🛒 ${ru?'В аптеке без рецепта':'Dorixonada retseptsiz'}</p><p class="ilp">${g(2)}</p>${anList(anFind(m[2]))}<p class="ilred">${ico('triangle-alert')}<span><b>${ru?'Не покупать самим, только после врача':'O‘zingiz olmang, faqat shifokordan keyin'}:</b> ${g(4)}</span></p><p class="note">${ru?'Детям, беременным, кормящим и при хронических болезнях сначала спросить врача. Отпуск по рецепту уточните в аптеке.':'Bolalar, homilador, emizikli va surunkali kasalligi borlar avval shifokordan so‘rasin. Retsept talabini dorixonada aniqlang.'}</p>`}
function ill(id){const d=$('panel');
 if(!id){const n=i=>{const a=illData(i);return a.own.length+a.meds.reduce((s,g)=>s+g.l.length,0)};d.innerHTML=head(it('title'))+`<div class="sh-body">${stepBtn()}<a class="stb" href="risk.html" style="color:inherit;text-decoration:none"><i aria-hidden="true">🛡️</i><span>${lang==='ru'?'Опасные болезни и проверки':'Xavfli kasalliklar (ruscha)'}</span>${ico('right')}</a><a class="stb" href="health.html" style="color:inherit;text-decoration:none"><i aria-hidden="true">💪</i><span>${lang==='ru'?'Здоровье, спорт и уход':'Salomatlik va sport (ruscha)'}</span>${ico('right')}</a><a class="stb" href="uzi.html#${lang}" style="color:inherit;text-decoration:none"><i aria-hidden="true">🩻</i><span>${lang==='ru'?'УЗИ и анализы':'UTT va tahlillar'}</span>${ico('right')}</a><p class="ilp">${it('pick')}</p><div class="ilg">${ILLS.map(x=>{const c=n(x[0]);return `<button type="button" data-act="ill" data-v="${x[0]}"><i aria-hidden="true">${x[1]}</i><span>${esc(ru2(x,2))}</span>${c?`<b>${c}</b>`:''}</button>`}).join('')}</div></div>`;show(d);return}
 const a=illData(id),x=a.x,sec=(h,gs)=>gs.length?`<h3 class="ilh">${it(h)}</h3>`+gs.map(g=>`<p class="ilk">${esc(a.name(g.k))}${STEP_OF[g.k]?` <em>${STEPS[lang].step.toLowerCase()} ${STEP_OF[g.k]}</em>`:''}</p>${g.l.map(illRow).join('')}`).join(''):'';
 d.innerHTML=head(x[1]+' '+ru2(x,2))+`<div class="sh-body"><p class="ilred">${ico('triangle-alert')}<span><b>${it('red')}:</b> ${esc(ru2(x,6))}</span></p>${planBox(id,a)}${ownSteps(id)}${stepBtn()}${a.own.length||a.meds.length?`<h3 class="ilh">${it('have')}</h3>`+a.own.map(illRow).join('')+a.meds.map(g=>`<p class="ilk">${esc(a.name(g.k))}${STEP_OF[g.k]?` <em>${STEPS[lang].step.toLowerCase()} ${STEP_OF[g.k]}</em>`:''}</p>${g.l.map(illRow).join('')}`).join(''):`<h3 class="ilh">${it('none')}</h3>`}${sec('inj',a.inj)}${sec('sup',a.sup)}${a.miss.length?`<h3 class="ilh">${it('miss')}</h3><ul class="ilm">${a.miss.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}<p class="warnbox">${ico('triangle-alert')}<span>${it('warn')}</span></p></div><div class="sh-foot"><button class="ghost" type="button" data-act="ill">${it('back')}</button><button class="solid" type="button" data-act="illcopy" data-v="${id}">${ico('check')}${it('copy')}</button></div>`;
 paint(d);show(d);d.querySelector('.sh-body').scrollTop=0}
function illText(id){const a=illData(id),l=[...a.own,...[...a.meds,...a.inj,...a.sup].flatMap(g=>g.l)];return it('say')+': '+ru2(a.x,2)+'\n'+(l.length?it('at')+':\n'+l.flatMap(p=>p._lots?lotsOf(p).filter(q=>stockOf(q)!=='none'):[p]).map(p=>'• '+p.name+(spec(p)?', '+spec(p):'')+(hasQty(p)?': '+num(p.quantity)+' '+unitLabel(p.unit):'')+(p.expiry?', '+gt('upto')+' '+expText(p):'')+(expState(p)==='expired'?' ('+it('old')+')':'')).join('\n'):it('none'))+'\n'+it('ask')}

/* ---------- actions ---------- */
const A={
 ill(b){closeMenu();ill(b.dataset.v)},steps(b){closeMenu();steps(Number(b.dataset.v)||0)},async illcopy(b){try{await navigator.clipboard.writeText(illText(b.dataset.v));toast(gt('copied'))}catch(e){toast(e.message)}},
 route:b=>route(b.dataset.v),doctor,async copylist(){try{await navigator.clipboard.writeText(doctorText());toast(gt('copied'))}catch(e){toast(e.message)}},
 leaflet,feed:()=>feed(true),async paste(){let v='';try{v=await navigator.clipboard.readText()}catch{}if(takeKey(v.trim())){renderBackup();feed(true)}else toast(t('f_nokey'))},
 bg(b){bg=b.dataset.v;store.set('bg',bg);document.documentElement.dataset.bg=bg;document.querySelectorAll('.bgs button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===bg))},
 view:b=>view(b.dataset.v),
 home(){closeMenu();document.querySelectorAll('dialog[open]').forEach(d=>d.close());F={...F0};$('search').value='';if($('catalogView').hidden)view('catalog');shown=0;render();scrollTo(0,0)},
 catalog(b){const box=b.closest('nav').id;if($('catalogView').hidden)view('catalog');menu('catalog',$(box).querySelector('[data-act=catalog]'))},
 go(b){const [cat,sub='']=b.dataset.v.split('\t');if(!cat)$('search').value='';F={...F0,cat,sub};closeMenu();shown=0;render();scrollTo(0,0)},
lang(){lang=lang==='uz'?'ru':'uz';store.set('lang',lang);chrome();render()},help:panelHelp,add:()=>editor(null),
 menu:b=>menu(b.dataset.v,b),
 exp(b){const v=b.dataset.v;F.exp=F.exp.includes(v)?F.exp.filter(x=>x!==v):[v];fresh()},unfilter(b){const {k,v}=b.dataset;F[k]=v?F[k].filter(x=>x!==v):[];fresh()},
 cat(b){F={...F,cat:b.dataset.v,sub:'',types:[]};closeMenu();fresh()},sub1(b){F.sub=F.sub===b.dataset.v?'':b.dataset.v;fresh()},
 lots(b){S.lots=b.dataset.v;store.set('view',S);closeMenu();fresh();if($('details').open&&detailId)details(detailId,true)},lot:b=>details(b.dataset.id),
 layout(b){S.view=b.dataset.v;store.set('view',S);closeMenu();fresh()},
 reset(b){F={...F0};if(!b.closest('#menu'))$('search').value='';closeMenu();fresh()},
 tick(b){tick(b.dataset.k,b.dataset.v);fresh();remenu()},tickall(b){F[b.dataset.k]=[];if(b.dataset.k==='types')F.cat=F.sub='';fresh();remenu()},
 order(b){S.sort=b.dataset.v;S.dir=+b.dataset.d;store.set('view',S);closeMenu();fresh()},
 pick(b){const {k,v}=b.dataset,again=S.sort===v;if(k==='sort'){if(again)S.dir=S.dir?0:1;else{S.sort=v;S.dir=SORTS[v][2]}}else S.group=v;store.set('view',S);fresh();k==='sort'&&!again?closeMenu():remenu()},
 fold(b){const v=b.dataset.v;S.closed=S.closed.includes(v)?S.closed.filter(x=>x!==v):[...S.closed,v];store.set('view',S);render();[...$('list').querySelectorAll('[data-act=fold]')].find(x=>x.dataset.v===v)?.focus({preventScroll:true})},
 foldall(b){const g=GROUPS[S.group];S.closed=S.closed.filter(x=>!x.startsWith(S.group+'\t'));if(b.dataset.v)S.closed.push(...uniq(products.map(g)).map(k=>S.group+'\t'+k));store.set('view',S);closeMenu();fresh()},
 close(b){const d=b.closest('dialog');d.id==='editor'?closeEditor():d.close()},
 zoom:b=>openViewer(b.dataset.id,+b.dataset.i),addphoto(b){quickId=b.dataset.id;$('quickPhoto').click()},info:b=>details(b.dataset.id),
 vnav:b=>nav(+b.dataset.v),vzoom:b=>zoomTo(V.z*(b.dataset.v>0?1.6:1/1.6)),
 step(b){const p=D;draftQty=Math.max(0,Math.round(((draftQty??(hasQty(p)?Number(p.quantity):0))+ +b.dataset.v)*1000)/1000);details(detailId,true).then(()=>$('details').querySelector(`[data-act=step][data-v="${b.dataset.v}"]`).focus({preventScroll:true}))},saveqty:saveQty,
 edit:async b=>editor(await getFull(b.dataset.id)),del:b=>del(b.dataset.id),
 pickphoto:()=>$('f_photos').click(),rmphoto(b){E.photos.splice(+b.dataset.i,1);thumbs()},cover(b){E.photos.unshift(...E.photos.splice(+b.dataset.i,1));thumbs()},sub(b){$('f_subcategory').value=b.dataset.v;sugg()},
 export:()=>exportFile(),import:()=>$('importFile').click(),doimport:b=>doImport(b.dataset.v)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){A[b.dataset.act]?.(b);return}if(e.target===$('details')||e.target===$('panel')){const r=e.target.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)e.target.close()}});
$('search').oninput=fresh;$('search').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};

/* ---------- start ---------- */
(async()=>{chrome();try{[db,cdb]=await Promise.all([openDB(),openCache()]);db.onversionchange=()=>db.close();
 // Starter records are added only when their ID is missing and the owner has not deleted them
 const ids=new Set(await ask1(db.transaction(STORE).objectStore(STORE).getAllKeys())),hidden=gone();
 for(const p of seed()){if(!ids.has(p.id)){if(!hidden.includes(p.id))await write(s=>s.put(p))}else if(p.id==='HL-005'){const c=await getFull(p.id);if(c.quantity==null&&!c.expiry){await write(s=>s.put({...c,...p,photos:c.photos||p.photos,created:c.created||p.created}));dirty([p.id])}}}
 await load();feed(); await refresh()}catch(e){$('list').innerHTML=`<div class="void"><b>${t('dbFail')}</b>${esc(e?.message||e)}</div>`}
 if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})})();
