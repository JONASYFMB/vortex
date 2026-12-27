// Mitgliedskarte als Bild und PDF, 85,6 x 54 mm, Vorder- und Rückseite
window.vxKarte=(()=>{
const RANK=['Strömung','Wirbel','Auge'];
const rang=r=>RANK[Math.max(1,Math.min(3,r||1))-1];
let bereit=null;
const laden=()=>bereit??=(async()=>{const im=new Image();im.src='img/design.jpg';await Promise.all([im.decode(),document.fonts.load('40px Knewave'),document.fonts.load('30px Outfit'),document.fonts.load('600 30px Outfit')]);return im})().catch(e=>{bereit=null;throw e});
const W=1712,H=1080,k=20; // 20 Pixel pro Millimeter
const neu=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const bild=async({name,nr,since,boss,r:stern})=>{const im=await laden(),v=neu(),x=v.getContext('2d');
 // Vorderseite: nur das Logo, so groß wie möglich
 const o=boss?44:0,b=.94*im.width,h=b*(H-2*o)/(W-2*o);x.drawImage(im,.03*im.width,.977*im.height-h,b,h,o,o,W-2*o,H-2*o);
 const r=neu(),y=r.getContext('2d'),gold=c=>{const g=c.createLinearGradient(0,0,.5*W,H);[[0,'#f9e08a'],[.45,'#d4a017'],[.7,'#ffe9a3'],[1,'#b8860b']].forEach(([p,f])=>g.addColorStop(p,f));return g};
 // Rückseite: links die Daten, rechts die Regeln
 y.fillStyle=boss?'#0a0d0b':'#0b5a39';y.fillRect(0,0,W,H);y.fillStyle=boss?'#17140a':'#0a130e';y.beginPath();y.moveTo(.56*W,0);y.lineTo(W,0);y.lineTo(W,H);y.lineTo(.49*W,H);y.fill();
 if(boss){for(const c of[x,y]){c.strokeStyle=gold(c);c.lineWidth=44;c.strokeRect(22,22,W-44,H-44)}y.lineWidth=12;y.beginPath();y.moveTo(.56*W,0);y.lineTo(.49*W,H);y.stroke();
  // Krone
  y.fillStyle=gold(y);y.beginPath();[[5.8,26.5],[5,19.5],[8.8,22.6],[11.8,17.8],[14.8,22.6],[18.6,19.5],[17.8,26.5]].forEach(([a,b],i)=>i?y.lineTo(a*k,b*k):y.moveTo(a*k,b*k));y.closePath();y.fill()}
 y.fillStyle='#fff';y.font='160px Knewave';y.fillText('VORTEX',5*k,12*k);
 // Lange Namen erst umbrechen, dann verkleinern
 const max=36*k,teile=name.trim().split(/\s+/);let z=[],g=92;
 for(;g>=30;g-=4){y.font=g+'px Knewave';z=[];for(const w of teile){const l=z.length&&z[z.length-1]+' '+w;if(l&&y.measureText(l).width<=max)z[z.length-1]=l;else z.push(w)}if(z.length<=2&&z.every(l=>y.measureText(l).width<=max))break}
 y.fillStyle='#fff';z.slice(0,3).forEach((l,i)=>y.fillText(l,5*k,35*k-(Math.min(z.length,3)-1-i)*g*1.1,max));
 y.font='600 46px Outfit';if(boss){y.fillStyle=gold(y);y.font='100px Knewave';y.fillText('BOSS',5*k,42*k)}else{y.fillText('Rang: '+rang(stern),5*k,40*k);y.fillText('Nr. '+(nr?String(nr).padStart(3,'0'):'bekommst du noch'),5*k,44*k)}
 y.font='38px Outfit';y.fillStyle='#d5ebe0';const u=boss?'Gründer von VORTEX':since?'Dabei seit '+since.split('-').reverse().join('.'):'';y.fillText(u,5*k,(boss?46.4:48)*k);
 y.fillStyle=boss?'#e8c04a':'#a6e83a';y.font='72px Knewave';y.fillText('Unsere Regeln',50*k,10.6*k);y.fillStyle='#fff';y.font='42px Outfit';let q=16.2;
 for(const t of[['Respekt zuerst'],['Privates bleibt privat'],['Kein Spam'],['Niemand fragt dich nach','Geld oder Passwörtern'],['Probleme dem Team melden']]){y.fillText('•',50*k,q*k);for(const l of t){y.fillText(l,52*k,q*k);q+=2.7}q+=1.3}
 y.fillStyle='#c3d8cb';y.font='34px Outfit';y.fillText('Unabhängiger Fanclub, kein',50*k,46*k);y.fillText('offizieller Fanclub des SK Rapid.',50*k,48*k);
 return[v,r]};
const pdf=async o=>{if(!window.jspdf)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/jspdf.umd.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});const[v,r]=await bild(o);
 const d=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:[85.6,54]});d.setProperties({title:'VORTEX Mitgliedskarte'});
 d.addImage(v.toDataURL('image/jpeg',.9),'JPEG',0,0,85.6,54);d.addPage([85.6,54],'landscape');d.addImage(r.toDataURL('image/jpeg',.9),'JPEG',0,0,85.6,54);return d};
return{laden,bild,pdf,datei:'VORTEX_Karte.pdf',
 // Karte als Bilder in ein Element setzen
 async zeigen(box,o){const c=await bild(o);box.replaceChildren(...c.map((x,i)=>{const m=new Image();m.src=x.toDataURL('image/jpeg',.88);m.alt=i?'Rückseite der Karte von '+o.name:'Vorderseite mit dem Einebeissen-Logo';m.style.cssText='display:block;width:100%;border-radius:4%/6.4%;margin-bottom:16px';return m}))}}})();
