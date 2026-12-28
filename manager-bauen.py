# Baut manager.html und manager.webmanifest aus dem Ersteller. Nach jeder Änderung an ersteller.html einmal ausführen: python3 manager-bauen.py
s=open('ersteller.html',encoding='utf-8').read()
for a,b in [
 ('<title>Ersteller</title>','<title>VORTEX Manager</title>'),
 ('href="ersteller.webmanifest"','href="manager.webmanifest"'),
 ('id="tox" hidden>Ersteller</a>','id="tox" hidden>Manager</a>'),
 ('<h1>Ersteller</h1><p id="wer">Nur für den Gründer und sein Team.</p>','<h1>Manager</h1><p id="wer">Nur für Manager vom Fanclub VORTEX.</p>'),
 ('kommt damit in den Ersteller.','kommt damit auf diese Seite.'),
 ('Für den Gründer und für Mitglieder mit 2 oder 3 Sternen. Nimm die E-Mail, mit der du Mitglied geworden bist.','Für Manager mit 3 Sternen. Nimm die E-Mail, mit der du Mitglied geworden bist. Bist du zum ersten Mal hier, denk dir ein Passwort aus und tippe auf „Konto anlegen“.'),
]:
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
open('manager.html','w',encoding='utf-8').write(s)
m=open('ersteller.webmanifest',encoding='utf-8').read().replace('VORTEX Ersteller','VORTEX Manager').replace('"ersteller.html"','"manager.html"')
open('manager.webmanifest','w',encoding='utf-8').write(m)
