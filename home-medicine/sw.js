const PREFIX='home-medicine-',CACHE=PREFIX+'v39';
const FILES=['./','./index.html','./uzi.html','./health.html','./risk.html','./checks.html','./checks.js?v=39','./styles.css?v=39','./icons.js?v=39','./i18n.js?v=39','./guide.js?v=39','./ills.js?v=39','./app.js?v=39','./shoot.js?v=39','./med.webp?v=39','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  // Only this app's caches: other projects share the same tdbuser.github.io origin
  const old=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE);
  await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim();
  // v11 and older served the page from cache first and could not refresh themselves
  if(old.some(k=>Number(k.slice(PREFIX.length+1))<=11))for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{});
})()));
// Network first, cache when offline or slow. IndexedDB data is never touched here.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.url.includes('/feed/'))return;
  e.respondWith((async()=>{const c=await caches.open(CACHE),page=['uzi.html','health.html','risk.html','checks.html'].map(n=>new URL(r.url).pathname.endsWith('/'+n)?'./'+n:'').find(Boolean)||'./index.html',hit=await c.match(r)||(r.mode==='navigate'?await c.match(page):undefined);
    const net=fetch(r.mode==='navigate'?r.url:r,{cache:'no-cache'}).then(x=>{if(x.ok)e.waitUntil(c.put(r.mode==='navigate'?page:r,x.clone()));return x});
    if(!hit)return net;net.catch(()=>{});
    return Promise.race([net.then(x=>x.ok?x:hit).catch(()=>hit),new Promise(ok=>setTimeout(()=>ok(hit),3500))]);
  })());});
