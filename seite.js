// Kopf-Menü, Shop-Link und dezente Einblendungen. Läuft auf jeder Seite.
document.documentElement.classList.add('js');
addEventListener('DOMContentLoaded',()=>{const k=document.querySelector('.vk-k'),n=document.querySelector('.vk nav');
 if(k&&n){const zu=()=>{n.classList.remove('auf');k.setAttribute('aria-expanded','false');k.textContent='Menü'};
  k.onclick=()=>{const a=n.classList.toggle('auf');k.setAttribute('aria-expanded',String(a));k.textContent=a?'Schließen':'Menü'};
  n.addEventListener('click',e=>{if(e.target.closest('a'))zu()});addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('auf')){zu();k.focus()}})}
 // Shop nur verlinken, wenn er offen ist. Ohne Firebase-Programm, eine kleine Abfrage genügt.
 const s=document.getElementById('zum-shop'),F=window.VORTEX?.firebase;if(s){const M='vortex-shop';let g=null;try{g=sessionStorage.getItem(M)}catch{}if(g==='1')s.hidden=false;
  if(F?.apiKey)fetch('https://firestore.googleapis.com/v1/projects/'+F.projectId+'/databases/(default)/documents/settings/shop?key='+F.apiKey).then(r=>r.ok?r.json():null).then(d=>{const auf=d?.fields?.offen?.booleanValue===true;s.hidden=!auf&&!s.hasAttribute('aria-current');try{sessionStorage.setItem(M,auf?'1':'0')}catch{}}).catch(()=>{})}
 const w=[...document.querySelectorAll('.vx-w')];if(!w.length)return;if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return w.forEach(e=>e.classList.add('da'));
 const o=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){e.target.classList.add('da');o.unobserve(e.target)}},{rootMargin:'0px 0px -6% 0px'});w.forEach(e=>o.observe(e));
 setTimeout(()=>w.forEach(e=>{if(e.getBoundingClientRect().top<innerHeight)e.classList.add('da')}),900)});
