// Spielplan vom SK Rapid aus der freien Datenbank TheSportsDB (öffentlicher Gratis-Zugang, kein eigener Schlüssel nötig)
import{readFileSync,writeFileSync}from'node:fs';
const API='https://www.thesportsdb.com/api/v1/json/123/',RAPID='134021',LIGA='4621',warte=ms=>new Promise(r=>setTimeout(r,ms));
const hole=async p=>{for(let i=0;i<4;i++){try{const r=await fetch(API+p,{signal:AbortSignal.timeout(20000)});if(r.ok)return(await r.json()).events||[]}catch{}await warte(20000*(i+1))}throw Error('Keine Antwort: '+p)};
const NAME={'Rapid Vienna':'SK Rapid','Austria Vienna':'Austria Wien','SCR Altach':'SCR Altach','Red Bull Salzburg':'Red Bull Salzburg','Wolfsberger AC':'Wolfsberger AC'};
const text=s=>String(s||'').replace(/[<>\u0000-\u001f]/g,'').slice(0,60),name=s=>NAME[s]||text(s);
const WETT={'Austrian Bundesliga':'Bundesliga','Austrian Cup':'ÖFB-Cup','UEFA Conference League':'Conference League','UEFA Europa League':'Europa League','UEFA Champions League':'Champions League'};
const zahl=x=>x===null||x===''||x===undefined?null:+x;
const jetzt=new Date(),j=jetzt.getUTCFullYear()-(jetzt.getUTCMonth()<6?1:0),saison=j+'-'+(j+1),alle=new Map();
for(const[p]of[['eventsnext.php?id='+RAPID],['eventslast.php?id='+RAPID]])for(const e of await hole(p))alle.set(e.idEvent,e);
for(let r=1;r<=32;r++){await warte(2600);const l=await hole('eventsround.php?id='+LIGA+'&r='+r+'&s='+saison);for(const e of l)alle.set(e.idEvent,e)}
const neu=[...alle.values()].filter(e=>e.idHomeTeam===RAPID||e.idAwayTeam===RAPID).filter(e=>/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(e.strTimestamp||'')).map(e=>({id:String(e.idEvent),z:e.strTimestamp.slice(0,16)+'Z',h:name(e.strHomeTeam),g:name(e.strAwayTeam),w:WETT[e.strLeague]||text(e.strLeague),r:zahl(e.intRound)||null,o:text(e.strVenue),th:zahl(e.intHomeScore),tg:zahl(e.intAwayScore),s:e.strPostponed==='yes'?'verschoben':/^(FT|AET|PEN|Match Finished)$/i.test(e.strStatus||'')?'aus':''}));
if(!neu.length)throw Error('Keine Spiele gefunden, alter Spielplan bleibt');
// Spiele aus früheren Läufen behalten, die heute nicht geliefert wurden (zum Beispiel Cup und Europacup)
let alt=[];try{alt=JSON.parse(readFileSync('spielplan.json','utf8')).spiele}catch{}
const m=new Map(alt.filter(x=>new Date(x.z)>new Date(j+'-06-30')).map(x=>[x.id,x]));for(const x of neu)m.set(x.id,x);
const spiele=[...m.values()].sort((a,b)=>a.z<b.z?-1:1);
const gleich=JSON.stringify(alt)===JSON.stringify(spiele);let stand=jetzt.toISOString().slice(0,10);if(gleich)try{const s=JSON.parse(readFileSync('spielplan.json','utf8')).stand;if(Date.now()-new Date(s)<6048e5)stand=s}catch{}
writeFileSync('spielplan.json',JSON.stringify({stand,quelle:'TheSportsDB',spiele},null,1)+'\n');console.log(spiele.length+' Spiele, Saison '+saison);
