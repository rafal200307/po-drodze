/* Głos Gosia (Piper) liczony w telefonie. Pobiera się tylko na dotknięcie, potem działa bez sieci.
   Pliki leżą w osobnej pamięci, bo pamięć „po-drodze-…” czyści się przy aktualizacji aplikacji. */
const GP=@@GLOS@@,GMB=Math.round(GP.reduce((s,f)=>s+f[1],0)/1e6),GKL='zosia-glos',GKW='zosia-glos-w';
/* Wydanie 2 głosu podaje czas każdej głoski. Kto ma wydanie 1, dalej z niego korzysta, tylko z przybliżonym ruchem ust. */
let GC='zosia-glos-1';try{if(localStorage.getItem(GKW)==='2'||!localStorage.getItem(GKL))GC='zosia-glos-2'}catch{}
const gStary=()=>gJest()&&GC==='zosia-glos-1';
let gW=null,gStan='brak',gProc=0,gNr=0,gCz=new Map(),gZad=0,gGotowe=null;try{gStan=localStorage.getItem(GKL)?'jest':'brak'}catch{}
const gJest=()=>gStan==='jest',gUzyj=()=>{try{return gJest()&&localStorage.getItem(GKL)==='tak'}catch{return false}},gMoze=()=>/^https?:/.test(location.protocol)&&self===self.top&&'caches'in self&&!!self.crypto?.subtle&&!!self.Worker&&!!self.WebAssembly;
/* Gosia gra przez Web Audio, nie przez <audio>. Po <audio> Safari w iOS 27 włącza głuchy nasłuch (WebKit 321436). */
let gK=null,gSrc=null;const gKon=()=>gK||=(C=>C?new C():null)(window.AudioContext||window.webkitAudioContext);
const gBudz=async()=>{const k=gKon();if(!k)throw Error('brak Web Audio');if(k.state!=='running')await Promise.race([k.resume().catch(()=>{}),new Promise(f=>setTimeout(f,900))]);return k.state==='running'};
const gSpij=()=>{if(gK?.state==='running')gK.suspend().catch(()=>{})};
const gWav=(s,hz)=>{const b=new ArrayBuffer(44+s.length*2),v=new DataView(b),z=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));z(0,'RIFF');v.setUint32(4,36+s.length*2,true);z(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,hz,true);v.setUint32(28,hz*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);z(36,'data');v.setUint32(40,s.length*2,true);for(let i=0;i<s.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,s[i]))*32767,true);return new Blob([b],{type:'audio/wav'})};
/* iPhone pozwala grać dopiero po dotknięciu. Cisza odtworzona w chwili dotknięcia odblokowuje ten sam odtwarzacz na później. */
const gOdblokuj=()=>{if(!gUzyj())return;const k=gKon();if(!k||k.state==='running')return;k.resume().catch(()=>{});try{const z=k.createBufferSource();z.buffer=k.createBuffer(1,64,22050);z.connect(k.destination);z.start()}catch{}};
const gStop=()=>{gZad++;uCisza();const z=gSrc;gSrc=null;if(z){z.onended=null;try{z.stop();z.disconnect()}catch{}}};
/* ---- Pobranie i usunięcie ---- */
const gPobierz=async()=>{if(gStan==='pobiera')return;if(isOff())return toast('Do pobrania głosu potrzebna jest sieć');const mial=gJest();gStan='pobiera';gProc=0;if(r==='set')draw();
 const all=GP.reduce((s,f)=>s+f[1],0);let got=0;
 try{const c=await caches.open('zosia-glos-2');
  for(const[n,len,sha]of GP){const o=await fetch('glos/'+n+'?swieze='+sha.slice(0,12),{cache:'no-store'});if(!o.ok)throw Error('plik '+n+': '+o.status);
   const R=o.body.getReader(),K=[];for(;;){const{done,value}=await R.read();if(done)break;K.push(value);got+=value.length;const p=Math.min(99,Math.floor(got/all*100));if(p!==gProc){gProc=p;const e=$('#gproc');if(e)e.textContent=`Pobieram głos: ${p}%`}}
   const B=new Blob(K),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await B.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
   if(h!==sha)throw Error('plik '+n+' jest uszkodzony');await c.put(n,new Response(B))}
  localStorage.setItem(GKL,'tak');localStorage.setItem(GKW,'2');gStop();gZamknij();GC='zosia-glos-2';caches.delete('zosia-glos-1').catch(()=>{});gStan='jest';tr('Głos Gosia pobrany');toast('Głos Gosi jest w telefonie')}
 catch(e){gStan=mial?'jest':'brak';if(!mial||GC==='zosia-glos-1')try{await caches.delete('zosia-glos-2')}catch{}tr('Głos Gosia: '+(e.message||e));toast('Nie udało się pobrać głosu. Nic się nie zmieniło, spróbuj ponownie.')}
 if(r==='set')draw()};
const gZamknij=()=>{gW?.terminate();gW=null;gGotowe=null;gCz.clear()};
const gUsun=async()=>{gStop();gZamknij();gStan='brak';try{localStorage.removeItem(GKL);localStorage.removeItem(GKW);await caches.delete('zosia-glos-1');await caches.delete('zosia-glos-2')}catch{}GC='zosia-glos-2';if(r==='set')draw();toast('Głos Gosi usunięty z telefonu')};
/* ---- Silnik w osobnym wątku ---- */
const GWK=`let tts=null;const zle=e=>postMessage({t:'blad',m:String(e&&e.message||e)});
onmessage=e=>{const d=e.data;if(d.wasm){self.Module={wasmBinary:d.wasm,getPreloadedPackage:()=>d.dane,locateFile:p=>p,print(){},printErr(){},setStatus(){},onAbort:zle,onRuntimeInitialized(){try{
tts=createOfflineTts(self.Module,{offlineTtsModelConfig:{offlineTtsVitsModelConfig:{model:'/gosia.onnx',lexicon:'',tokens:'/tokens.txt',dataDir:'/espeak-ng-data',noiseScale:.667,noiseScaleW:.8,lengthScale:1.05},numThreads:1,debug:0,provider:'cpu'},ruleFsts:'',ruleFars:'',maxNumSentences:1,silenceScale:1});d.dane=null;postMessage({t:'gotowe'})}catch(x){zle(x)}}};try{importScripts(d.kod)}catch(x){zle(x)}return}
try{const a=tts.generate({text:d.tekst,sid:0,speed:d.tempo});postMessage({t:'mowa',id:d.id,s:a.samples,hz:a.sampleRate||tts.sampleRate},[a.samples.buffer])}catch(x){zle(x)}}`;
const gStart=()=>gGotowe||=(async()=>{const t0=Date.now(),c=await caches.open(GC),[kod,wasm,dane]=await Promise.all(GP.map(async f=>{const o=await c.match(f[0]);if(!o)throw Error('brak pliku '+f[0]);return f[0]==='kod.js'?new Blob([await o.text()],{type:'text/javascript'}):o.arrayBuffer()}));
 const uk=URL.createObjectURL(kod),uw=URL.createObjectURL(new Blob([GWK],{type:'text/javascript'})),W=gW=new Worker(uw);
 W.cze=new Map();W.padl=e=>{for(const[,p]of W.cze)p[1](e);W.cze.clear();if(gW===W)gZamknij()};
 await new Promise((ok,no)=>{const lim=setTimeout(()=>no(Error('silnik nie wstał w 30 s')),30000);W.onerror=e=>{no(Error(e.message||'błąd wątku'));W.padl(Error(e.message||'błąd wątku'))};
  W.onmessage=({data:d})=>{if(d.t==='gotowe'){clearTimeout(lim);ok()}else if(d.t==='blad'){no(Error(d.m));W.padl(Error(d.m))}else if(d.t==='mowa'){const p=W.cze.get(d.id);W.cze.delete(d.id);p?.[0](d)}};W.postMessage({kod:uk,wasm,dane},[wasm,dane])});
 URL.revokeObjectURL(uk);URL.revokeObjectURL(uw);tr('Głos Gosia gotowy po '+((Date.now()-t0)/1000).toFixed(1)+' s')})().catch(e=>{gZamknij();if(/brak pliku/.test(e.message)){gStan='brak';try{localStorage.removeItem(GKL)}catch{}}throw e});
const gDaj=async t=>{const tempo=S.rate||1,k=tempo+'|'+t;if(gCz.has(k))return gCz.get(k);await gStart();const id=++gNr,W=gW,t0=Date.now();
 const d=await new Promise((ok,no)=>{const lim=setTimeout(()=>{W.cze.delete(id);no(Error('głos nie powstał w 25 s'));if(gW===W)gZamknij()},25000);W.cze.set(id,[x=>{clearTimeout(lim);ok(x)},x=>{clearTimeout(lim);no(x)}]);W.postMessage({id,tekst:t,tempo})});
 const u=uRozbij(d.s,d.hz),x={p:u.s,hz:d.hz,s:u.s.length/d.hz,ms:Date.now()-t0};x.g=u.g.length?u.g:uLitery(t,x.s);if(t.length<45){gCz.set(k,x);if(gCz.size>24)gCz.delete(gCz.keys().next().value)}return x};
/* ---- Tekst na mowę: godziny, daty i skróty słowami ---- */
const GH=['zerowa','pierwsza','druga','trzecia','czwarta','piąta','szósta','siódma','ósma','dziewiąta','dziesiąta','jedenasta','dwunasta','trzynasta','czternasta','piętnasta','szesnasta','siedemnasta','osiemnasta','dziewiętnasta','dwudziesta','dwudziesta pierwsza','dwudziesta druga','dwudziesta trzecia'],
 GD=['','pierwszego','drugiego','trzeciego','czwartego','piątego','szóstego','siódmego','ósmego','dziewiątego','dziesiątego','jedenastego','dwunastego','trzynastego','czternastego','piętnastego','szesnastego','siedemnastego','osiemnastego','dziewiętnastego','dwudziestego'],
 gDz=n=>n<21?GD[n]:n<30?'dwudziestego '+GD[n-20]:n===30?'trzydziestego':'trzydziestego pierwszego',GM='stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia';
const naGlos=t=>t.replace(/\s+/g,' ').replace(/(^|[^\p{L}\d:])(?:(o|od|do|po|około|na|przed)( godzin\S+)? )?([01]?\d|2[0-3]):([0-5]\d)(?!\d|:\d)/giu,(_,a,p,g,h,m,i,c)=>{const f=/^(na|przed)$/i.test(p||'')?x=>x.replace(/a$/,'ą'):p?x=>x.replace(/a$/,x.endsWith('ga')?'iej':'ej'):x=>x;return a+(p?p+(g||'')+' ':'')+GH[+h].split(' ').map(f).join(' ')+(+m?' '+(+m<10?'zero ':'')+ +m:'')+(/^ \p{Lu}/u.test(c.slice(i+_.length))?',':'')})
 .replace(new RegExp('(^|[^\\d.,:])(\\d{1,2}) (?=(?:'+GM+')(?!\\p{L}))','giu'),(x,a,n)=>+n&&+n<32?a+gDz(+n)+' ':x)
 .replace(/(\d) ?°C?/g,'$1 stopni').replace(/(\d) ?(?:kr|NOK)(?!\p{L})/gu,'$1 koron').replace(/(\d) ?zł(?!\p{L})/gu,'$1 złotych').replace(/(\d) ?%/g,'$1 procent').replace(/ ?[–—] ?/g,', ').replace(/[„”"*_#()\[\]]/g,' ').replace(/\p{Extended_Pictographic}/gu,'').replace(/\s+([,.!?:])/g,'$1').replace(/\s+/g,' ').trim();
/* Krótkie kawałki: pierwszy brzmi od razu, następny powstaje w trakcie. */
const gTnij=t=>naGlos(t).replace(/([.!?])\s+/g,'$1\n').split('\n').flatMap(z=>{const L=[];while(z.length>120){let i=Math.max(z.lastIndexOf(', ',120),z.lastIndexOf(': ',120));if(i<30)i=z.indexOf(' ',100);if(i<0)break;L.push(z.slice(0,i+1).trim());z=z.slice(i+1).trim()}L.push(z);return L}).flatMap((z,n)=>{if(n||z.length<75)return[z];const m=z.indexOf(', ',20);return m<0||m>100?[z]:[z.slice(0,m+1),z.slice(m+2)]}).filter(x=>/[\p{L}\d]/u.test(x));
/* Zwraca 'koniec', 'przerwane' albo 'zakaz' (iPhone chce dotknięcia). Błąd silnika rzuca wyjątek, wtedy mówi głos telefonu. */
const gMow=async(t,zacz)=>{gStop();const my=gZad,P=gTnij(t);if(!P.length)return'koniec';let nast=gDaj(P[0]);
 for(let i=0;i<P.length;i++){const x=await nast;if(my!==gZad)return'przerwane';nast=i+1<P.length?gDaj(P[i+1]):null;nast?.catch(()=>{});
  if(!i){tr(`Gosia: pierwsze ${x.s.toFixed(1)} s gotowe w ${(x.ms/1000).toFixed(1)} s, usta: ${typeof x.g[0]?.[0]==='number'?'dokładne':'przybliżone'}`)}
  if(!await gBudz())return my===gZad?'zakaz':'przerwane';if(my!==gZad)return'przerwane';
  const w=await new Promise(ok=>{let kon=0;const k=v=>{if(kon)return;kon=1;clearTimeout(lim);clearInterval(pilnuj);ok(v)},lim=setTimeout(()=>k('dalej'),x.s*1000+4000),pilnuj=setInterval(()=>{if(my!==gZad)k('przerwane')},120);
   const B=gK.createBuffer(1,x.p.length,x.hz);B.getChannelData(0).set(x.p);const z=gSrc=gK.createBufferSource();z.buffer=B;z.connect(gK.destination);const t0=gK.currentTime+.02,op=gK.outputLatency||0;z.onended=()=>k('dalej');zF?.graj({get paused(){return gSrc!==z},get currentTime(){return gK.currentTime-t0-op}},x.g);z.start(t0);if(!i)zacz?.()});
  if(my!==gZad||w==='przerwane')return'przerwane';if(w==='zakaz')return w}
 uCisza();return'koniec'};
const gUst=()=>!gMoze()?'':`<h2>Ruch ust Zosi</h2>${seg('ust',[['spokojnie','Spokojnie'],['naturalnie','Naturalnie'],['wyraznie','Wyraźnie']],S.ust||'naturalnie')}<h2>Głos Zosi</h2>${gStan==='pobiera'?`<p class="sim" id="gproc" role="status">Pobieram głos: ${gProc}%</p><p class="soft">Zostań na tym ekranie, aż skończę.</p>`:gJest()?seg('gloswyb',[['tak','Gosia'],['nie','Głos iPhone’a']],gUzyj()?'tak':'nie')+`<button class="alt" data-a="glosprob">Posłuchaj</button><p class="soft">Gosia jest zapisana w telefonie i mówi bez internetu. Jeśli jej nie słyszysz, wyłącz tryb cichy iPhone’a. ${gStary()?'Ruch ust jest na razie przybliżony.':'Usta Zosi idą dokładnie za jej głoskami.'} Z głosem iPhone’a ruch ust jest przybliżony.</p>${gStary()?`<button class="go" data-a="glospob">Pobierz dokładny ruch ust (${GMB} MB)</button>`:''}<button class="alt" data-a="glosusun">Usuń głos Gosi (${GMB} MB)</button>`:`<p class="soft">Gosia to polski głos, który po jednym pobraniu działa bez internetu. Najlepiej pobierz przez Wi-Fi.</p><button class="go" data-a="glospob">Pobierz głos Gosi (${GMB} MB)</button>`}`;
