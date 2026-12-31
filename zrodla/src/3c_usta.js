/* ===== Usta Zosi: prawdziwe czasy głosek z syntezatora Gosia =====
   Model oddaje za dźwiękiem: 77,-77,77, liczba, numery głosek, długości w ramkach po 256 próbek. */
const uRozbij=(x,hz)=>{const D=[],G=[];let n=0,od=0;
 for(let i=0;i<x.length-4;i++)if(x[i]===77&&x[i+1]===-77&&x[i+2]===77){const T=x[i+3]|0,k=i+4;let t=n/hz;D.push(x.subarray(od,i));n+=i-od;
  for(let j=0;j<T;j++){const d=x[k+T+j]*256/hz;G.push([x[k+j]|0,t,t+d]);t+=d}od=k+2*T;i=od-1}
 if(od<x.length)D.push(x.subarray(od));const s=new Float32Array(D.reduce((a,b)=>a+b.length,0));let p=0;for(const d of D){s.set(d,p);p+=d.length}return{s,g:G}};
const US="_|^|$| |!|'|(|)|,|-|.|:|;|?|a|b|c|d|e|f|h|i|j|k|l|m|n|o|p|q|r|s|t|u|v|w|x|y|z|æ|ç|ð|ø|ħ|ŋ|œ|ǀ|ǁ|ǂ|ǃ|ɐ|ɑ|ɒ|ɓ|ɔ|ɕ|ɖ|ɗ|ɘ|ə|ɚ|ɛ|ɜ|ɞ|ɟ|ɠ|ɡ|ɢ|ɣ|ɤ|ɥ|ɦ|ɧ|ɨ|ɪ|ɫ|ɬ|ɭ|ɮ|ɯ|ɰ|ɱ|ɲ|ɳ|ɴ|ɵ|ɶ|ɸ|ɹ|ɺ|ɻ|ɽ|ɾ|ʀ|ʁ|ʂ|ʃ|ʄ|ʈ|ʉ|ʊ|ʋ|ʌ|ʍ|ʎ|ʏ|ʐ|ʑ|ʒ|ʔ|ʕ|ʘ|ʙ|ʛ|ʜ|ʝ|ʟ|ʡ|ʢ|ʲ|ˈ|ˌ|ː|ˑ|˞|β|θ|χ|ᵻ|ⱱ|0|1|2|3|4|5|6|7|8|9|̧|̃|̪|̯|̩|ʰ|ˤ|ε|↓|#|\"|↑".split('|'),
 UK={};for(const[k,z]of Object.entries({Z:'mbpɓ',A:'aɐɑæʌ',E:'eɛiɪɨyjəɘɜᵻ',O:'oɔœɒ',U:'uwʊʉɯ',V:'fv',S:'ʃʒʂʐ',K:'tdnszɕʑcxkgɡrlɲŋhçɟɾʁʔθðʎɫqʝ',' ':' .,:;!?()"-$^'}))for(const c of z)UK[c]=k;
/* Ruch ust jako płynna krzywa. Każda głoska ma cel (otwarcie, zaokrąglenie) i wpływ, który zachodzi na sąsiednie głoski,
   dlatego spółgłoski nie robią osobnych ruchów. Tylko m, b i p naprawdę domykają wargi, ale łagodnie. */
const UM={spokojnie:{sila:.72,sz:1.3,dom:.09},naturalnie:{sila:1,sz:1,dom:.075},wyraznie:{sila:1.3,sz:.78,dom:.06}};let uMod=UM.naturalnie;
const UC={a:[.58,0,1],e:[.36,0,.9],i:[.2,0,.75],o:[.44,.75,1],u:[.3,1,1],w:[.2,.85,.7],S:[.16,.4,.45],V:[.07,0,.8],K:[.2,0,.16],T:[.15,0,.3],Z:[.02,0,1.1],' ':[.03,0,.8]},
 UG=c=>/[aɐɑæʌ]/.test(c)?'a':/[eɛəɘɜ]/.test(c)?'e':/[iɪɨyjᵻ]/.test(c)?'i':/[oɔœɒ]/.test(c)?'o':/[uʊʉɯ]/.test(c)?'u':c==='w'?'w':/[kgɡxhŋrɾ]/.test(c)?'K':UK[c]==='K'?'T':UK[c];
const uPlan=G=>{const L=[];let cz=null,ak=false;
 for(const[id,a,b]of G){const c=typeof id==='string'?id:US[id]??'',k=UK[c];if(c==='_'||!k){if(c==='ˈ')ak=true;if(L.length&&c!=='ˈ'&&c!=='ˌ'&&!cz){L.at(-1).b+=(b-a)/2;cz=a+(b-a)/2}else if(cz===null)cz=a;continue}
  L.push({c,k:UG(c),a:cz??a,b,ak});cz=null;if('AEOU'.includes(k))ak=false}
 const dl=L.length?L.at(-1).b:0,N=Math.ceil((dl+.3)/.01)+1,o=new Float32Array(N),q=new Float32Array(N),W=new Float32Array(N).fill(.05),D=[],m=uMod;let zi=1;
 for(const g of L){let[c,z,w]=UC[g.k]||UC.T;const d=g.b-g.a;if(g.k===' '&&d<.13)continue;const sam='aeiou'.includes(g.k);zi=.6*zi+.4*(.88+Math.random()*.24);
  if(sam)c*=(g.ak?1.12:.84)*Math.min(1.08,.7+d*3.6)*zi;c*=m.sila;const s=(sam?.052:.042)*m.sz+d*.22,x=(g.a+g.b)/2;
  for(let i=Math.max(0,Math.floor((x-3*s-d/2)*100)),e=Math.min(N-1,Math.ceil((x+3*s+d/2)*100));i<=e;i++){const t=Math.max(0,Math.abs(i/100-x)-d*.3)/s,v=w*Math.exp(-t*t/2);o[i]+=v*c;q[i]+=v*z;W[i]+=v}
  if(g.k==='Z')D.push([g.a,g.b])}
 for(let i=0;i<N;i++){o[i]/=W[i];q[i]/=W[i]}
 const G2=(A,s)=>{const r=Math.ceil(s*3),K=[];let S=0;for(let i=-r;i<=r;i++)S+=K[i+r]=Math.exp(-i*i/2/s/s);return A.map((_,i)=>{let v=0;for(let j=-r;j<=r;j++)v+=K[j+r]*(A[Math.min(N-1,Math.max(0,i+j))]);return v/S})};
 const O=G2(o,2.2*m.sz),Q=G2(q,3.2*m.sz);
 for(let i=0;i<N;i++){const t=i/100;let z=0;for(const[a,b]of D){const x=(a+b)/2,h=Math.max(.012,(b-a)*.22),u=Math.max(0,Math.abs(t-x)-h)/m.dom;if(u<1)z=Math.max(z,.5+.5*Math.cos(Math.PI*u))}O[i]*=1-.97*z;if(t>dl)O[i]*=Math.max(0,1-(t-dl)/.12)}
 return{o:O,q:Q,dl}};
const UF=['a1','a2','a3','a4','a5','u1','u2','u3'],UA=[0,.14,.28,.42,.58,.78],UU=[0,.16,.3,.5];
/* Udziały gotowych klatek dla otwarcia o i zaokrąglenia q. Obok siebie są zawsze klatki prawie takie same, więc nie widać przenikania. */
const uKlatki=(o,q)=>{const r=new Float32Array(8),daj=(S,od,w)=>{let i=1;while(i<S.length-1&&o>S[i])i++;const f=Math.min(1,Math.max(0,(o-S[i-1])/(S[i]-S[i-1])));if(i>1)r[od+i-2]+=w*(1-f);r[od+i-1]+=w*f};const k=Math.min(1,Math.max(0,q*1.15));daj(UA,0,1-k);daj(UU,5,k);return r};
const uStan=(P,t)=>{const x=t*100,i=Math.floor(x),f=x-i,n=P.o.length;if(i<0||i+1>=n)return[0,0];return[P.o[i]+(P.o[i+1]-P.o[i])*f,P.q[i]+(P.q[i+1]-P.q[i])*f]};
/* Bez czasów głosek (głos iPhone'a albo stary plik Gosi): animacja PRZYBLIŻONA, głoski z liter, rozłożone równo w czasie. */
const uLitery=(t,dl)=>{const Z=naGlos(t).toLowerCase(),L=[];for(let i=0;i<Z.length;i++){const d=Z.slice(i,i+2),w=/^(sz|cz|rz|dż)$/.test(d)?'ʃ':d==='ch'?'x':'',c=w||({ż:'ʃ',w:'v',ł:'w',ą:'ɔ',ę:'ɛ',ó:'u',y:'ɨ',ś:'ɕ',ć:'ɕ',ź:'ɕ',ń:'n'})[Z[i]]||(/[\d]/.test(Z[i])?'e':Z[i]);L.push([/[.!?:;,]/.test(c)?' ':c,i,/[.!?]/.test(c)?4:/[,:;]/.test(c)?2.4:/ /.test(c)?.5:w?1.3:1]);if(w)i++}
 const s=L.reduce((a,x)=>a+x[2],0)||1,k=dl?dl/s:.074/(S.rate||1);let q=0;return L.map(([c,i,w])=>{const a=q;q+=w*k;return[c,a,q,i]})};
/* Zegar dla głosu iPhone'a: Safari nie podaje pozycji, a sygnały słów, jeśli są, tylko go poprawiają. */
const uZegar=()=>{let t0=performance.now(),p=0;return{paused:false,ended:false,playbackRate:1,duration:1e9,get currentTime(){return p+(performance.now()-t0)/1000},ustaw(t){p=t;t0=performance.now()}}};
let zF=null;const uObraz=()=>{const e=$('#vfig');if(!e)return;if(!e.firstChild){zF?.koniec();zF=uZrob(e,ZI)}zF.stan({listen:'slucha',speak:'mowi',think:'mysli'}[V.st]||'mysli')},uCisza=()=>zF?.cisza();
const uTeraz=(G,t)=>{let c='';for(const[id,a,b]of G){if(a>t)break;const s=US[id];if(UK[s]&&b>t-.05)c=s}return c};
/* Rysowanie: nieruchomy portret, na nim warstwy ust i powiek, a na wierzchu animacja słuchania. */
const uZrob=(el,I)=>{el.innerHTML=`<img class="up" alt="" src="${I.portret}">${UF.map(k=>`<img class="uu" data-u="${k}" alt="" src="${I[k]}">`).join('')}<img class="uo" alt="" src="${I.oczy}"><img class="ug" alt="" src="${I.gif}">`;
 const W=UF.map(k=>el.querySelector(`[data-u="${k}"]`)),oc=el.querySelector('.uo'),M=[0,0];let P=null,G=null,A=null,prz=.04,ost=0,ct=-1,pt=0,mr=0,nm=performance.now()+2500,zyje=true,mowi=false;
 const kr=t=>{if(!zyje||!el.isConnected){zyje=false;return}const dt=Math.min(.05,(t-ost)/1000);ost=t;
  if(P&&A&&!A.paused&&!A.ended){if(A.currentTime!==ct){ct=A.currentTime;pt=t}const[c,d]=uStan(P,Math.min(ct+Math.min(.25,(t-pt)/1000)*(A.playbackRate||1),A.duration||1e9)+prz),g=Math.min(1,dt*28);M[0]+=(c-M[0])*g;M[1]+=(d-M[1])*g}
  else{const g=Math.min(1,dt*13);M[0]-=M[0]*g;M[1]-=M[1]*g;if(M[0]<.004)M[0]=M[1]=0}
  const w=uKlatki(M[0],M[1]);let nad=0;for(let i=7;i>=0;i--){W[i].style.opacity=nad<.999?(w[i]/(1-nad)).toFixed(3):0;nad+=w[i]}
  if(mowi&&t>nm){mr=t;nm=t+2600+Math.random()*3600}const m=mr?(t-mr)/170:9;oc.style.opacity=m<1?Math.min(1,2.6*Math.min(m,1-m)).toFixed(2):0;requestAnimationFrame(kr)};
 requestAnimationFrame(kr);
 return{M,stan(s){mowi=s==='mowi'||s==='mysli';el.classList.toggle('slucha',s==='slucha')},graj(a,g){uMod=UM[S.ust]||UM.naturalnie;A=a;G=g;P=g?.length?uPlan(g):null;ct=-1},cisza(){P=G=null},przesun(v){prz=v},teraz:()=>G&&A&&!A.paused?uTeraz(G,A.currentTime):'',plan:()=>P,koniec(){zyje=false}}};
