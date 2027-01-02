import re
s=lambda n:open('src/'+n).read()
old=s('_A.js')
def cut(a,b): i=old.index(a);j=old.index(b,i);return old[i:j].rstrip()
st='\n'.join([cut(' cell(v)',',xlsx:()')+',',cut(' aud(v)','\n offl()'),cut(' offl()','\n shopclr'),' '+cut('rate(v){','\n deaf('),cut(' deaf()','\n start()')]).replace('go(x.v)','A.go(x.v)')
import hashlib,json,os,base64
GLOS=json.dumps([[n,os.path.getsize('glos/'+n),hashlib.sha256(open('glos/'+n,'rb').read()).hexdigest()] for n in['kod.js','silnik.wasm','gosia.bin']])
b64=lambda n:base64.b64encode(open('src/zosia/'+n,'rb').read()).decode()
ZI='const ZI='+json.dumps({**{k:'data:image/webp;base64,'+b64(k+'.webp') for k in['portret','a1','a2','a3','a4','a5','u1','u2','u3','oczy']},'gif':'data:image/gif;base64,'+b64('slucha.gif')})+';\n'
js='\n'.join([s('1_dane.js'),s('2_ekrany.js'),ZI+s('3c_usta.js'),s('3a_gosia.js').replace('@@GLOS@@',GLOS),s('3_glos.js').replace('/*ZOSIA*/',s('3b_zosia.js')),s('3d_tlo.js'),s('4_akcje.js').replace('/*STARE*/',st),s('5a_sklep.js'),s('5b_praca.js'),s('6_tabele.js'),s('7_narzedzia.js'),s('8_godziny.js'),s('9_hymer.js'),s('a_kopia.js'),s('b_ksiazki.js'),s('c_hodowla.js'),s('d_skroty.js'),s('e_kalendarz.js'),s('f_czesci.js'),s('g_ai.js'),s('h_kafle.js'),s('i_noclegi.js'),s('j_pola.js'),s('k_cel.js'),s('l_pogoda.js'),s('m_ha.js'),s('_tail.js').split('\n}\n')[0].rstrip().rstrip('}').rstrip() if False else s('_tail.js').replace('}\n</script></body></html>','').rstrip()])
import base64
foto=base64.b64encode(open('src/gory.jpg','rb').read()).decode()
h=f'''<!DOCTYPE html>
<html lang="pl" data-theme="dark"><head><meta charset="utf-8">
<title>Po drodze: aplikacja</title>
<meta name="claude:search" content="Osobisty organizer na telefon po polsku: plan dnia jako droga, kalendarz, projekty, zadania, notatki, zakupy, koszty i zdjęcia.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>
{s('styl.css').replace('@@FOTO@@',foto).replace('@@TLO@@',b64('tlo.jpg'))}</style></head><body>
<div id="app"><main id="m"><p class="pad" style="padding-top:40px">Otwieram organizer…</p></main></div>
<div id="toast" role="status"></div><button id="dod" data-a="add" hidden><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Dodaj</button><div id="zosp" role="group" aria-label="Rozmowa z Zosią"></div><div id="grac" role="group" aria-label="Odtwarzacz"></div><nav id="nav" aria-label="Główne miejsca"></nav>
<script>
{{
{js}
}}
</script></body></html>
'''
open('index.html','w').write(h);open('/tmp/x.js','w').write('{'+js+'}')
import hashlib,json,os,shutil
CSP="default-src 'self' 'unsafe-inline' data: blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self' data: blob: https://*.workers.dev https://ovp.dresel.systems https://overpass.private.coffee https://ws.geonorge.no https://photon.komoot.io https://api.met.no; frame-src https:; object-src 'none'; base-uri 'none'; form-action 'none'"
def wydaj(kat,nazwa):
  os.makedirs(kat,exist_ok=True)
  m='<link rel="manifest" href="manifest.json"><link rel="icon" href="ikona.png"><link rel="apple-touch-icon" href="ikona.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="'+nazwa+'"><meta name="robots" content="noindex"><meta name="theme-color" content="#171113"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="'+CSP+'">\n'
  t=h.replace('<style>',m+'<style>',1).replace('<title>Po drodze: aplikacja','<title>'+nazwa,1)
  open(kat+'/index.html','w').write(t)
  w=int(re.search(r"WERSJA=(\d+)",t)[1])
  open(kat+'/wersja.json','w').write(json.dumps({'w':w,'sha':hashlib.sha256(t.encode()).hexdigest()})+'\n')
  j=json.load(open('pwa/manifest.json'));j['name']=j['short_name']=nazwa;j['background_color']=j['theme_color']='#171113'
  open(kat+'/manifest.json','w').write(json.dumps(j,ensure_ascii=False,indent=1)+'\n')
  shutil.copy('pwa/sw.js',kat+'/offline.js')  # sw.js zostaje tylko dla telefonow z wersja 18 i 19
  if kat!='pwa':shutil.copy('pwa/ikona.png',kat+'/ikona.png')
shutil.copytree('glos','pwa/glos',dirs_exist_ok=True);wydaj('pwa','Po drodze');wydaj('podglad','Próba 22')
