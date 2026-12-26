'use strict';
/* «Съёмка»: photos by slot, auto corners, one zip for Claude. Draft lives in the same DB; originals stay in p.shoot until the product is filled. */
const SH_T={
ru:{title:'Съёмка',new:'Новая съёмка',cont:'Продолжить',cam:'Камера',gal:'Галерея',front:'Коробка: перед',back:'Коробка: зад',left:'Бок слева',right:'Бок справа',top:'Верх',bottom:'Низ',blf:'Блистер / флакон: перед',blb:'Блистер / флакон: зад',leaf:'Инструкция',other:'Другое',blur:'Нечётко',dark:'Темно',qty:'Сколько есть (число)',note:'Комментарий',make:'Подготовить для Claude',send:'Отправить Claude',empty:'Сначала сделайте фото',saved:'Всё сохраняется на телефоне сразу',fix:'Углы',rot:'Повернуть',flat:'Выровнять',crop:'Только обрезать',full:'Весь кадр',ok:'Готово',del:'Удалить',wait:'Обрабатываю…',hint:'Перетащите точки на углы. Если фото плохое — удалите и переснимите.',btn:'Съёмка для Claude',sent:'отправлено'},
uz:{title:'Suratga olish',new:'Yangi surat',cont:'Davom etish',cam:'Kamera',gal:'Galereya',front:'Quti: old',back:'Quti: orqa',left:'Chap yon',right:'O‘ng yon',top:'Usti',bottom:'Osti',blf:'Blister / flakon: old',blb:'Blister / flakon: orqa',leaf:'Yo‘riqnoma',other:'Boshqa',blur:'Xira',dark:'Qorong‘i',qty:'Nechta bor (son)',note:'Izoh',make:'Claude uchun tayyorlash',send:'Claude’ga yuborish',empty:'Avval suratga oling',saved:'Hammasi telefonda darhol saqlanadi',fix:'Burchaklar',rot:'Burish',flat:'Tekislash',crop:'Faqat qirqish',full:'Butun kadr',ok:'Tayyor',del:'O‘chirish',wait:'Ishlanmoqda…',hint:'Nuqtalarni burchaklarga suring. Surat yomon bo‘lsa, o‘chirib qayta oling.',btn:'Claude uchun suratga olish',sent:'yuborilgan'}};
const SLOTS=['front','back','left','right','top','bottom','blf','blb','leaf','other'];
const sh_st=k=>(SH_T[lang]||SH_T.ru)[k];
let SH=null,SHZ=null;
const shDlg=()=>$('shoot');
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const loadImg=async src=>{const im=new Image();im.src=src;await im.decode();return im};

/* ---------- image work ---------- */
// Largest blob that differs from the colour of the frame edge; its extreme points are the corners
function findQuad(im){const k=Math.min(1,240/Math.max(im.width,im.height)),w=Math.max(8,Math.round(im.width*k)),h=Math.max(8,Math.round(im.height*k)),c=cv(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data,all=[[0,0],[1,0],[1,1],[0,1]];
 const edge=[[],[],[]];for(let y=0;y<h;y++)for(let X=0;X<w;X++)if(X<4||y<4||X>w-5||y>h-5){const i=(y*w+X)*4;for(let j=0;j<3;j++)edge[j].push(d[i+j])}
 const bgc=edge.map(a=>a.sort((p,q)=>p-q)[a.length>>1]),dist=new Uint16Array(w*h),hist=new Array(766).fill(0);for(let i=0;i<w*h;i++){const v=Math.abs(d[i*4]-bgc[0])+Math.abs(d[i*4+1]-bgc[1])+Math.abs(d[i*4+2]-bgc[2]);dist[i]=v;hist[v]++}
 let sum=0;hist.forEach((n,v)=>sum+=n*v);let wb=0,sb=0,best=0,thr=60;for(let v=0;v<766;v++){wb+=hist[v];if(!wb)continue;const wf=w*h-wb;if(!wf)break;sb+=v*hist[v];const m=sb/wb-(sum-sb)/wf,q=wb*wf*m*m;if(q>best){best=q;thr=v}}
 thr=Math.max(36,thr);const seen=new Uint8Array(w*h);let top=null;for(let s=0;s<w*h;s++){if(seen[s]||dist[s]<=thr)continue;const q=[s];seen[s]=1;for(let n=0;n<q.length;n++){const p=q[n],X=p%w;for(const o of [X?p-1:-1,X<w-1?p+1:-1,p-w,p+w])if(o>=0&&o<w*h&&!seen[o]&&dist[o]>thr){seen[o]=1;q.push(o)}}if(!top||q.length>top.length)top=q}
 if(!top||top.length<w*h*.08)return all;const ext=[1e9,-1e9,-1e9,1e9],pt=[];for(const p of top){const X=p%w,y=p/w|0,a=X+y,b=X-y;if(a<ext[0]){ext[0]=a;pt[0]=[X,y]}if(b>ext[1]){ext[1]=b;pt[1]=[X,y]}if(a>ext[2]){ext[2]=a;pt[2]=[X,y]}if(b<ext[3]){ext[3]=b;pt[3]=[X,y]}}
 const q=pt.map(p=>[p[0]/(w-1),p[1]/(h-1)]);return sh_area(q)<.1?all:q}
const sh_area=q=>Math.abs(q.reduce((s,p,i)=>{const n=q[(i+1)%4];return s+p[0]*n[1]-n[0]*p[1]},0))/2;
// Solves the 8 unknowns of the map: output rectangle -> picture quad
function homography(q,W,H){const to=[[0,0],[W,0],[W,H],[0,H]],m=[];to.forEach(([u,v],i)=>{const [x,y]=q[i];m.push([u,v,1,0,0,0,-u*x,-v*x,x],[0,0,0,u,v,1,-u*y,-v*y,y])});for(let c=0;c<8;c++){let p=c;for(let r=c+1;r<8;r++)if(Math.abs(m[r][c])>Math.abs(m[p][c]))p=r;[m[c],m[p]]=[m[p],m[c]];for(let r=0;r<8;r++)if(r!==c){const f=m[r][c]/m[c][c];for(let j=c;j<9;j++)m[r][j]-=f*m[c][j]}}return m.map((r,i)=>r[8]/r[i])}
function cut(im,it){const W0=im.width,H0=im.height,q=it.q.map(p=>[p[0]*(W0-1),p[1]*(H0-1)]),len=(a,b)=>Math.hypot(q[a][0]-q[b][0],q[a][1]-q[b][1]),max=it.slot==='leaf'?2400:1800;
 if(it.mode==='crop'){const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(20,Math.max(...xs)-x),h=Math.max(20,Math.max(...ys)-y),k=Math.min(1,max/Math.max(w,h)),c=cv(Math.round(w*k),Math.round(h*k));c.getContext('2d').drawImage(im,x,y,w,h,0,0,c.width,c.height);return c}
 let W=Math.max(20,(len(0,1)+len(3,2))/2),H=Math.max(20,(len(0,3)+len(1,2))/2);const k=Math.min(1,max/Math.max(W,H));W=Math.round(W*k);H=Math.round(H*k);
 const s=cv(W0,H0),sx=s.getContext('2d',{willReadFrequently:true});sx.drawImage(im,0,0);const a=sx.getImageData(0,0,W0,H0).data,c=cv(W,H),x=c.getContext('2d'),o=x.createImageData(W,H),b=o.data,[g,h,i,j,l,m,n,p]=homography(q,W,H);
 for(let v=0,t=0;v<H;v++)for(let u=0;u<W;u++,t+=4){const z=n*u+p*v+1,X=Math.min(W0-1.001,Math.max(0,(g*u+h*v+i)/z)),Y=Math.min(H0-1.001,Math.max(0,(j*u+l*v+m)/z)),x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0,r=(y0*W0+x0)*4,d=r+W0*4;for(let e=0;e<3;e++)b[t+e]=(a[r+e]*(1-fx)+a[r+4+e]*fx)*(1-fy)+(a[d+e]*(1-fx)+a[d+4+e]*fx)*fy;b[t+3]=255}
 x.putImageData(o,0,0);return c}
// Shadows are evened on paper only; elsewhere just a gentle lift of levels. Letters are never redrawn.
function enhance(c,paper){const W=c.width,H=c.height,x=c.getContext('2d',{willReadFrequently:true}),o=x.getImageData(0,0,W,H),a=o.data;let gain;
 if(paper){const sw=Math.max(8,W>>4),sh=Math.max(8,H>>4),s=cv(sw,sh),sx=s.getContext('2d',{willReadFrequently:true});sx.drawImage(c,0,0,sw,sh);const d=sx.getImageData(0,0,sw,sh).data,l=new Float32Array(sw*sh);for(let i=0;i<l.length;i++)l[i]=Math.max(d[i*4],d[i*4+1],d[i*4+2]);
  const pass=(src,f)=>{const out=new Float32Array(src.length);for(let y=0;y<sh;y++)for(let X=0;X<sw;X++){const v=[];for(let dy=-2;dy<3;dy++)for(let dx=-2;dx<3;dx++)v.push(src[Math.min(sh-1,Math.max(0,y+dy))*sw+Math.min(sw-1,Math.max(0,X+dx))]);out[y*sw+X]=f(v)}return out},bl=pass(pass(l,v=>Math.max(...v)),v=>v.reduce((p,q)=>p+q)/v.length);
  gain=(u,v)=>{const X=Math.min(sw-1.001,u/W*sw),Y=Math.min(sh-1.001,v/H*sh),x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0,i=y0*sw+x0,b=(bl[i]*(1-fx)+bl[i+1]*fx)*(1-fy)+(bl[i+sw]*(1-fx)+bl[i+sw+1]*fx)*fy;return Math.min(2.4,Math.max(1,238/Math.max(b,60)))}}
 else{const hist=new Array(256).fill(0);for(let i=0;i<a.length;i+=16)hist[Math.max(a[i],a[i+1],a[i+2])]++;let n=0,v=255;const need=a.length/16*.02;while(v>0&&(n+=hist[v])<need)v--;const g=Math.min(1.35,Math.max(1,245/Math.max(v,1)));gain=()=>g}
 const src=new Uint8ClampedArray(a);for(let y=0,i=0;y<H;y++)for(let X=0;X<W;X++,i+=4){const g=gain(X,y),inner=X&&y&&X<W-1&&y<H-1;for(let e=0;e<3;e++){const p=i+e,v=src[p],s=inner?v+.3*(v-(src[p-4]+src[p+4]+src[p-W*4]+src[p+W*4])/4):v;a[p]=s*g}}
 x.putImageData(o,0,0)}
function quality(c){const k=Math.min(1,600/Math.max(c.width,c.height)),w=Math.max(8,Math.round(c.width*k)),h=Math.max(8,Math.round(c.height*k)),s=cv(w,h),x=s.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,w,h);const d=x.getImageData(0,0,w,h).data,g=new Float32Array(w*h);let mean=0;for(let i=0;i<g.length;i++){g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];mean+=g[i]}mean/=g.length;
 let sum=0,sq=0,n=0;for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const i=y*w+X,l=4*g[i]-g[i-1]-g[i+1]-g[i-w]-g[i+w];sum+=l;sq+=l*l;n++}return mean<60?'dark':sq/n-(sum/n)**2<45?'blur':''}
async function process1(it){const im=await loadImg(it.src);let c=cut(im,it);if(it.rot){const s=it.rot%180,r=cv(s?c.height:c.width,s?c.width:c.height),x=r.getContext('2d');x.translate(r.width/2,r.height/2);x.rotate(it.rot*Math.PI/180);x.drawImage(c,-c.width/2,-c.height/2);c=r}
 it.warn=quality(c);enhance(c,it.slot==='leaf');let u=c.toDataURL('image/webp',.86);if(!u.startsWith('data:image/webp'))u=c.toDataURL('image/jpeg',.88);it.out=u}

/* ---------- draft ---------- */
const order=a=>a.sort((p,q)=>SLOTS.indexOf(p.slot)-SLOTS.indexOf(q.slot));
const sh_num=id=>id.split('-').pop();
async function saveDraft(){const s=SH,old=await getFull(s.id),items=order(s.items.filter(x=>x.out));if(!old&&!items.length)return;
 const rec={...(old||{id:s.id,created:Date.now(),name:sh_st('title')+' №'+sh_num(s.id),category:'Dori vositasi',unit:''}),quantity:s.qty===''?null:Number(s.qty.replace(',','.'))||0,notes:s.note,photos:items.map(x=>x.out),shoot:{items,sent:s.sent},updated:Date.now()};
 await guarded(()=>put(rec))}
async function drafts(){const out=[];for(const p of products){if(!p.name?.startsWith(SH_T.ru.title+' №')&&!p.name?.startsWith(SH_T.uz.title+' №'))continue;const f=await getFull(p.id);if(f?.shoot)out.push(f)}return out}

/* ---------- screens ---------- */
async function shootStart(){const e=$('editor');if(e.open){e.close();E=null}SH=null;const list=await drafts();if(!list.length)return shootOpen();const d=shDlg();
 d.innerHTML=head(sh_st('title'))+`<div class="sh-body"><button class="solid sh-wide" type="button" data-act="shnew">${sh_st('new')}</button>${list.map(p=>`<button class="ghost sh-wide" type="button" data-act="shcont" data-id="${esc(p.id)}">${sh_st('cont')} №${esc(sh_num(p.id))} · ${p.shoot.items.length} 📷${p.shoot.sent?' · '+sh_st('sent'):''}</button>`).join('')}</div>`;show(d)}
async function shootOpen(id){const f=id&&await getFull(id);SH={id:id||makeId(),items:f?f.shoot.items:[],qty:f?.quantity==null?'':String(f.quantity),note:f?.notes||'',sent:!!f?.shoot.sent};shootDraw();show(shDlg())}
function shootDraw(){const d=shDlg(),body=d.querySelector('.sh-body'),y=body?.scrollTop||0;SHZ=null;
 d.innerHTML=head(sh_st('title')+' №'+sh_num(SH.id))+`<div class="sh-body"><p class="note">${sh_st('saved')}</p>${SLOTS.map(s=>{const l=SH.items.map((x,i)=>[x,i]).filter(a=>a[0].slot===s);return `<div class="sh-slot"><b>${sh_st(s)}</b><div class="sh-row">${l.map(([x,i])=>`<button type="button" class="sh-ph" data-act="shedit" data-i="${i}"><img src="${x.out}" alt="${sh_st(s)}">${x.warn?`<i>⚠ ${sh_st(x.warn)}</i>`:''}</button>`).join('')}<label class="sh-add">📷<span>${sh_st('cam')}</span><input type="file" accept="image/*" capture="environment" data-slot="${s}"></label><label class="sh-add">🖼<span>${sh_st('gal')}</span><input type="file" accept="image/*" multiple data-slot="${s}"></label></div></div>`}).join('')}
<div class="fl"><label for="sh_qty">${sh_st('qty')}</label><input class="in" id="sh_qty" inputmode="decimal" value="${esc(SH.qty)}"></div><div class="fl"><label for="sh_note">${sh_st('note')}</label><textarea class="in" id="sh_note">${esc(SH.note)}</textarea></div></div><div class="sh-foot"><button class="solid" type="button" data-act="shmake" id="shGo">${sh_st('make')}</button></div>`;
 d.querySelectorAll('input[type=file]').forEach(inp=>inp.onchange=async()=>{const files=[...inp.files],slot=inp.dataset.slot,cur=SH;if(!files.length)return;toast(sh_st('wait'));
  for(const f of files){try{const src=await readPhoto(f),it={slot,src,q:findQuad(await loadImg(src)),mode:['blf','blb','other'].includes(slot)?'crop':'flat',rot:0};await process1(it);cur.items.push(it);cur.sent=false;if(SH===cur){await saveDraft();shootDraw()}}catch{toast(t('badPhoto'))}}});
 $('sh_qty').onchange=e=>{SH.qty=e.target.value.trim();saveDraft()};$('sh_note').onchange=e=>{SH.note=e.target.value.trim();saveDraft()};
 d.querySelector('.sh-body').scrollTop=y}
async function shootEdit(i){const d=shDlg(),it=SH.items[i],y=d.querySelector('.sh-body').scrollTop,im=await loadImg(it.src);
 d.innerHTML=head(sh_st(it.slot))+`<div class="sh-body"><p class="note">${sh_st('hint')}</p><canvas id="shCv" class="sh-cv"></canvas><div class="sh-tools"><button class="ghost" type="button" id="shRot">⟳ ${sh_st('rot')}</button><button class="ghost" type="button" id="shMode"></button><button class="ghost" type="button" id="shFull">${sh_st('full')}</button><button class="ghost" type="button" id="shDel">🗑 ${sh_st('del')}</button></div></div><div class="sh-foot"><button class="solid" type="button" id="shOk">${sh_st('ok')}</button></div>`;
 const c=$('shCv'),k=Math.min(1,900/Math.max(im.width,im.height)),P=34;c.width=Math.round(im.width*k)+P*2;c.height=Math.round(im.height*k)+P*2;const x=c.getContext('2d'),W=c.width-P*2,H=c.height-P*2,ed={...it,q:it.q.map(p=>[...p])};let drag=-1;SHZ=ed;
 const pos=p=>[P+p[0]*W,P+p[1]*H];
 const paint=()=>{x.clearRect(0,0,c.width,c.height);x.drawImage(im,P,P,W,H);x.lineWidth=4;x.strokeStyle='#27e0a6';x.beginPath();ed.q.forEach((p,n)=>x[n?'lineTo':'moveTo'](...pos(p)));x.closePath();x.stroke();ed.q.forEach(p=>{x.beginPath();x.arc(...pos(p),22,0,7);x.fillStyle='#27e0a655';x.fill();x.stroke()});
  if(drag>=0){const p=ed.q[drag],R=c.width*.2,cx=p[0]<.5?c.width-R-8:R+8,cy=R+8;x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();x.fillStyle='#000';x.fillRect(cx-R,cy-R,R*2,R*2);const z=R/(90);x.drawImage(im,p[0]*im.width-90/k/2.5,p[1]*im.height-90/k/2.5,180/k/2.5,180/k/2.5,cx-R,cy-R,R*2,R*2);x.restore();x.beginPath();x.arc(cx,cy,R,0,7);x.moveTo(cx-20,cy);x.lineTo(cx+20,cy);x.moveTo(cx,cy-20);x.lineTo(cx,cy+20);x.stroke()}};
 const at=e=>{const r=c.getBoundingClientRect();return [((e.clientX-r.left)*c.width/r.width-P)/W,((e.clientY-r.top)*c.height/r.height-P)/H]};
 c.onpointerdown=e=>{const p=at(e),ds=ed.q.map(q=>Math.hypot((q[0]-p[0])*W,(q[1]-p[1])*H));drag=ds.indexOf(Math.min(...ds));c.setPointerCapture(e.pointerId);paint()};
 c.onpointermove=e=>{if(drag<0)return;ed.q[drag]=at(e).map(v=>Math.min(1,Math.max(0,v)));paint()};
 c.onpointerup=c.onpointercancel=()=>{drag=-1;paint()};
 const mode=()=>$('shMode').textContent='▣ '+sh_st(ed.mode);mode();paint();
 const back=()=>{shootDraw();d.querySelector('.sh-body').scrollTop=y};
 $('shRot').onclick=()=>{ed.rot=(ed.rot+90)%360;toast(sh_st('rot')+' '+ed.rot+'°')};$('shMode').onclick=()=>{ed.mode=ed.mode==='flat'?'crop':'flat';mode()};$('shFull').onclick=()=>{ed.q=[[0,0],[1,0],[1,1],[0,1]];paint()};
 $('shDel').onclick=async()=>{SH.items.splice(i,1);SH.sent=false;await saveDraft();back()};
 $('shOk').onclick=async()=>{$('shOk').textContent=sh_st('wait');await new Promise(r=>setTimeout(r,30));await process1(ed);SH.items[i]=ed;SH.sent=false;await saveDraft();back()}}

/* ---------- zip for Claude ---------- */
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function zip(files){const parts=[],dir=[];let off=0;const le=(...a)=>{const out=[];for(const [v,n] of a)for(let i=0;i<n;i++)out.push(v>>>8*i&255);return new Uint8Array(out)};
 for(const [name,data] of files){const nm=new TextEncoder().encode(name);let c=-1;for(let i=0;i<data.length;i++)c=CRC[(c^data[i])&255]^(c>>>8);c=(c^-1)>>>0;const common=[[20,2],[0x800,2],[0,2],[0,2],[0x21,2],[c,4],[data.length,4],[data.length,4],[nm.length,2],[0,2]];
  parts.push(le([0x04034b50,4],...common),nm,data);dir.push(le([0x02014b50,4],[20,2],...common,[0,2],[0,2],[0,2],[0,4],[off,4]),nm);off+=30+nm.length+data.length}
 const size=dir.reduce((s,a)=>s+a.length,0);return new Blob([...parts,...dir,le([0x06054b50,4],[0,4],[files.length,2],[files.length,2],[size,4],[off,4],[0,2])],{type:'application/zip'})}
const bytes=u=>Uint8Array.from(atob(u.slice(u.indexOf(',')+1)),c=>c.charCodeAt(0));
const jpg=async(u,c)=>{if(!c){const im=await loadImg(u);c=cv(im.width,im.height);c.getContext('2d').drawImage(im,0,0)}return bytes(c.toDataURL('image/jpeg',.86))};
async function collage(items){const S=800,rows=Math.max(1,Math.ceil(items.length/2)),c=cv(S*2,90+rows*(S+50)),x=c.getContext('2d');x.fillStyle='#8a9a96';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';x.font='bold 52px sans-serif';x.fillText('№'+sh_num(SH.id)+(SH.qty?'  ·  '+SH.qty:''),20,64);
 for(let n=0;n<items.length;n++){const it=items[n],im=await loadImg(it.out),X=n%2*S,Y=90+(n/2|0)*(S+50),k=Math.min((S-16)/im.width,(S-16)/im.height);x.fillStyle='#000';x.font='bold 32px sans-serif';x.fillText((n+1)+'. '+SH_T.ru[it.slot],X+12,Y+36);x.drawImage(im,X+(S-im.width*k)/2,Y+48+(S-16-im.height*k)/2,im.width*k,im.height*k)}return c}
async function shootZip(){const items=order([...SH.items]);const files=[],meta=[];const leaf=items.filter(x=>x.slot==='leaf'),rest=items.filter(x=>x.slot!=='leaf');
 if(rest.length)files.push(['sheet.jpg',await jpg(null,await collage(rest))]);
 for(let n=0;n<leaf.length;n++)files.push([`leaflet-${n+1}.jpg`,await jpg(leaf[n].out)]);
 items.forEach((it,n)=>{const f=`photos/${String(n+1).padStart(2,'0')}-${it.slot}.${it.out.startsWith('data:image/webp')?'webp':'jpg'}`;files.push([f,bytes(it.out)]);meta.push({file:f,slot:it.slot,warn:it.warn||''})});
 files.push(['info.json',new TextEncoder().encode(JSON.stringify({id:SH.id,slots:meta,quantity:SH.qty,comment:SH.note}))]);
 return new File([zip(files)],'semka-'+sh_num(SH.id)+'.zip',{type:'application/zip'})}
// Two taps on purpose: iPhone only shares straight after a tap, and building the file takes time
async function shootMake(){SH.qty=$('sh_qty').value.trim();SH.note=$('sh_note').value.trim();if(!SH.items.length)return toast(sh_st('empty'));await saveDraft();const b=$('shGo');b.textContent=sh_st('wait');b.disabled=true;
 try{const file=await shootZip();b.disabled=false;b.textContent=sh_st('send')+' ('+(file.size/1048576).toFixed(1)+' MB)';delete b.dataset.act;
  b.onclick=async()=>{try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else saveAs(file);SH.sent=true;await saveDraft()}catch(e){if(e?.name!=='AbortError')saveAs(file)}}}catch(e){b.disabled=false;b.textContent=sh_st('make');toast(e.message)}}

Object.assign(A,{shoot:shootStart,shnew:()=>shootOpen(),shcont:b=>shootOpen(b.dataset.id),shedit:b=>shootEdit(+b.dataset.i),shmake:shootMake});
shDlg().addEventListener('close',async()=>{await refresh()});
