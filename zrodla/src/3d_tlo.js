/* ===== Rozmowa przy pracy: Zosia słucha na każdej stronie i milczy, gdy jest cicho =====
   Po minucie bez rozmowy reaguje tylko na „Zosiu”. Podsłuchanych słów nie zapisuje, nie wykonuje i nie wysyła. */
const CK=PRE+'po-drodze-ciagle',ciag=()=>{try{return localStorage.getItem(CK)!=='0'}catch{return true}},OKNO=60e3,ILE=60*60e3,ZLE=['quiet','err','tap','perm'];
const otwO=()=>Date.now()-(V?.akt||0)<OKNO,rozm=()=>{V.akt=V.ost=Date.now();V.glu=0;setTimeout(()=>onV()&&drawV(),OKNO+200)};
const IMZ=/^\s*(?:(?:hej|cześć|ok|no|a)[\s,]+)?zo(?:si\p{L}*|[śs]k\p{L}{1,2})(?!\p{L})[\s,.:!?]*/iu,IMK=/[\s,]+zosi[ua][\s.!?]*$/iu;
const brudny=()=>[...document.querySelectorAll('#m form.ed input,#m form.ed textarea')].some(e=>e.type==='file'?e.files.length:['checkbox','radio'].includes(e.type)?e.checked!==e.defaultChecked:e.value!==e.defaultValue);
const slysz=x=>{if(!ciag())return hear(x);V.ost=Date.now();V.krot=V.glu=0;const a=x.match(IMZ),k=!a&&x.match(IMK);if(!a&&!k&&!otwO()){V.q=null;V.part='';tr('Pomijam: po minucie ciszy reaguję na „Zosiu”');return dalejN()}rozm();
 const s=(a?x.slice(a[0].length):k?x.slice(0,k.index):x).trim(),b=r==='voice'?'':JSON.stringify(S),r0=r+arg;
 if((a||k)&&who(x)?.to!=='Obie'){if(!s)return speak('Słucham.');if(!V.q)V.talk=true;hear(s)}else hear(x);
 if(b&&r0===r+arg&&r!=='voice'&&!$('#m form.ed')&&b!==JSON.stringify(S)){const y=scrollY;draw();scrollTo(0,y)}
 if(onV()&&!rec&&V.st==='listen')dalejN()};
/* Safari głuchnie, gdy nasłuchy idą jeden po drugim bez dźwięku. Zamiast zdania puszczam pół sekundy ciszy. Gdy to nie wystarcza (V.gl), wracam do słów. */
let gC2='';const cichy=f=>{if(V.gl)return say('Słucham.','');let n=0;const g=()=>{if(!n++)f()};
 if(gUzyj())try{gC2||=URL.createObjectURL(gWav(new Float32Array(12000),22050));gA.onended=g;gA.onerror=g;gA.src=gC2;gA.play().catch(g)}catch{g()}
 else try{const u=new SpeechSynthesisUtterance('a');u.lang='pl-PL';u.volume=0;u.rate=2;u.onend=u.onerror=g;speechSynthesis.speak(u)}catch{g()}later(g,1600)};
const dalejN=(ms=120)=>{if(Date.now()-(V.ost||=Date.now())>ILE)return setV('quiet','Przez godzinę było cicho, więc wyłączyłam mikrofon.');hush();V.cykl=true;const my=tok;later(()=>cichy(()=>{if(my===tok&&onV())listen()}),ms)};
const pustoN=R=>{cnt.cisza++;const s=R.t0?Date.now()-R.t0:0;V.krot=s<2500?(V.krot||0)+1:0;if(V.krot>7){V.krot=0;return setV('quiet','Mikrofon wyłącza się zaraz po starcie. Dotknij, żeby spróbować ponownie.')}
 if(R.mowa&&otwO()&&(V.glu=(V.glu||0)+1)>1){V.glu=0;V.gl=true;tr('Dwa razy głos bez słów: wracam do krótkich zdań przed nasłuchem');return speak('Słyszałam głos, ale bez słów. Powtórz, proszę.')}dalejN(120+V.krot*500)};
/* Gdy ekran zgaśnie, iPhone wyłącza mikrofon. Dlatego na czas rozmowy proszę o niewygaszanie. */
let wlk=null,wlc=false;const ekran=on=>{wlc=on;if(on&&!wlk&&navigator.wakeLock&&!document.hidden){wlk=1;navigator.wakeLock.request('screen').then(x=>{wlk=x;x.addEventListener('release',()=>wlk=null);if(!wlc)x.release()},()=>wlk=null)}else if(!on&&wlk?.release)wlk.release().catch(()=>{})};
const zejdz=()=>{if(V&&ciag()&&!ZLE.includes(V.st))V.zywa=true;else{stopV();if(V)V.zywa=false}},zakZ=()=>{stopV();if(V){V.zywa=false;V.st='quiet';V.msg='';V.q=null}ekran(false);pasZ()};
const pasZ=()=>{const e=$('#zosp'),on=!!V?.zywa&&r!=='voice';ekran(ciag()&&onV()&&!ZLE.includes(V.st));document.body.classList.toggle('zosb',on);if(!on){if(e.firstChild)e.innerHTML='';return}
 if(!e.firstChild)e.innerHTML=`<button data-a="pasz"><img src="${ZI.portret}" alt=""><span><b></b><small></small></span></button><button data-a="pasx" aria-label="Zakończ rozmowę">${ic('x')}</button>`;
 const z=ZLE.includes(V.st),o=[...V.log].reverse().find(l=>!l[0])?.[1],[a,b]=z?['Mikrofon wyłączony',V.msg||'Dotknij, żeby wrócić']:V.st==='speak'?['Mówię',o]:V.st==='think'?['Myślę','Czekam na odpowiedź']:['Słucham',otwO()?V.part||o||'Mów teraz':'Zacznij od „Zosiu”'];e.dataset.s=z?'z':['listen','speak','think'].includes(V.st)?V.st:'p';
 const B=e.querySelector('b'),M=e.querySelector('small');if(B.textContent!==a)B.textContent=a;if(M.textContent!==b)M.textContent=b||''};
document.addEventListener('visibilitychange',()=>{if(document.hidden||!V?.wznow)return;const t=Date.now()-V.wznow;V.wznow=0;if(t<10*60e3&&onV()&&V.st==='quiet')setTimeout(()=>{if(!document.hidden&&onV()&&V.st==='quiet')dalejN()},500)});
