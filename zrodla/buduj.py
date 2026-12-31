import re
s=lambda n:open('src/'+n).read()
old=s('_A.js')
def cut(a,b): i=old.index(a);j=old.index(b,i);return old[i:j].rstrip()
st='\n'.join([cut(' cell(v)',',xlsx:()')+',',cut(' aud(v)','\n offl()'),cut(' offl()','\n shopclr'),' '+cut('rate(v){','\n deaf('),cut(' deaf()','\n start()')]).replace('go(x.v)','A.go(x.v)')
js='\n'.join([s('1_dane.js'),s('2_ekrany.js'),s('3_glos.js'),s('4_akcje.js').replace('/*STARE*/',st),s('5a_sklep.js'),s('5b_praca.js'),s('6_tabele.js'),s('7_narzedzia.js'),s('8_godziny.js'),s('9_hymer.js'),s('a_kopia.js'),s('b_ksiazki.js'),s('c_hodowla.js'),s('d_skroty.js'),s('_tail.js').split('\n}\n')[0].rstrip().rstrip('}').rstrip() if False else s('_tail.js').replace('}\n</script></body></html>','').rstrip()])
import base64
foto=base64.b64encode(open('src/gory.jpg','rb').read()).decode()
h=f'''<!DOCTYPE html>
<html lang="pl" data-theme="dark"><head><meta charset="utf-8">
<title>Po drodze: aplikacja</title>
<meta name="claude:search" content="Osobisty organizer na telefon po polsku: plan dnia jako droga, kalendarz, projekty, zadania, notatki, zakupy, koszty i zdjęcia.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>
{s('styl.css').replace('@@FOTO@@',foto)}</style></head><body>
<div id="app"><main id="m"><p class="pad" style="padding-top:40px">Otwieram organizer…</p></main></div>
<div id="toast" role="status"></div><button id="dod" data-a="add" hidden><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Dodaj</button><div id="grac" role="group" aria-label="Odtwarzacz"></div><nav id="nav" aria-label="Główne miejsca"></nav>
<script>
{{
{js}
}}
</script></body></html>
'''
open('index.html','w').write(h);open('/tmp/x.js','w').write('{'+js+'}')
m='<link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="ikona.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Po drodze"><meta name="robots" content="noindex"><meta name="theme-color" content="#171113">\n'
open('pwa/index.html','w').write(h.replace('<style>',m+'<style>',1))
p='pwa/sw.js';t=open(p).read();open(p,'w').write(re.sub(r"po-drodze-\w+'","po-drodze-"+__import__('hashlib').sha256(h.encode()).hexdigest()[:10]+"'",t,count=1))
p='pwa/manifest.json';t=open(p).read();open(p,'w').write(t.replace('#0f5c6e','#171113'))
