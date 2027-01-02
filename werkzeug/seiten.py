# Setzt Kopf und Fuß in alle Seiten ein und baut danach die Manager- und die Chef-Seite.
# Nach Änderungen hier oder an ersteller.html einmal im Hauptordner ausführen: python3 werkzeug/seiten.py
import re,subprocess,sys
MENUE=[('index.html','Start'),('spielplan.html','Spielplan'),('mitglied.html','Mitgliederbereich'),('merch.html','Shop')]
def kopf(seite):
    z=''.join('<a href="%s"%s%s>%s</a>'%(u,' id="zum-shop"'+('' if u==seite else ' hidden') if u=='merch.html' else '',' aria-current="page"' if u==seite else '',t) for u,t in MENUE)
    return '<div class="vk"><div class="vk-in"><a class="vk-n" href="index.html">VORTEX</a><button type="button" class="vk-k" aria-expanded="false" aria-controls="vk-m">Menü</button><nav id="vk-m" aria-label="Hauptmenü">'+z+'</nav></div></div>'
def fuss(seite):
    shop=seite in('merch.html','agb.html','widerruf.html','download.html')
    return '<footer class="vf"><div class="vf-in"><div><p><b>VORTEX ist ein unabhängiger, nicht offiziell anerkannter Fanclub und keine Seite des SK Rapid.</b></p>'+('<p>Dieser Shop gehört nicht zum SK Rapid.</p>' if shop else '')+'<p style="margin-top:10px"><b>© 2027 VORTEX Fanclub. Alle Rechte vorbehalten.</b></p><p>Das gilt für alles von uns auf dieser Seite: Namen und Logo VORTEX, unsere Gestaltung des Einebeissen-Motivs, Bilder, Produktdesigns, Mitgliedsausweis, Texte, Webseite und 3D-Dateien. Ohne Erlaubnis nicht kopieren, drucken oder verkaufen.</p><p>Name, Wappen und Marken des SK Rapid gehören dem SK Rapid.</p></div><div><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a><a href="datenschutz.html#loeschen">Daten löschen</a>'+('<a href="agb.html">Einkaufsbedingungen</a><a href="widerruf.html">Vertrag widerrufen</a>' if shop else '')+'<a href="index.html#regeln">Regeln</a><a href="pruefen.html">Ausweis prüfen</a><a href="ersteller.html">Ersteller</a></div></div></footer>'
for s in 'index merch karte spielplan mitglied pruefen skript-pruefen impressum datenschutz agb widerruf download ersteller'.split():
    p=s+'.html';t=open(p,encoding='utf-8').read()
    for m,f in(('KOPF',kopf),('FUSS',fuss)):
        n=len(re.findall('<!--'+m+'-->',t))
        if n!=1:sys.exit(p+': Marke '+m+' fehlt oder ist doppelt')
        t=re.sub('<!--'+m+'-->.*?<!--/'+m+'-->',lambda _:'<!--'+m+'-->'+f(p)+'<!--/'+m+'-->',t,flags=re.S)
    open(p,'w',encoding='utf-8').write(t)
subprocess.run([sys.executable,'manager-bauen.py'],check=True)
