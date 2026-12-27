// Widerruf online erklären: landet bei den Bestellungen im Ersteller
{
const $=i=>document.getElementById(i),B=vxBelehrung(window.ANGABEN);
const ab=(i,a)=>$(i).replaceChildren(...a.map(t=>{const p=document.createElement('p');p.textContent=t;return p}));ab('w-r',B.recht);ab('w-f',B.folgen);$('w-m').textContent=B.formular;
let fertig='';const zwei=n=>String(n).padStart(2,'0');
$('wf').onsubmit=async e=>{e.preventDefault();const v=i=>$(i).value.trim();if($('hp').value)return;const d=new Date(),wann=zwei(d.getDate())+'.'+zwei(d.getMonth()+1)+'.'+d.getFullYear()+' um '+zwei(d.getHours())+':'+zwei(d.getMinutes())+' Uhr';
 const t='WIDERRUF\nIch widerrufe meinen Vertrag mit VORTEX.\nBestellnummer: '+v('wn')+'\nName: '+v('wo')+'\nE-Mail: '+v('wm')+'\nArtikel: '+(v('wa').replace(/\s*\n\s*/g,', ')||'ganze Bestellung')+'\nEingegangen am '+wann;
 $('wb').disabled=true;$('ws').textContent='Wird gesendet …';
 try{const db=await window.claude.use('db');await Promise.race([db.doc('orders/'+crypto.randomUUID()).set({text:t,sent:d.toLocaleDateString('sv'),done:false}),new Promise((_,n)=>setTimeout(n,15000))])}
 catch{$('wb').disabled=false;$('ws').replaceChildren('Das Senden hat nicht geklappt. Schick deinen Widerruf bitte per E-Mail: ');const a=document.createElement('a');a.href='mailto:'+window.ANGABEN.mail+'?subject='+encodeURIComponent('Widerruf')+'&body='+encodeURIComponent(t);a.textContent='E-Mail öffnen';$('ws').append(a);return}
 window.vxGlocke?.('p','Neuer Widerruf im Shop');
 // Nur ein Hinweis ohne Daten, damit der Verkäufer rasch nachsieht
 try{fetch('https://formsubmit.co/ajax/'+encodeURIComponent(window.VORTEX.mail),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:'VORTEX: neuer Widerruf',Nachricht:'Es gibt einen Widerruf. Öffne im Ersteller die Bestellungen.'})}).catch(()=>{})}catch{}
 fertig=t;$('wf').hidden=true;$('wd').hidden=false;$('wt').textContent=t;$('wd').scrollIntoView({block:'center'})};
$('wl').onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([fertig],{type:'text/plain;charset=utf-8'}));a.href=u;a.download='VORTEX_Widerruf.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};
}
