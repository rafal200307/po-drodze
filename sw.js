// Strona otwiera się z pamięci telefonu, a w tle pobiera nowszą wersję na następne otwarcie.
const C='po-drodze-1a1a281bbb',F=['./','index.html','manifest.json','ikona.png'];
const wez=c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})));
addEventListener('install',e=>e.waitUntil(caches.open(C).then(wez).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('po-drodze-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('siec.txt'))return; // sprawdzanie sieci nigdy z pamięci
 const nav=e.request.mode==='navigate',key=nav?'index.html':e.request;
 e.respondWith(caches.open(C).then(async c=>{const m=await c.match(key,{ignoreSearch:true}),n=fetch(e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r});
  if(m){e.waitUntil(n.catch(()=>{}));return m}
  if(nav)e.waitUntil(wez(c).catch(()=>{})); // druga strona z tego adresu mogła wyczyścić pliki
  return n}))});
