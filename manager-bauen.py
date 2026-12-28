# Baut die Manager- und die Chef-Seite aus dem Ersteller. Nach jeder Änderung an ersteller.html einmal ausführen: python3 manager-bauen.py
for datei,name,mehrzahl in (('manager','Manager','Manager'),('chef','Chef','Chefs')):
    s=open('ersteller.html',encoding='utf-8').read()
    for a,b in [
     ('<title>Ersteller</title>','<title>VORTEX '+name+'</title>'),
     ('href="ersteller.webmanifest"','href="'+datei+'.webmanifest"'),
     ('id="tox" hidden>Ersteller</a>','id="tox" hidden>'+name+'</a>'),
     ('<h1>Ersteller</h1><p id="wer">Nur für den Gründer und sein Team.</p>','<h1>'+name+'</h1><p id="wer">Nur für '+mehrzahl+' vom Fanclub VORTEX.</p>'),
     ('kommt damit in den Ersteller.','kommt damit auf diese Seite.'),
    ]:
        assert s.count(a)==1,(s.count(a),a)
        s=s.replace(a,b)
    open(datei+'.html','w',encoding='utf-8').write(s)
    m=open('ersteller.webmanifest',encoding='utf-8').read().replace('VORTEX Ersteller','VORTEX '+name).replace('"ersteller.html"','"'+datei+'.html"')
    open(datei+'.webmanifest','w',encoding='utf-8').write(m)
