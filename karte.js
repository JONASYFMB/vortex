// Mitgliedskarte als Bild und PDF, 85,6 x 54 mm, Vorder- und Rückseite
window.vxKarte=(()=>{
const RANK=['Strömung','Wirbel','Auge'];
const rang=s=>{const[y,m,t]=s.split('-').map(Number),n=new Date();let a=n.getFullYear()-y;if(n.getMonth()+1<m||(n.getMonth()+1===m&&n.getDate()<t))a--;return RANK[Math.max(0,Math.min(2,a))]};
let bereit=null;
const laden=()=>bereit??=(async()=>{const im=new Image();im.src='img/skull.jpg';await Promise.all([im.decode(),document.fonts.load('40px Knewave'),document.fonts.load('30px Outfit'),document.fonts.load('600 30px Outfit')]);return im})().catch(e=>{bereit=null;throw e});
const W=1712,H=1080,k=20; // 20 Pixel pro Millimeter
const neu=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const bild=async({name,nr,since,boss})=>{const im=await laden(),v=neu(),x=v.getContext('2d');
 const gold=x.createLinearGradient(0,0,.5*W,H);[[0,'#f9e08a'],[.45,'#d4a017'],[.7,'#ffe9a3'],[1,'#b8860b']].forEach(([p,c])=>gold.addColorStop(p,c));
 x.fillStyle=boss?'#0a0d0b':'#0b5a39';x.fillRect(0,0,W,H);
 x.save();x.beginPath();x.moveTo(.53*W,0);x.lineTo(W,0);x.lineTo(W,H);x.lineTo(.44*W,H);x.clip();
 const bw=.56*W,s=Math.max(bw/im.width,H/im.height);x.drawImage(im,.44*W+(bw-im.width*s)/2,(H-im.height*s)*.3,im.width*s,im.height*s);x.restore();
 if(boss){x.strokeStyle=gold;x.lineWidth=16;x.beginPath();x.moveTo(.53*W,0);x.lineTo(.44*W,H);x.stroke();x.lineWidth=22;x.strokeRect(11,11,W-22,H-22);
  // Krone
  x.fillStyle=gold;x.beginPath();[[5,29.5],[4.2,22.5],[8,25.6],[11,20.8],[14,25.6],[17.8,22.5],[17,29.5]].forEach(([a,b],i)=>i?x.lineTo(a*k,b*k):x.moveTo(a*k,b*k));x.closePath();x.fill()}
 x.fillStyle='#fff';x.font='160px Knewave';x.fillText('VORTEX',5*k,11*k);x.fillStyle=boss?gold:'#a6e83a';x.font='76px Knewave';x.fillText('Einebeissen!',5*k,17*k);
 // Lange Namen erst umbrechen, dann verkleinern
 const max=35*k,teile=name.trim().split(/\s+/);let z=[],g=84;
 for(;g>=30;g-=4){x.font=g+'px Knewave';z=[];for(const w of teile){const l=z.length&&z[z.length-1]+' '+w;if(l&&x.measureText(l).width<=max)z[z.length-1]=l;else z.push(w)}if(z.length<=2&&z.every(l=>x.measureText(l).width<=max))break}
 x.fillStyle='#fff';z.slice(0,3).forEach((l,i)=>x.fillText(l,5*k,36*k-(Math.min(z.length,3)-1-i)*g*1.1,max));
 x.font='600 46px Outfit';if(boss){x.fillStyle=gold;x.font='100px Knewave';x.fillText('BOSS',5*k,42.8*k)}else{x.fillText('Rang: '+rang(since),5*k,41.5*k);x.fillText('Nr. '+String(nr).padStart(3,'0'),5*k,45.2*k)}x.font='38px Outfit';x.fillStyle='#d5ebe0';x.fillText(boss?'Gründer von VORTEX':'Dabei seit '+since.split('-').reverse().join('.'),5*k,(boss?46.6:48.6)*k);
 const r=neu(),y=r.getContext('2d');y.fillStyle='#0a130e';y.fillRect(0,0,W,H);if(boss){y.strokeStyle=gold;y.lineWidth=22;y.strokeRect(11,11,W-22,H-22)}y.fillStyle=boss?'#e8c04a':'#a6e83a';y.font='92px Knewave';y.fillText('Unsere Regeln',5*k,10*k);y.fillStyle='#fff';y.font='54px Outfit';
 ['Respekt zuerst','Privates bleibt privat','Kein Spam','Niemand fragt dich nach Geld oder Passwörtern','Probleme dem Team melden'].forEach((t,i)=>y.fillText('•  '+t,5*k,(17.5+i*4.6)*k));
 y.fillStyle='#c3d8cb';y.font='40px Outfit';y.fillText('VORTEX ist ein unabhängiger Fanclub und kein',5*k,46*k);y.fillText('offizieller Fanclub des SK Rapid.',5*k,48.6*k);
 return[v,r]};
const pdf=async o=>{if(!window.jspdf)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/jspdf.umd.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});const[v,r]=await bild(o);
 const d=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:[85.6,54]});d.setProperties({title:'VORTEX Mitgliedskarte'});
 d.addImage(v.toDataURL('image/jpeg',.9),'JPEG',0,0,85.6,54);d.addPage([85.6,54],'landscape');d.addImage(r.toDataURL('image/jpeg',.9),'JPEG',0,0,85.6,54);return d};
return{laden,bild,pdf,datei:'VORTEX_Karte.pdf',
 // Karte als Bilder in ein Element setzen
 async zeigen(box,o){const c=await bild(o);box.replaceChildren(...c.map((x,i)=>{const m=new Image();m.src=x.toDataURL('image/jpeg',.88);m.alt=i?'Rückseite mit den Clubregeln':'VORTEX Karte von '+o.name;m.style.cssText='display:block;width:100%;border-radius:4%/6.4%;margin-bottom:16px';return m}))}}})();
