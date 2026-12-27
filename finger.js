// Anmelden mit Fingerabdruck. Das Passwort liegt nur verschlüsselt auf diesem Gerät.
// Den Schlüssel dazu gibt der Passkey erst nach Fingerabdruck, Gesicht oder Displaysperre heraus.
window.vxFinger=(()=>{const K='vortex-finger',E=new TextEncoder(),
 z=b=>btoa(String.fromCharCode(...new Uint8Array(b))),v=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),zufall=n=>crypto.getRandomValues(new Uint8Array(n));
 const da=()=>{try{const d=JSON.parse(localStorage.getItem(K));return d?.id&&d.ct&&d.mail?d:null}catch{return null}};
 const weg=()=>{try{localStorage.removeItem(K)}catch{}};
 const geht=async()=>{try{return!!window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()}catch{return false}};
 const schluessel=async(roh,salz)=>crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:salz,info:E.encode('vortex-login')},await crypto.subtle.importKey('raw',roh,'HKDF',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const frage=async(id,salz)=>{const c=await navigator.credentials.get({publicKey:{challenge:zufall(32),allowCredentials:[{type:'public-key',id}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:salz}}}}});const r=c.getClientExtensionResults().prf?.results?.first;if(!r)throw{code:'finger/alt'};return r};
 return{da,weg,geht,
  async einrichten(mail,pw){const salz=zufall(32),uid=await crypto.subtle.digest('SHA-256',E.encode('vortex:'+mail));
   const c=await navigator.credentials.create({publicKey:{challenge:zufall(32),rp:{name:'VORTEX Ersteller'},user:{id:uid,name:mail,displayName:mail},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'preferred',userVerification:'required'},timeout:60000,extensions:{prf:{eval:{first:salz}}}}});
   const x=c.getClientExtensionResults().prf;if(!x?.enabled&&!x?.results)throw{code:'finger/alt'};
   const roh=x.results?.first||await frage(c.rawId,salz),iv=zufall(12),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await schluessel(roh,salz),E.encode(pw));
   localStorage.setItem(K,JSON.stringify({id:z(c.rawId),mail,salz:z(salz),iv:z(iv),ct:z(ct)}))},
  async holen(){const d=da(),salz=v(d.salz),k=await schluessel(await frage(v(d.id),salz),salz);return{mail:d.mail,pw:new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:v(d.iv)},k,v(d.ct)))}}}})();
