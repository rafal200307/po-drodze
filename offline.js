// Aplikacja otwiera się z pamięci telefonu. Ten plik niczego nie pobiera w tle.
// Nową wersję pobiera sama aplikacja, dopiero po dotknięciu „Sprawdź nową wersję” w Ustawieniach.
const POD=registration.scope.includes('podglad'),C=(POD?'podglad-':'po-drodze-')+'apka',F=['index.html','manifest.json','ikona.png'];
const wez=c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})));
addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{if(!await c.match('index.html'))await wez(c);await skipWaiting()})));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(POD?'podglad-':'po-drodze-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.searchParams.has('swieze'))return; // pobieranie na dotknięcie omija pamięć
 const nav=e.request.mode==='navigate';
 e.respondWith(caches.open(C).then(async c=>{const m=await c.match(nav?'index.html':e.request,{ignoreSearch:true});if(m)return m;
  if(nav)e.waitUntil(wez(c).catch(()=>{})); // stara aplikacja z tego adresu mogła wyczyścić pliki
  return fetch(e.request)}))});
