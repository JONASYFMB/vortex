const o=document.getElementById('o'),l=t=>{o.textContent+=t+'\n'},t=async(n,f)=>{try{l(n+': '+await f())}catch(e){l(n+' FEHLER '+e.name+': '+e.message)}};
addEventListener('securitypolicyviolation',e=>l('CSP '+e.violatedDirective+' '+e.blockedURI));
const T='vortex-pruefung-'+crypto.randomUUID().slice(0,8),f=async(u,x)=>{const r=await fetch(u,x);return r.type+' '+r.status+' '+(await r.text()).slice(0,120)};
document.getElementById('b').onclick=async()=>{
await t('1 GET health',()=>f('https://ntfy.sh/v1/health'));
await t('2 GET poll',()=>f('https://ntfy.sh/'+T+'/json?poll=1'));
await t('3 GET publish',()=>f('https://ntfy.sh/'+T+'/publish?message=Test'));
await t('4 POST topic',()=>f('https://ntfy.sh/'+T,{method:'POST',body:'Test'}));
await t('5 POST no-cors',()=>f('https://ntfy.sh/'+T,{method:'POST',mode:'no-cors',body:'Test nocors'}));
await t('6 GET health no-cors',()=>f('https://ntfy.sh/v1/health',{mode:'no-cors'}));
await t('7 Kontrolle GET firestore',()=>f('https://firestore.googleapis.com/v1/projects/vortex-e470f/databases/(default)/documents/settings/shop'));
await t('8 Kontrolle POST firebase',()=>f('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=x',{method:'POST',body:'{}'}));
await t('9 Kontrolle POST jsdelivr',()=>f('https://api.github.com/markdown',{method:'POST',body:'{"text":"x"}'}));
l('Kanal '+T);l('FERTIG')};
