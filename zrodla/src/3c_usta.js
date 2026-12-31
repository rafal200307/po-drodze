/* ===== Usta Zosi: prawdziwe czasy głosek z syntezatora Gosia =====
   Model oddaje za dźwiękiem: 77,-77,77, liczba, numery głosek, długości w ramkach po 256 próbek. */
const uRozbij=(x,hz)=>{const D=[],G=[];let n=0,od=0;
 for(let i=0;i<x.length-4;i++)if(x[i]===77&&x[i+1]===-77&&x[i+2]===77){const T=x[i+3]|0,k=i+4;let t=n/hz;D.push(x.subarray(od,i));n+=i-od;
  for(let j=0;j<T;j++){const d=x[k+T+j]*256/hz;G.push([x[k+j]|0,t,t+d]);t+=d}od=k+2*T;i=od-1}
 if(od<x.length)D.push(x.subarray(od));const s=new Float32Array(D.reduce((a,b)=>a+b.length,0));let p=0;for(const d of D){s.set(d,p);p+=d.length}return{s,g:G}};
const US="_|^|$| |!|'|(|)|,|-|.|:|;|?|a|b|c|d|e|f|h|i|j|k|l|m|n|o|p|q|r|s|t|u|v|w|x|y|z|æ|ç|ð|ø|ħ|ŋ|œ|ǀ|ǁ|ǂ|ǃ|ɐ|ɑ|ɒ|ɓ|ɔ|ɕ|ɖ|ɗ|ɘ|ə|ɚ|ɛ|ɜ|ɞ|ɟ|ɠ|ɡ|ɢ|ɣ|ɤ|ɥ|ɦ|ɧ|ɨ|ɪ|ɫ|ɬ|ɭ|ɮ|ɯ|ɰ|ɱ|ɲ|ɳ|ɴ|ɵ|ɶ|ɸ|ɹ|ɺ|ɻ|ɽ|ɾ|ʀ|ʁ|ʂ|ʃ|ʄ|ʈ|ʉ|ʊ|ʋ|ʌ|ʍ|ʎ|ʏ|ʐ|ʑ|ʒ|ʔ|ʕ|ʘ|ʙ|ʛ|ʜ|ʝ|ʟ|ʡ|ʢ|ʲ|ˈ|ˌ|ː|ˑ|˞|β|θ|χ|ᵻ|ⱱ|0|1|2|3|4|5|6|7|8|9|̧|̃|̪|̯|̩|ʰ|ˤ|ε|↓|#|\"|↑".split('|'),
 UK={};for(const[k,z]of Object.entries({Z:'mbpɓ',A:'aɐɑæʌ',E:'eɛiɪɨyjəɘɜᵻ',O:'oɔœɒ',U:'uwʊʉɯ',V:'fv',S:'ʃʒʂʐ',K:'tdnszɕʑcxkgɡrlɲŋhçɟɾʁʔθðʎɫqʝ',' ':' .,:;!?()"-$^'}))for(const c of z)UK[c]=k;
/* Zamienia głoski na kształty ust: [początek, koniec, kształt, siła]. Z = domknięte, '' = spoczynek. */
const uPlan=G=>{const L=[];let cz=null;
 for(const[id,a,b]of G){const c=typeof id==='string'?id:US[id]??'',k=UK[c];if(c==='_'||!k){/* przerwa techniczna, akcent, zmiękczenie: czas dzielę między sąsiadów */if(L.length&&c!=='ˈ'&&c!=='ˌ'&&!cz){L.at(-1).b+=(b-a)/2;cz=a+(b-a)/2}else if(cz===null)cz=a;continue}
  L.push({c,k,a:cz??a,b});cz=null}
 const P=[],sam=(i,d)=>{for(let j=i+d;L[j]&&L[j].k!==' ';j+=d)if('AEOU'.includes(L[j].k))return L[j].k;return'E'};
 L.forEach((g,i)=>{let{a,b,k}=g,s='',w=0;const d=b-a;
  if(k===' '){if(d<.11&&/ /.test(g.c)&&P.length){P.at(-1)[1]=b;return}}
  else if(k==='Z'){s='Z';w=1}else if(k==='V'){s='E';w=.22}else if(k==='S'){s='U';w=.6}
  else if(k==='K'){const n=sam(i,1);s=n==='O'||n==='U'?n:'E';w=/[kgɡxh]/.test(g.c)?.55:.42}
  else{s=k;w=d<.055?.85:1}
  P.push([a,b,s,w])});
 /* Domknięcie musi być widoczne: co najmniej 75 ms, zaczyna się odrobinę przed głoską. */
 for(const p of P)if(p[2]==='Z'){const br=.075-(p[1]-p[0]);p[0]-=Math.max(.012,br*.65);p[1]+=Math.max(0,br*.35)}
 return P};
const UW=['A','E','O','U'];
/* Udział kształtów w chwili t. Średnia z krótkiego okna daje płynne przejścia, domknięcie ma pierwszeństwo. */
const uStan=(P,t)=>{const r={A:0,E:0,O:0,U:0},R=.034,Q=.016;let z=0;for(const[a,b,s,w]of P){if(b<t-R)continue;if(a>t+R&&s!=='Z')continue;
  if(s==='Z'){const u=Math.min(b,t+Q)-Math.max(a,t-Q);if(u>0)z=Math.max(z,u/(2*Q))}else if(s){const u=Math.min(b,t+R)-Math.max(a,t-R);if(u>0)r[s]+=w*u/(2*R)}}
 z=Math.min(1,z*1.15);for(const k of UW)r[k]=Math.min(1,r[k]*(1-z));return r};
/* Bez czasów głosek (głos iPhone'a albo stary plik Gosi): animacja PRZYBLIŻONA, głoski z liter, rozłożone równo w czasie. */
const uLitery=(t,dl)=>{const Z=naGlos(t).toLowerCase(),L=[];for(let i=0;i<Z.length;i++){const d=Z.slice(i,i+2),w=/^(sz|cz|rz|dż)$/.test(d)?'ʃ':d==='ch'?'x':'',c=w||({ż:'ʃ',w:'v',ł:'w',ą:'ɔ',ę:'ɛ',ó:'u',y:'ɨ',ś:'ɕ',ć:'ɕ',ź:'ɕ',ń:'n'})[Z[i]]||(/[\d]/.test(Z[i])?'e':Z[i]);L.push([/[.!?:;,]/.test(c)?' ':c,i,/[.!?]/.test(c)?4:/[,:;]/.test(c)?2.4:/ /.test(c)?.5:w?1.3:1]);if(w)i++}
 const s=L.reduce((a,x)=>a+x[2],0)||1,k=dl?dl/s:.074/(S.rate||1);let q=0;return L.map(([c,i,w])=>{const a=q;q+=w*k;return[c,a,q,i]})};
/* Zegar dla głosu iPhone'a: Safari nie podaje pozycji, a sygnały słów, jeśli są, tylko go poprawiają. */
const uZegar=()=>{let t0=performance.now(),p=0;return{paused:false,ended:false,playbackRate:1,duration:1e9,get currentTime(){return p+(performance.now()-t0)/1000},ustaw(t){p=t;t0=performance.now()}}};
let zF=null;const uObraz=()=>{const e=$('#vfig');if(!e)return;if(!e.firstChild){zF?.koniec();zF=uZrob(e,ZI)}zF.stan({listen:'slucha',speak:'mowi',think:'mysli'}[V.st]||'mysli')},uCisza=()=>zF?.cisza();
const uTeraz=(G,t)=>{let c='';for(const[id,a,b]of G){if(a>t)break;const s=US[id];if(UK[s]&&b>t-.05)c=s}return c};
/* Rysowanie: nieruchomy portret, na nim warstwy ust i powiek, a na wierzchu animacja słuchania. */
const uZrob=(el,I)=>{el.innerHTML=`<img class="up" alt="" src="${I.portret}">${UW.map(k=>`<img class="uu" data-u="${k}" alt="" src="${I[k]}">`).join('')}<img class="uo" alt="" src="${I.oczy}"><img class="ug" alt="" src="${I.gif}">`;
 const W=UW.map(k=>el.querySelector(`[data-u="${k}"]`)),oc=el.querySelector('.uo'),M={A:0,E:0,O:0,U:0};let P=null,G=null,A=null,prz=.04,ost=0,ct=-1,pt=0,mr=0,nm=performance.now()+2500,zyje=true,mowi=false;
 const kr=t=>{if(!zyje||!el.isConnected){zyje=false;return}const dt=Math.min(.05,(t-ost)/1000);ost=t;let c={A:0,E:0,O:0,U:0};
  if(P&&A&&!A.paused&&!A.ended){if(A.currentTime!==ct){ct=A.currentTime;pt=t}c=uStan(P,Math.min(ct+Math.min(.25,(t-pt)/1000)*(A.playbackRate||1),A.duration||1e9)+prz);for(const k of UW)M[k]=c[k]}
  else for(const k of UW)M[k]=Math.max(0,M[k]-dt*9);
  /* nakładanie warstw jedna na drugiej z zachowaniem udziałów */
  let nad=0;const sum=UW.reduce((s,k)=>s+M[k],0),f=sum>1?1/sum:1;for(let i=3;i>=0;i--){const w=M[UW[i]]*f;W[i].style.opacity=nad<.999?(w/(1-nad)).toFixed(3):0;nad+=w}
  if(mowi&&t>nm){mr=t;nm=t+2600+Math.random()*3600}const m=mr?(t-mr)/170:9;oc.style.opacity=m<1?Math.min(1,2.6*Math.min(m,1-m)).toFixed(2):0;requestAnimationFrame(kr)};
 requestAnimationFrame(kr);
 return{M,stan(s){mowi=s==='mowi'||s==='mysli';el.classList.toggle('slucha',s==='slucha')},graj(a,g){A=a;G=g;P=g?.length?uPlan(g):null;ct=-1},cisza(){P=G=null},przesun(v){prz=v},teraz:()=>G&&A&&!A.paused?uTeraz(G,A.currentTime):'',plan:()=>P,koniec(){zyje=false}}};
