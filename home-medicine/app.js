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
function all(){return new Promise((resolve,reject)=>{const r=db.transaction(STORE).objectStore(STORE).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
// One transaction for the whole change: either everything is written or nothing is
function write(fn){return new Promise((resolve,reject)=>{const x=db.transaction(STORE,'readwrite');x.oncomplete=()=>resolve();x.onabort=x.onerror=()=>reject(x.error||Error('IndexedDB'));fn(x.objectStore(STORE))})}
const put=p=>write(s=>s.put(p));
const remove=id=>write(s=>s.delete(id));
async function refresh(){products=await all();render()}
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
const subcategoryMap={'Tibbiy buyum':['Shpritslar','Ignalar','Tizimlar','Bintlar va bog‘lamlar','Shprits va tizimlar','Termometrlar','Tibbiy asboblar','Sarf materiallari','Boshqa'],'Dori vositasi':['Ampulalar','Tabletkalar','Kapsulalar','Flakonlar','Tomchilar','Eritmalar','Mazlar','Boshqa'],'Antibiotik':['Ampulalar','Tabletkalar','Kapsulalar','Suspenziyalar','Boshqa'],'Vitamin':['Tabletkalar','Kapsulalar','Ampulalar','Sirop','Eritmalar','Boshqa'],'BAQ / qo‘shimcha':['Kapsulalar','Tabletkalar','Kukunlar','Suyuqliklar','Boshqa'],'Antiseptik':['Eritmalar','Spreylar','Salfetkalar','Boshqa'],'Maz / krem':['Mazlar','Kremlar','Gellar','Boshqa'],'Sirop / suyuqlik':['Sirop','Eritmalar','Tomchilar','Boshqa'],'Parvarish vositasi':['Kremlar','Mazlar','Gellar','Gigiyena vositalari','Boshqa'],'Bog‘lov materiali':['Bintlar','Plastirlar','Paxta va doka','Boshqa'],'Asbob va jihoz':['Termometrlar','Tonometrlar','Ingalyatorlar','Tibbiy asboblar','Boshqa'],'Boshqa':['Boshqa']};
const UNITS=['шт.','qadoq','ampula','flakon','tube','banka','boshqa'];
const TINT={'Tibbiy buyum':'#7cc6ff','Dori vositasi':'#bda6ff','Antibiotik':'#ff9d9d','Vitamin':'#ffb877','BAQ / qo‘shimcha':'#a5dd80','Antiseptik':'#67dfd6','Maz / krem':'#ffa5cb','Sirop / suyuqlik':'#8fb4ff','Parvarish vositasi':'#ffa5cb','Bog‘lov materiali':'#e8d2a4','Asbob va jihoz':'#aebfce'};
const CAT_ICON={'Tibbiy buyum':'package','Dori vositasi':'pill','Antibiotik':'shield-check','Vitamin':'sun','BAQ / qo‘shimcha':'leaf','Antiseptik':'droplets','Maz / krem':'droplet','Sirop / suyuqlik':'milk','Parvarish vositasi':'droplet','Bog‘lov materiali':'bandage','Asbob va jihoz':'wrench'};
const SUB_ICON={'Shpritslar':'syringe','Ignalar':'syringe','Shprits va tizimlar':'syringe','Bintlar va bog‘lamlar':'bandage','Bintlar':'bandage','Plastirlar':'bandage','Termometrlar':'thermometer','Ampulalar':'ampoule','Tabletkalar':'tablets','Kapsulalar':'pill','Flakonlar':'milk','Tomchilar':'droplet','Eritmalar':'droplets','Sirop':'milk','Spreylar':'spray'};
const label=v=>lang==='ru'?(VAL_RU[v]||v):v;
const norm=s=>String(s??'').toLowerCase().replace(/[‘’ʻʼ`´]/g,"'").replace(/ё/g,'е').replace(/\s+/g,' ').trim();
// Typed text -> value already used in the data (case, apostrophes and Russian label do not create duplicates)
const canon=(v,list)=>list.find(x=>norm(x)===norm(v)||norm(VAL_RU[x])===norm(v))||v.trim();
const uniq=a=>[...new Set(a.filter(Boolean))];
const catOf=p=>p.category||'Boshqa';
const allCats=()=>uniq([...Object.keys(subcategoryMap),...products.map(catOf)]);
const allSubs=()=>uniq([...Object.values(subcategoryMap).flat(),...products.map(p=>p.subcategory)]);
function subOf(p){if(p.subcategory)return p.subcategory;const s=norm((p.name||'')+' '+(p.volume||'')+' '+(p.unit||''));if(/shprits|шприц/.test(s))return 'Shpritslar';if(/ampul|ампул/.test(s))return 'Ampulalar';if(/tablet|таблет/.test(s))return 'Tabletkalar';if(/kapsul|капсул/.test(s))return 'Kapsulalar';if(/flakon|флакон/.test(s))return 'Flakonlar';return 'Boshqa'}
const iconOf=p=>SUB_ICON[subOf(p)]||CAT_ICON[catOf(p)]||'package';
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
const photosOf=p=>Array.isArray(p.photos)?p.photos:[];
const find=id=>products.find(p=>p.id===id);

/* ---------- catalogue ---------- */
const F0={cat:'',sub:'',exp:'',stock:'',brand:''};
let F={...F0},S={sort:'added',dir:1,group:'none',...store.get('view',{})};
const SORTS={added:['num',p=>p.created||p.updated||0,1],name:['text',p=>p.name,0],qty:['num',p=>hasQty(p)?Number(p.quantity):null,1],expiry:['expiry',p=>p.expiry||null,0],category:['text',p=>label(catOf(p)),0],sub:['text',p=>label(subOf(p)),0],brand:['text',p=>p.brand||p.manufacturer||null,0],volume:['num',p=>volNum(p.volume),0]};
if(!SORTS[S.sort])S.sort='added';
const GROUPS={none:null,category:catOf,sub:subOf,expiry:expState,brand:p=>p.brand||p.manufacturer||'—'};
if(!(S.group in GROUPS))S.group='none';
function volNum(v){const m=String(v||'').replace(',','.').match(/(\d+(?:\.\d+)?)\s*(ml|мл|l|л|mg|мг|g|г|kg|кг)?/i);if(!m)return null;const u=(m[2]||'').toLowerCase();return +m[1]*(['l','л','g','г'].includes(u)?1e3:['kg','кг'].includes(u)?1e6:1)}
const hay=p=>norm([p.name,p.brand,p.manufacturer,p.barcode,catOf(p),label(catOf(p)),subOf(p),label(subOf(p)),p.volume,p.needle,p.batch,p.purpose,p.notes].join(' '));
function visible(){const words=norm($('search').value).split(' ').filter(Boolean);
 const a=products.filter(p=>{if(F.cat&&catOf(p)!==F.cat||F.sub&&subOf(p)!==F.sub||F.exp&&!expMatch(p,F.exp)||F.stock&&stockOf(p)!==F.stock||F.brand&&(p.brand||p.manufacturer)!==F.brand)return false;if(!words.length)return true;const h=hay(p);return words.every(w=>h.includes(w))});
 const [,val]=SORTS[S.sort],k=S.dir?-1:1;
 return a.map((p,i)=>[p,val(p),i]).sort((x,y)=>{const a=x[1],b=y[1];if(a==null||a===''||b==null||b==='')return (a==null||a==='')-(b==null||b==='')||x[2]-y[2];const c=typeof a==='number'?a-b:String(a).localeCompare(String(b),lang,{numeric:true});return c*k||x[2]-y[2]}).map(x=>x[0])}
const dirText=()=>{const kind=S.sort==='added'?'added':SORTS[S.sort][0];return T()['d_'+kind][S.dir?1:0]};
function shot(p,i,big){const src=photosOf(p)[i];return src?`<button class="shot" type="button" data-act="zoom" data-id="${esc(p.id)}" data-i="${i}" aria-label="${t('zoom')}: ${esc(p.name)}"><img data-src="${i}" data-id="${esc(p.id)}" alt="" decoding="async">${big||photosOf(p).length<2?'':`<span class="count">${ico('images')}${photosOf(p).length}</span>`}</button>`
 :`<button class="shot nophoto" type="button" data-act="addphoto" data-id="${esc(p.id)}" style="--tint:${tintOf(p)}" aria-label="${t('addPhoto')}: ${esc(p.name)}" title="${t('addPhoto')}"><span class="pic">${ico(iconOf(p))}</span>${big?`<span class="hint">${t('addPhoto')}</span>`:`<span class="count">${ico('camera')}${ico('plus')}</span>`}</button>`}
// Photos are set as properties, so large images never pass through HTML text
function paint(root){root.querySelectorAll('img[data-src]').forEach(im=>{const s=photosOf(find(im.dataset.id)||{})[im.dataset.src];if(s)im.src=s;im.removeAttribute('data-src')})}
function card(p){const s=expState(p),st=stockOf(p);return `<article class="card x-${s}" style="--tint:${tintOf(p)}"><div style="position:relative">${shot(p,0)}<span class="exp is-${s}" title="${t(s)}">${ico(EXP_ICON[s])}<span class="sr">${t(s)}</span>${esc(expText(p)||'EXP ?')}</span></div>
<button class="more" type="button" data-act="info" data-id="${esc(p.id)}" aria-label="${t('info')}: ${esc(p.name)}" title="${t('info')}"><span>${ico('info')}</span></button>
<div class="body"><h3>${esc(p.name)}</h3><div class="row"><span class="qty ${st==='none'?'zero':st==='low'?'low':''}">${hasQty(p)?num(p.quantity):'?'}</span><span class="u">${esc(unitLabel(p.unit))}</span><span class="vol" title="${esc(label(catOf(p)))}">${ico(iconOf(p))}<span>${esc(String(p.volume||'').split(';')[0])}</span></span></div></div></article>`}
function render(){const a=visible(),nf=Object.values(F).filter(Boolean).length;
 const chip=k=>{const n=products.filter(p=>expMatch(p,k)).length;return `<button class="chip" type="button" data-act="exp" data-v="${k}" aria-pressed="${F.exp===k}"><span class="${F.exp===k||!n?'':'is-'+k}">${ico(EXP_ICON[k])}</span><b>${n}</b>${t(k)}</button>`};
 $('summary').innerHTML=`<span class="chip stat"><b>${products.length}</b>${t('types')}</span>`+Object.entries(unitTotals(products)).map(([u,n])=>`<span class="chip stat"><b>${num(n)}</b>${esc(unitLabel(u))}</span>`).join('')+'<span class="sep"></span>'+['expired','soon30','soon','unknown'].map(chip).join('');
 $('filterBtn').innerHTML=ico('sliders-horizontal')+(nf?`<b>${nf}</b>`:'');
 $('sortRow').innerHTML=`<button type="button" data-act="sort" aria-label="${t('sort')}: ${t('s_'+S.sort)}, ${dirText()}">${ico(S.dir?'arrow-down':'arrow-up')}${t('s_'+S.sort)}</button><button type="button" data-act="group" aria-label="${t('group')}: ${t('g_'+S.group)}">${ico('layers')}${t('g_'+S.group)}</button><span>${a.length} / ${products.length}</span>`;
 const tag=(k,v)=>F[k]?`<button class="chip" type="button" data-act="unfilter" data-v="${k}" aria-label="${t('reset')}: ${esc(v)}">${esc(v)}${ico('x')}</button>`:'';
 $('active').innerHTML=nf?tag('cat',label(F.cat))+tag('sub',label(F.sub))+tag('exp',t(F.exp))+tag('stock',t('st_'+F.stock))+tag('brand',F.brand)+(nf>1?`<button class="chip" type="button" data-act="reset">${t('reset')}</button>`:''):'';
 let h='';const g=GROUPS[S.group];
 if(!g)h=a.map(card).join('');else{const m=new Map();a.forEach(p=>{const k=g(p);m.has(k)?m.get(k).push(p):m.set(k,[p])});const name=k=>S.group==='expiry'?t(k):label(k),ord=['expired','soon30','soon','ok','unknown'];
  h=[...m].sort((x,y)=>S.group==='expiry'?ord.indexOf(x[0])-ord.indexOf(y[0]):name(x[0]).localeCompare(name(y[0]),lang)).map(([k,i])=>`<h2 class="group" style="margin:0">${esc(name(k))}<small>${i.length} ${t('types')}${totalsText(i)?' · '+esc(totalsText(i)):''}</small></h2>`+i.map(card).join('')).join('')}
 const none=products.length>0;
 $('list').innerHTML=h||`<div class="void"><b>${t(none?'none':'empty')}</b>${t(none?'noneHint':'emptyHint')}<br><button class="solid" type="button" data-act="${none?'reset':'add'}">${t(none?'reset':'add')}</button></div>`;
 paint($('list'));if(!$('backupView').hidden)renderBackup()}
function chrome(){document.documentElement.lang=lang;document.title='HOME MEDICINE · '+t('title');$('pageTitle').textContent=t('title');$('search').placeholder=t('search');$('search').setAttribute('aria-label',t('search'));$('searchIcon').innerHTML=ico('search');
 $('langBtn').textContent=t('other');$('helpBtn').innerHTML=ico('unknown');$('helpBtn').title=t('help');$('helpBtn').setAttribute('aria-label',t('help'));$('filterBtn').title=t('filters');$('filterBtn').setAttribute('aria-label',t('filters'));$('addTop').innerHTML=ico('plus')+t('add');
 const b=!$('backupView').hidden,tab=(v,i,on)=>`<button type="button" data-act="view" data-v="${v}" ${on?'aria-current="page"':''}>${ico(i)}${t(v)}</button>`;
 $('tabs').innerHTML=tab('catalog','layout-grid',!b)+tab('backup','archive',b);
 $('dock').innerHTML=tab('catalog','layout-grid',!b)+`<button class="solid" type="button" data-act="add">${ico('plus')}${t('add')}</button>`+tab('backup','archive',b)}
let catalogY=0;
function view(v){const b=v==='backup',was=!$('backupView').hidden;if(!was&&b)catalogY=scrollY;$('backupView').hidden=!b;$('catalogView').hidden=b;chrome();if(b){renderBackup();scrollTo(0,0)}else scrollTo(0,was?catalogY:0)}

/* ---------- dialogs ---------- */
const show=d=>{if(!d.open)d.showModal()};
const head=(title,extra='')=>`<div class="sh-head"><h2>${esc(title)}</h2>${extra}<button class="ghost sq" type="button" data-act="close" aria-label="${t('close')}" title="${t('close')}">${ico('x')}</button></div>`;
function ask(title,text,ok,cancel,danger=true){return new Promise(done=>{const d=$('ask');d.innerHTML=`<h2>${esc(title)}</h2><p>${esc(text)}</p><div><button class="ghost" type="button" value="">${esc(cancel)}</button><button class="${danger?'danger':'solid'}" type="button" value="1">${esc(ok)}</button></div>`;let r=false;d.querySelectorAll('button').forEach(b=>b.onclick=()=>{r=!!b.value;d.close()});d.onclose=()=>done(r);show(d);d.querySelector('button').focus()})}
let toastTimer;
function toast(msg,undo){const e=$('toast');e.innerHTML=`<p>${esc(msg)}</p>${undo?`<button type="button">${t('undo')}</button>`:''}`;try{e.hidePopover();}catch{}try{e.showPopover()}catch{}if(undo)e.querySelector('button').onclick=()=>{try{e.hidePopover()}catch{}undo()};clearTimeout(toastTimer);toastTimer=setTimeout(()=>{try{e.hidePopover()}catch{}},undo?7000:3500)}
function panelFilters(){const d=$('panel'),y=d.querySelector('.sh-body')?.scrollTop||0,same=d.open;
 const row=(k,opts)=>opts.length?`<div class="lab">${t('f_'+k)}</div><div class="opts">${[['',t('all')],...opts].map(([v,l])=>`<button class="chip" type="button" data-act="set" data-k="${k}" data-v="${esc(v)}" aria-pressed="${F[k]===v}">${esc(l)}</button>`).join('')}</div>`:'';
 const cats=uniq(products.map(catOf)),subs=uniq(products.filter(p=>!F.cat||catOf(p)===F.cat).map(subOf)),brands=uniq(products.map(p=>p.brand||p.manufacturer)).sort((a,b)=>a.localeCompare(b,lang));
 d.innerHTML=head(t('filters'))+`<div class="sh-body">${row('cat',cats.map(c=>[c,label(c)]))}${row('sub',subs.map(c=>[c,label(c)]))}${row('exp',['ok','soon','soon30','expired','unknown'].map(k=>[k,t(k)]))}${row('stock',['has','low','none','unknown'].map(k=>[k,t('st_'+k)]))}${row('brand',brands.map(b=>[b,b]))}</div><div class="sh-foot"><button class="ghost" type="button" data-act="reset">${t('reset')}</button><button class="solid" type="button" data-act="close">${t('show',visible().length)}</button></div>`;show(d);if(same)d.querySelector('.sh-body').scrollTop=y}
function panelList(kind){const d=$('panel'),sort=kind==='sort';d.innerHTML=head(t(kind))+`<div class="sh-body">${(sort?Object.keys(SORTS):Object.keys(GROUPS)).map(k=>{const on=(sort?S.sort:S.group)===k;return `<button class="opt" type="button" data-act="pick" data-k="${kind}" data-v="${k}" aria-pressed="${on}">${ico(sort?(S.dir?'arrow-down':'arrow-up'):'check')}${t((sort?'s_':'g_')+k)}${sort&&on?`<small>${dirText()}</small>`:''}</button>`}).join('')}</div>`;show(d)}
function panelHelp(){const d=$('panel'),l=(i,x,c='')=>`<div><span class="${c}">${ico(i)}</span><span>${x}</span></div>`;d.innerHTML=head(t('help'))+`<div class="sh-body"><div class="legend">${l('zoom-in',t('h_photo'))}${l('info',t('h_info'))}</div><div class="lab">${t('h_status')}</div><div class="legend">${['ok','soon','soon30','expired','unknown'].map(k=>l(EXP_ICON[k],t(k),'is-'+k)).join('')}</div><div class="legend" style="margin-top:20px">${l('info',t('h_assumed'))}${l('layers',t('h_low'))}${l('lock',t('h_priv'))}${l('triangle-alert',t('h_med'))}</div></div>`;show(d)}

/* ---------- details ---------- */
let detailId=null,draftQty=null;
function details(id,keep){const p=find(id),d=$('details');if(!p)return;if(!keep)draftQty=null;const y=keep?d.querySelector('.sh-body')?.scrollTop:0,open=keep?[...d.querySelectorAll('details')].map(x=>x.open):null;detailId=id;
 const s=expState(p),ph=photosOf(p),q=draftQty??(hasQty(p)?Number(p.quantity):null),prec=precOf(p),st=stockOf(p);
 const sec=(title,rows,long)=>{rows=rows.filter(r=>r[1]!==''&&r[1]!=null);return rows.length?`<details class="sec"><summary>${title}${ico('down')}</summary><dl class="${long?'long':''}">${rows.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>`:''};
 const log=(p.stockLog||[]).slice(-8).reverse().map(x=>[new Date(x.t).toLocaleDateString('ru-RU'),`${x.from??'?'} → ${x.to??'?'}`]);
 d.innerHTML=head(t('info'),`<button class="ghost sq" type="button" data-act="edit" data-id="${esc(id)}" aria-label="${t('edit')}" title="${t('edit')}">${ico('pencil')}</button>`)+`<div class="sh-body"><div class="gal ${ph.length>1?'multi':''}">${ph.length?ph.map((_,i)=>shot(p,i,true)).join(''):shot(p,0,true)}</div>
<h3 class="d-title">${esc(p.name)}</h3><p class="d-sub" style="--tint:${tintOf(p)}">${ico(iconOf(p))}${esc(uniq([label(catOf(p)),label(subOf(p))]).join(' · '))}</p>
<div class="facts"><div class="fact"><small>${t('quantity')}</small><div class="step">${`<button type="button" data-act="step" data-v="-1" aria-label="${t('minus')}" ${q?'':'disabled'}>${ico('minus')}</button>`}<span class="big" aria-live="polite">${q==null?'?':num(q)} <em>${esc(unitLabel(p.unit))}</em></span><button type="button" data-act="step" data-v="1" aria-label="${t('plus')}">${ico('plus')}</button></div>${q==null?`<p>${t('noQty')}</p>`:st!=='has'&&draftQty==null?`<p class="${st==='none'?'is-expired':'is-soon'}">${t('st_'+st)}</p>`:''}</div>
<div class="fact"><small>EXP</small><div class="big is-${s}">${ico(EXP_ICON[s])}${esc(expText(p)||'—')}</div><p><span class="is-${s}">${t(s)}</span>${assumed(p)?'<br>'+t('p_assumed'):prec==='year'||prec==='month'?'<br>'+t('p_'+prec):''}</p></div>
${draftQty!=null&&draftQty!==(hasQty(p)?Number(p.quantity):null)?`<button class="solid" type="button" data-act="saveqty">${ico('check')}${t('saveQty')}: ${hasQty(p)?num(p.quantity):'?'} → ${num(draftQty)}</button>`:''}</div>
${sec(t('sec_main'),[[t('brand'),p.brand],[t('manufacturer'),p.manufacturer],[t('volume'),p.volume],[t('needle'),p.needle]]).replace('<details','<details open')}
${sec(t('sec_stock'),[[t('remaining'),p.remaining],[t('packs'),p.packs],[t('minQty'),p.minQty],...log])}
${sec(t('sec_dates'),[[t('production'),ymText(p.production)],[t('expiry'),expText(p)],[t('batch'),p.batch],[t('shelfLife'),p.shelfLife]])}
${sec(t('sec_store'),[[t('sterile'),p.sterile],[t('storage'),p.storage]])}
${sec(t('sec_mark'),[[t('barcode'),p.barcode],[t('purpose'),p.purpose]])}
${sec(t('sec_notes'),[['',p.notes]],true)}</div><div class="sh-foot"><button class="danger sq" type="button" data-act="del" data-id="${esc(id)}" aria-label="${t('del')}" title="${t('del')}">${ico('trash')}</button><button class="solid" type="button" data-act="edit" data-id="${esc(id)}">${ico('pencil')}${t('edit')}</button></div>`;
 paint(d);if(open)d.querySelectorAll('details').forEach((x,i)=>{if(open[i]!=null)x.open=open[i]});show(d);d.querySelector('.sh-body').scrollTop=y||0}
// Quantity change made by the owner: keeps a short history and the matching "8 dona" text in step
function withQty(p,to){const from=hasQty(p)?Number(p.quantity):null;if(from===to)return p;const n={...p,quantity:to,stockLog:[...(p.stockLog||[]),{t:Date.now(),from,to}].slice(-50)};const m=String(p.remaining||'').match(/^(\d+)(\s+(?:dona|ampula|шт\.?))$/i);if(m&&Number(m[1])===from&&to!=null)n.remaining=to+m[2];return n}
async function saveQty(){const p=find(detailId);if(!p||draftQty==null)return;if(await guarded(()=>put({...withQty(p,draftQty),updated:Date.now()}))){draftQty=null;await refresh();details(p.id,true);toast(t('saved'))}}
const gone=()=>store.get('deleted-seeds',[]);
async function del(id){const p=find(id);if(!p||!await ask(t('delQ'),t('delT',p.name),t('del'),t('cancel')))return;
 if(!await guarded(()=>remove(id)))return;const isSeed=seed().some(s=>s.id===id);if(isSeed)store.set('deleted-seeds',uniq([...gone(),id]));$('details').close();await refresh();
 toast(t('deleted'),async()=>{if(await guarded(()=>put(p))){store.set('deleted-seeds',gone().filter(x=>x!==id));await refresh()}})}

/* ---------- photos ---------- */
async function readPhoto(file){if(!file.type.startsWith('image/')&&!/\.(jpe?g|png|heic|webp)$/i.test(file.name))throw Error('type');
 const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();const k=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);const s=c.toDataURL('image/jpeg',.9);c.width=c.height=0;if(!s.startsWith('data:image/jpeg'))throw Error('decode');return s}finally{URL.revokeObjectURL(url)}}
async function readPhotos(files){const out=[];let bad=0;for(const f of files){try{out.push(await readPhoto(f))}catch{bad++}}if(bad)toast(t('badPhoto'));return out}
let quickId=null;
$('quickPhoto').onchange=async e=>{const id=quickId,add=await readPhotos([...e.target.files]);e.target.value='';const p=find(id);if(!p||!add.length)return;if(await guarded(()=>put({...p,photos:[...photosOf(p),...add],updated:Date.now()}))){await refresh();if($('details').open&&detailId===id)details(id,true);toast(t('photoSaved'))}};

/* ---------- photo viewer: pinch, drag, double tap, swipe, wheel, keys ---------- */
const V={list:[],i:0,z:1,x:0,y:0,p:new Map()};
function openViewer(id,i){const p=find(id);if(!p||!photosOf(p).length)return;V.list=photosOf(p);V.i=i;const d=$('viewer');
 d.innerHTML=`<div class="v-head"><b>${esc(p.name)}</b><button class="ghost sq" type="button" data-act="close" aria-label="${t('close')}">${ico('x')}</button></div><div class="v-stage"><img alt="${esc(p.name)}" draggable="false"></div><div class="v-foot"><button class="ghost sq" type="button" data-act="vnav" data-v="-1" aria-label="${t('prev')}">${ico('left')}</button><button class="ghost sq" type="button" data-act="vzoom" data-v="-1" aria-label="${t('zoomOut')}">${ico('zoom-out')}</button><span></span><button class="ghost sq" type="button" data-act="vzoom" data-v="1" aria-label="${t('zoomIn')}">${ico('zoom-in')}</button><button class="ghost sq" type="button" data-act="vnav" data-v="1" aria-label="${t('next')}">${ico('right')}</button></div>`;
 const st=d.querySelector('.v-stage');let start=null,lastTap=0;V.p.clear();
 const mid=()=>{const a=[...V.p.values()];return {x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}};
 const begin=()=>{const a=[...V.p.values()];start=a.length>1?{...mid(),z:V.z,ox:V.x,oy:V.y,two:true}:a.length?{x:a[0].x,y:a[0].y,ox:V.x,oy:V.y,at:Date.now()}:null};
 st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);V.p.set(e.pointerId,{x:e.clientX,y:e.clientY});begin()};
 st.onpointermove=e=>{if(!V.p.has(e.pointerId)||!start)return;V.p.set(e.pointerId,{x:e.clientX,y:e.clientY});if(start.two&&V.p.size>1){const m=mid(),r=st.getBoundingClientRect(),z=Math.min(8,Math.max(1,start.z*m.d/start.d)),cx=start.x-r.left-r.width/2,cy=start.y-r.top-r.height/2;V.x=cx-(cx-start.ox)*z/start.z+m.x-start.x;V.y=cy-(cy-start.oy)*z/start.z+m.y-start.y;V.z=z;place()}else if(!start.two){V.x=start.ox+e.clientX-start.x;V.y=V.z>1?start.oy+e.clientY-start.y:0;place(V.z===1)}};
 const up=e=>{if(!V.p.delete(e.pointerId))return;const s=start;if(s&&!s.two&&e.type==='pointerup'){const dx=e.clientX-s.x,dy=e.clientY-s.y;if(V.z===1&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)&&V.list.length>1)return nav(dx<0?1:-1),begin();if(Math.hypot(dx,dy)<10){const n=Date.now();if(n-lastTap<320){lastTap=0;V.z>1?zoomTo(1):zoomTo(3,e)}else lastTap=n}}place();begin()};
 st.onpointerup=st.onpointercancel=up;st.onwheel=e=>{e.preventDefault();zoomTo(V.z*Math.exp(-e.deltaY*.0022),e)};
 nav(0);show(d)}
function nav(k){const n=V.list.length;V.i=(V.i+k+n)%n;V.z=1;V.x=V.y=0;const d=$('viewer');d.querySelector('.v-stage img').src=V.list[V.i];d.querySelector('.v-foot span').textContent=(V.i+1)+' / '+n;d.querySelectorAll('[data-act=vnav]').forEach(b=>b.hidden=n<2);place()}
function place(free){const st=$('viewer').querySelector('.v-stage'),im=st.firstElementChild;if(!free){const mx=st.clientWidth*(V.z-1)/2,my=st.clientHeight*(V.z-1)/2;V.x=Math.max(-mx,Math.min(mx,V.x));V.y=Math.max(-my,Math.min(my,V.y))}im.style.transform=`translate(${V.x}px,${V.y}px) scale(${V.z})`}
function zoomTo(z,e){z=Math.min(8,Math.max(1,z));const r=$('viewer').querySelector('.v-stage').getBoundingClientRect(),cx=e?e.clientX-r.left-r.width/2:0,cy=e?e.clientY-r.top-r.height/2:0;V.x=cx-(cx-V.x)*z/V.z;V.y=cy-(cy-V.y)*z/V.z;V.z=z;place()}
$('viewer').onkeydown=e=>{if(e.key==='ArrowRight'&&V.list.length>1)nav(1);else if(e.key==='ArrowLeft'&&V.list.length>1)nav(-1);else if(e.key==='+'||e.key==='=')zoomTo(V.z*1.5);else if(e.key==='-')zoomTo(V.z/1.5)};
$('viewer').addEventListener('close',()=>{$('viewer').innerHTML=''});

/* ---------- add / edit form ---------- */
let E=null;
const PLAIN=['name','brand','manufacturer','barcode','volume','needle','remaining','shelfLife','storage','sterile','batch','purpose','notes'];
function editor(p){const d=$('editor'),x=p||{category:'Tibbiy buyum',unit:'шт.'};E={p,photos:p?[...photosOf(p)]:[]};
 const [ey,em,ed]=(x.expiry||'').split('-'),k=precOf(x),[py,pm]=/^\d{4}(-\d{2})?/.test(x.production||'')?x.production.split('-'):[];
 const inp=(id,cls='',a='')=>`<div class="fl ${cls}"><label for="f_${id}">${t(id)}</label><input class="in" id="f_${id}" value="${esc(x[id]??'')}" autocomplete="off" ${a}><p class="err" id="er_${id}"></p></div>`;
 const area=id=>`<div class="fl"><label for="f_${id}">${t(id)}</label><textarea class="in" id="f_${id}">${esc(x[id]??'')}</textarea></div>`;
 const mon=(id,v)=>`<select class="in" id="${id}" aria-label="${t('month')}"><option value="">${t('month')}</option>${t('months').map((m,i)=>{const n=String(i+1).padStart(2,'0');return `<option value="${n}" ${v===n?'selected':''}>${m}</option>`}).join('')}</select>`;
 const n=(id,v,ph)=>`<input class="in" id="${id}" inputmode="numeric" maxlength="${ph==='year'?4:2}" placeholder="${t(ph)}" aria-label="${t(ph)}" value="${esc(v||'')}" autocomplete="off">`;
 const sec=(title,body,open)=>`<details class="sec" ${open?'open':''}><summary>${title}${ico('down')}</summary><div class="f">${body}</div></details>`;
 const units=uniq([...UNITS,unitKey(x.unit||'')]);
 d.innerHTML=head(t(p?'editItem':'newItem'))+`<form class="sh-body" id="form" novalidate><div class="f">
${inp('name','','required')}
<div class="fl"><span class="cap">${t('photos')}</span><div class="thumbs" id="thumbs"></div><input id="f_photos" type="file" accept="image/*" multiple hidden></div>
${inp('quantity','h','inputmode="decimal"')}<div class="fl h"><label for="f_unit">${t('unit')}</label><select class="in" id="f_unit">${units.map(u=>`<option value="${esc(u)}" ${u===unitKey(x.unit||'')?'selected':''}>${esc(unitLabel(u))}</option>`).join('')}</select></div>
<div class="fl"><label for="f_category">${t('category')}</label><select class="in" id="f_category">${allCats().map(c=>`<option value="${esc(c)}" ${c===catOf(x)?'selected':''}>${esc(label(c))}</option>`).join('')}<option value="+">${t('ownCat')}</option></select><input class="in" id="f_newcat" style="margin-top:8px" placeholder="${t('ownCatPh')}" aria-label="${t('ownCatPh')}" hidden><p class="err" id="er_category"></p></div>
<div class="fl"><label for="f_subcategory">${t('subcategory')}</label><input class="in" id="f_subcategory" autocomplete="off" value="${esc(p?label(subOf(p)):'')}"><div class="sugg" id="sugg"></div></div>
${inp('volume','','placeholder="2 ml, 500 mg, 30 g"')}</div>
${sec(t('sec_dates'),`<div class="fl"><span class="cap">${t('expiry')}</span><div class="trio">${n('f_ey',ey,'year')}${mon('f_em',k==='year'?'':em)}${n('f_ed',k==='day'?ed:'','day')}</div><p class="err" id="er_expiry"></p><p class="note">${t('dateHint')}</p><label class="check"><input type="checkbox" id="f_assumed" ${assumed(x)?'checked':''}>${t('assumed')}</label></div><div class="fl"><span class="cap">${t('production')}</span><div class="duo">${n('f_py',py,'year')}${mon('f_pm',pm)}</div><p class="err" id="er_production"></p></div>${inp('batch','h')}${inp('shelfLife','h')}`,true)}
${sec(t('sec_mark'),inp('brand','h')+inp('manufacturer','h')+inp('barcode','','inputmode="numeric"')+inp('needle')+area('purpose'))}
${sec(t('sec_store'),inp('sterile')+inp('storage'))}
${sec(t('sec_stock'),inp('remaining')+inp('packs','h','inputmode="numeric"')+inp('minQty','h','inputmode="decimal"'))}
${sec(t('sec_notes'),area('notes'))}</form><div class="sh-foot"><button class="ghost" type="button" data-act="close">${t('cancel')}</button><button class="solid" type="submit" form="form">${ico('check')}${t('save')}</button></div>`;
 E.dates=['f_ey','f_em','f_ed','f_assumed'].map(val).join('|');E.prod=val('f_py')+'|'+val('f_pm');E.sub=$('f_subcategory').value;
 thumbs();sugg();E.snap=snap();
 $('f_category').onchange=()=>{$('f_newcat').hidden=$('f_category').value!=='+';if(!$('f_newcat').hidden)$('f_newcat').focus();sugg()};$('f_subcategory').oninput=sugg;
 $('f_photos').onchange=async e=>{const cur=E,a=await readPhotos([...e.target.files]);if(E!==cur)return;E.photos.push(...a);$('f_photos').value='';thumbs()};
 $('form').onsubmit=submit;show(d);d.querySelector('.sh-body').scrollTop=0;if(document.activeElement?.matches('input'))document.activeElement.blur()}
const val=id=>{const e=$(id);return e.type==='checkbox'?String(e.checked):e.value.trim()};
const snap=()=>[...$('form').querySelectorAll('.in,[type=checkbox]')].map(e=>e.type==='checkbox'?e.checked:e.value).join('\u0001')+'\u0001'+E.photos.length+E.photos.map(s=>s.length+s.slice(-24)).join();
function sugg(){const c=$('f_category').value,v=norm($('f_subcategory').value);$('sugg').innerHTML=uniq([...(subcategoryMap[c]||[]),...products.filter(p=>catOf(p)===c).map(p=>p.subcategory)]).map(s=>`<button class="chip" type="button" data-act="sub" data-v="${esc(label(s))}" aria-pressed="${norm(label(s))===v}">${esc(label(s))}</button>`).join('')}
function thumbs(){$('thumbs').innerHTML=E.photos.map((_,i)=>`<div class="thumb"><img alt=""><button class="cv ${i?'':'on'}" type="button" data-act="cover" data-i="${i}" aria-label="${t(i?'cover':'isCover')}" title="${t(i?'cover':'isCover')}"><span>${ico('star')}</span></button><button class="rm" type="button" data-act="rmphoto" data-i="${i}" aria-label="${t('removePhoto')}" title="${t('removePhoto')}"><span>${ico('x')}</span></button></div>`).join('')+`<button class="pick" type="button" data-act="pickphoto">${ico('camera')}${t('addPhoto')}</button>`;$('thumbs').querySelectorAll('img').forEach((im,i)=>im.src=E.photos[i])}
// Year, year+month or full date. Unknown parts stay unknown: the end of the period is stored with its precision.
function parseDate(y,m,d){if(!y&&!m&&!d)return {v:''};if(!/^(19|20)\d\d$/.test(y)||d&&!m)return null;if(!m)return {v:y+'-12-31',k:'year'};const last=new Date(+y,+m,0).getDate();if(!d)return {v:`${y}-${m}-${last}`,k:'month'};if(!/^\d{1,2}$/.test(d)||+d<1||+d>last)return null;return {v:`${y}-${m}-${d.padStart(2,'0')}`,k:'day'}}
const parseNum=s=>s===''?null:Number(s.replace(',','.'));
async function submit(e){e.preventDefault();const p=E.p,errs={};
 const qty=parseNum(val('f_quantity')),packs=parseNum(val('f_packs')),min=parseNum(val('f_minQty')),bad=n=>n!==null&&!(n>=0&&Number.isFinite(n));
 let cat=$('f_category').value;if(cat==='+')cat=canon(val('f_newcat'),allCats());
 const exp=parseDate(val('f_ey'),val('f_em'),val('f_ed')),pr=parseDate(val('f_py'),val('f_pm'),'');
 if(!val('f_name'))errs.name=t('e_name');if(bad(qty))errs.quantity=t('e_qty');if(bad(packs))errs.packs=t('e_qty');if(bad(min))errs.minQty=t('e_qty');if(!cat)errs.category=t('e_cat');if(!exp)errs.expiry=t('e_date');if(!pr)errs.production=t('e_date');
 $('form').querySelectorAll('.err').forEach(x=>x.textContent='');$('form').querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
 const ks=Object.keys(errs);if(ks.length){ks.forEach(k=>{const er=$('er_'+k);er.textContent=errs[k];er.closest('details')?.setAttribute('open','');($('f_'+k)||er.parentElement.querySelector('.in')).setAttribute('aria-invalid','true')});const f=$('form').querySelector('[aria-invalid]');f.focus();f.scrollIntoView({block:'center'});return}
 // Start from the stored record, so fields that are not on the form are never lost
 let n={...(p?find(p.id)||p:{id:makeId(),created:Date.now()})};
 PLAIN.forEach(k=>{n[k]=val('f_'+k)});const text=n.remaining,textSame=text===(p?.remaining||'').trim();
 n=withQty(p?n:{...n,quantity:qty},qty);if(!textSame)n.remaining=text;
 n.unit=$('f_unit').value===unitKey(p?.unit||'')&&p?.unit?p.unit:$('f_unit').value;n.category=cat;n.packs=packs;n.minQty=min;n.photos=E.photos;
 const sub=val('f_subcategory');n.subcategory=p&&sub===E.sub?(p.subcategory||subOf(n)):sub?canon(sub,allSubs()):'';if(!n.subcategory)n.subcategory=subOf(n);
 if(!p||E.dates!==['f_ey','f_em','f_ed','f_assumed'].map(val).join('|')){n.expiry=exp.v;const as=!!exp.v&&$('f_assumed').checked;n.expiryPrecision=exp.k||'';n.expiryEstimated=!!exp.v&&(exp.k!=='day'||as);n.expiryAssumed=as}
 if(!p||E.prod!==val('f_py')+'|'+val('f_pm'))n.production=!pr.v?'':pr.k==='year'?pr.v.slice(0,4):pr.v.slice(0,7);
 n.updated=Date.now();n.created=n.created||Date.now();
 if(await guarded(()=>put(n))){E=null;$('editor').close();await refresh();if($('details').open)details(n.id,true);toast(t('saved'));navigator.storage?.persist?.().catch(()=>{})}}
async function closeEditor(){if(E&&snap()!==E.snap&&!await ask(t('leaveQ'),t('leaveT'),t('leave'),t('stay')))return;E=null;$('editor').close()}
$('editor').addEventListener('cancel',e=>{e.preventDefault();closeEditor()});

/* ---------- backup ---------- */
function renderBackup(){const last=store.get('last-backup',null);$('backupView').innerHTML=`<div class="bk"><h2>${t('b_title')}</h2><p>${t('b_text')}</p><button class="big-act pri" type="button" data-act="export">${ico('download')}<span><b>${t('b_export')}</b><small>${t('b_export2')}</small></span></button><button class="big-act" type="button" data-act="import">${ico('upload')}<span><b>${t('b_import')}</b><small>${t('b_import2')}</small></span></button><dl><dt>${t('b_last')}</dt><dd>${last?new Date(last).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'}):t('b_never')}</dd><dt>${t('b_items')}</dt><dd>${products.length}</dd><dt>${t('b_size')}</dt><dd>${products.reduce((a,p)=>a+photosOf(p).length,0)}</dd></dl></div>`}
async function exportFile(download){const name='home-medicine-backup-'+new Date().toLocaleDateString('sv')+'.json',file=new File([JSON.stringify({app:'HOME MEDICINE INVENTORY',version:1,exportedAt:new Date().toISOString(),products})],name,{type:'application/json'});
 // Installed iPhone apps cannot download files, so the system share sheet is used there
 if(!download&&matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return false;return exportFile(true)}}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
 store.set('last-backup',Date.now());if(!$('backupView').hidden)renderBackup();toast(t('b_done'));return true}
let I=null;
const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s+'T12:00:00'));
function cleanRecord(r){if(!r||typeof r!=='object'||Array.isArray(r)||typeof r.id!=='string'||!r.id||typeof r.name!=='string'||!r.name.trim())return null;const o={...r};delete o.__proto__;o.photos=(Array.isArray(r.photos)?r.photos:[]).filter(s=>typeof s==='string'&&/^data:image\/(jpeg|jpg|png|webp|gif|heic|heif|avif|bmp)[;,]/i.test(s));
 ['quantity','packs','minQty'].forEach(k=>{if(k in o&&o[k]!==null)o[k]=o[k]===''||!Number.isFinite(Number(o[k]))||Number(o[k])<0?null:Number(o[k])});
 [...PLAIN,'category','subcategory','unit','production'].forEach(k=>{if(k in o&&typeof o[k]!=='string')o[k]=o[k]==null?'':String(o[k])});if(o.expiry&&!isDate(o.expiry))o.expiry='';if(!Array.isArray(o.stockLog))delete o.stockLog;return o}
$('importFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{let d;try{d=JSON.parse(await f.text())}catch{throw Error(t('i_notjson'))}
  if(!d||!Array.isArray(d.products)||d.app&&d.app!=='HOME MEDICINE INVENTORY')throw Error(t('i_notjson'));if(Number(d.version)>1)throw Error(t('i_newer'));
  const map=new Map();let bad=0;d.products.forEach(r=>{const c=cleanRecord(r);c?map.set(c.id,c):bad++});const list=[...map.values()];if(!list.length)throw Error(t('i_none'));I=list;
  const same=list.filter(r=>find(r.id)).length,b=(m,i,c='')=>`<button class="big-act ${c}" type="button" data-act="doimport" data-v="${m}">${ico(i)}<span><b>${t('i_'+m)}</b><small>${t('i_'+m+'2')}</small></span></button>`;
  $('panel').innerHTML=head(t('i_title'))+`<div class="sh-body"><p style="margin-top:0">${esc(t('i_info',list.length,list.length-same,same,list.reduce((a,r)=>a+r.photos.length,0)))}${bad?'<br>'+t('i_bad')+bad:''}</p>${b('merge','layers','pri')}${b('new','plus')}${b('replace','rotate','warn')}</div>`;show($('panel'))
 }catch(err){toast(t('i_fail')+err.message)}};
async function doImport(mode){const list=I;if(!list)return;
 if(mode==='replace'){if(products.length&&!await exportFile(true))return;if(!await ask(t('i_replaceQ'),t('i_replaceT',products.length),t('i_replaceOk'),t('cancel')))return}
 const cur=new Map(products.map(p=>[p.id,p])),todo=mode==='new'?list.filter(r=>!cur.has(r.id)):list.map(r=>{const c=cur.get(r.id);return mode==='merge'&&c&&!r.photos.length&&photosOf(c).length?{...r,photos:c.photos}:r});
 if(!await guarded(()=>write(s=>{if(mode==='replace')s.clear();todo.forEach(r=>s.put(r))})))return;
 I=null;const ids=new Set(todo.map(r=>r.id));store.set('deleted-seeds',mode==='replace'?seed().map(s=>s.id).filter(i=>!ids.has(i)):gone().filter(i=>!ids.has(i)));
 $('panel').close();await refresh();toast(t('i_done',todo.length))}

/* ---------- actions ---------- */
const refreshPanel=()=>{render();if($('panel').open&&$('panel').querySelector('[data-act=set]'))panelFilters()};
const A={
 view:b=>view(b.dataset.v),lang(){lang=lang==='uz'?'ru':'uz';store.set('lang',lang);chrome();render()},help:panelHelp,add:()=>editor(null),
 filters:panelFilters,sort:()=>panelList('sort'),group:()=>panelList('group'),
 exp(b){F.exp=F.exp===b.dataset.v?'':b.dataset.v;render()},unfilter(b){F[b.dataset.v]='';if(b.dataset.v==='cat')F.sub='';render()},
 reset(b){F={...F0};if(!b.closest('dialog'))$('search').value='';refreshPanel()},
 set(b){const {k,v}=b.dataset;F[k]=v;if(k==='cat')F.sub='';refreshPanel();$('panel').querySelector(`[data-k="${k}"][aria-pressed=true]`)?.focus({preventScroll:true})},
 pick(b){const {k,v}=b.dataset;if(k==='sort'){if(S.sort===v)S.dir=S.dir?0:1;else{S.sort=v;S.dir=SORTS[v][2]}}else S.group=v;store.set('view',S);render();if(k==='sort'){panelList('sort');$('panel').querySelector('[aria-pressed=true]').focus({preventScroll:true})}else $('panel').close()},
 close(b){const d=b.closest('dialog');d.id==='editor'?closeEditor():d.close()},
 zoom:b=>openViewer(b.dataset.id,+b.dataset.i),addphoto(b){quickId=b.dataset.id;$('quickPhoto').click()},info:b=>details(b.dataset.id),
 vnav:b=>nav(+b.dataset.v),vzoom:b=>zoomTo(V.z*(b.dataset.v>0?1.6:1/1.6)),
 step(b){const p=find(detailId);draftQty=Math.max(0,Math.round(((draftQty??(hasQty(p)?Number(p.quantity):0))+ +b.dataset.v)*1000)/1000);details(detailId,true);$('details').querySelector(`[data-act=step][data-v="${b.dataset.v}"]`).focus({preventScroll:true})},saveqty:saveQty,
 edit:b=>editor(find(b.dataset.id)),del:b=>del(b.dataset.id),
 pickphoto:()=>$('f_photos').click(),rmphoto(b){E.photos.splice(+b.dataset.i,1);thumbs()},cover(b){E.photos.unshift(...E.photos.splice(+b.dataset.i,1));thumbs()},sub(b){$('f_subcategory').value=b.dataset.v;sugg()},
 export:()=>exportFile(),import:()=>$('importFile').click(),doimport:b=>doImport(b.dataset.v)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){A[b.dataset.act]?.(b);return}if(e.target===$('details')||e.target===$('panel')){const r=e.target.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)e.target.close()}});
$('search').oninput=render;$('search').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};

/* ---------- start ---------- */
(async()=>{chrome();try{db=await openDB();db.onversionchange=()=>db.close();const existing=await all(),hidden=gone();
 // Starter records are added only when their ID is missing and the owner has not deleted them
 for(const p of seed()){const c=existing.find(x=>x.id===p.id);if(!c){if(!hidden.includes(p.id))await put(p)}else if(p.id==='HL-005'&&c.quantity==null&&!c.expiry)await put({...c,...p,photos:c.photos||p.photos,created:c.created||p.created})}
 await refresh()}catch(e){$('list').innerHTML=`<div class="void"><b>${t('dbFail')}</b>${esc(e?.message||e)}</div>`}
 if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})})();
