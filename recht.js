// Setzt die Angaben aus angaben.js in Impressum und Datenschutz ein
for(const e of document.querySelectorAll('[data-a]')){const v=(window.ANGABEN?.[e.dataset.a]??'').trim();
 // Braucht es erst für den Shop. Solange das fehlt, lässt er sich nicht öffnen, und hier bleibt die Zeile weg
 const spaeter=v.startsWith('[')&&['telefon','gewerbe','behoerde','kammer'].includes(e.dataset.a);
 if(!v||spaeter){(e.closest('[data-zeile]')||e).hidden=true;continue}
 if(e.dataset.a==='mail'&&!v.startsWith('[')){const a=document.createElement('a');a.href='mailto:'+v;a.textContent=v;e.replaceChildren(a)}else e.textContent=v;
 e.classList.toggle('fehlt',v.startsWith('['))}
