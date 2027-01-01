// Fragt das Google-Skript, ob es läuft und ob es den neuen Code hat. Es wird nichts verschickt.
{const $=i=>document.getElementById(i),F=window.VORTEX.firebase,zeig=(g,t,p)=>{$('z').hidden=false;$('z').textContent=g?'✓':'✕';$('z').classList.toggle('nein',!g);$('t').textContent=t;$('p').textContent=p;$('w').textContent='Geprüft am '+new Date().toLocaleString('de-AT',{dateStyle:'medium',timeStyle:'short'})+' Uhr'};
(async()=>{let u='';try{const r=await fetch('https://firestore.googleapis.com/v1/projects/'+F.projectId+'/databases/(default)/documents/settings/push?key='+F.apiKey,{cache:'no-store'});if(r.status!==404&&!r.ok)throw 0;u=r.ok?(await r.json()).fields?.url?.stringValue||'':''}catch{return zeig(false,'Prüfen geht gerade nicht','Prüfe dein Internet und lade die Seite neu.')}
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(u))return zeig(false,'Kein Skript verbunden','Richte es im Ersteller unter „Benachrichtigungen“ ein.');
 const frag=d=>fetch(u,{method:'POST',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000),body:JSON.stringify(d)}).then(r=>r.json());
 try{const k=await frag({t:'key'});if(!k.ok)return zeig(false,'Das Skript meldet einen Fehler',k.f||'Unbekannter Fehler');
  // Nur der alte Code nimmt diese erfundene Art an. Kein Gerät hat sie eingeschaltet, also bekommt niemand etwas.
  const n=await frag({t:'neu',a:'constructor'});
  if(n.ok)zeig(false,'Es läuft noch der alte Code','Geh im Skript auf Bereitstellen, Bereitstellungen verwalten, Stift, „Neue Version“ und dann auf Bereitstellen.');else zeig(true,'Alles in Ordnung','Das Skript läuft mit dem neuen Code.')}
 catch{zeig(false,'Das Skript antwortet nicht','Prüfe im Skript, ob nur eine Datei mit Code da ist und ob bei der Bereitstellung der Zugriff auf „Jeder“ steht.')}})()}
