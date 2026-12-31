const boot=d=>{if(d?.draft)draft=d.draft;if(S.auto){V={st:'speak',log:[],road:false,msg:'',part:''};go('voice');speak(HELLO)}else draw()};
const top_=window.top,cl=window.claude;if(cl?.use)Promise.resolve(cl.use('sample')).then(x=>{sample=x||null;if(r==='ctx')draw()}).catch(()=>{});
if(cl?.use)Promise.resolve(cl.use('permissions')).then(async p=>{if(p?.state&&p.request){permS=String(await p.state('speech'));perm=p}}).catch(()=>{});
const h=window.claude?.hot;h?.snapshot?.(()=>({draft}));h?.ready?h.ready(boot):boot(h?.data);
if(top_===self&&'serviceWorker'in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('offline.js',{updateViaCache:'all'}).then(()=>navigator.serviceWorker.ready).then(()=>{stored=' · zapisana w telefonie';tr('Strona zapisana w telefonie, można ją otworzyć bez sieci');if(onV())drawV()}).catch(e=>tr('Nie udało się zapisać strony w telefonie: '+e.name));navigator.storage?.persist?.().then(x=>tr('Trwałe dane: '+(x?'tak':'bez gwarancji')),()=>{})}
}
</script></body></html>
