// Spielplan vom SK Rapid für spielplan.json. Läuft zweimal täglich und an Spieltagen abends auf GitHub, ohne Schlüssel oder Passwort.
// Quelle 1: ESPN (Bundesliga, alle fixen Termine und Ergebnisse). Quelle 2: TheSportsDB (nächstes und letztes Spiel, auch Cup und Europacup).
// Fällt eine Quelle aus, bleibt der alte Stand erhalten. Es werden nur Termine und Ergebnisse gespeichert, keine Logos und keine Texte.
import{readFileSync,writeFileSync}from'node:fs';
const warte=ms=>new Promise(r=>setTimeout(r,ms));
const json=async u=>{for(let i=0;i<3;i++){try{const r=await fetch(u,{signal:AbortSignal.timeout(20000),headers:{accept:'application/json'}});if(r.ok)return await r.json();console.log(r.status,u)}catch(e){console.log(e.message,u)}await warte(8000*(i+1))}return null};
const text=s=>String(s??'').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,60);
const NAMEN=[[/^rapid (vienna|wien)$|^sk rapid( wien)?$/i,'SK Rapid'],[/austria (vienna|wien)/i,'Austria Wien'],[/lustenau/i,'Austria Lustenau'],[/salzburg/i,'Red Bull Salzburg'],[/sturm graz/i,'Sturm Graz'],[/tirol/i,'WSG Tirol'],[/hartberg/i,'TSV Hartberg'],[/wolfsberg/i,'Wolfsberger AC'],[/altach/i,'SCR Altach'],[/lask|linzer ask/i,'LASK'],[/grazer ak|^gak/i,'Grazer AK'],[/ried/i,'SV Ried'],[/blau.?wei(ß|ss) linz/i,'Blau-Weiß Linz']];
const name=s=>NAMEN.find(([r])=>r.test(s))?.[1]||text(s);
const WETT=[[/austrian bundesliga/i,'Bundesliga'],[/austrian cup/i,'ÖFB-Cup'],[/conference/i,'Conference League'],[/europa league/i,'Europa League'],[/champions league/i,'Champions League']];
const wett=s=>WETT.find(([r])=>r.test(s))?.[1]||text(s);
const zahl=x=>x===null||x===undefined||x===''||Number.isNaN(+x)?null:+x,min=d=>new Date(d).toISOString().slice(0,16)+'Z';
const neu=[];
for(const q of['?fixture=true','']){const d=await json('https://site.api.espn.com/apis/site/v2/sports/soccer/aut.1/teams/519/schedule'+q);
 for(const e of d?.events||[]){const c=e.competitions?.[0],H=c?.competitors?.find(x=>x.homeAway==='home'),G=c?.competitors?.find(x=>x.homeAway==='away'),s=c?.status?.type||{};if(!H||!G||!e.date)continue;
  const tor=x=>zahl(x.score?.value??x.score?.displayValue??x.score);
  neu.push({z:min(e.date),h:name(H.team.displayName),g:name(G.team.displayName),w:'Bundesliga',o:[text(c.venue?.fullName),text(c.venue?.address?.city)].filter(Boolean).join(', '),th:s.completed?tor(H):null,tg:s.completed?tor(G):null,s:s.completed?'aus':/postpon|cancel/i.test(s.name||'')?'verschoben':e.timeValid===false?'offen':''})}}
const liga=neu.length;
for(const p of['eventsnext','eventslast']){const d=await json('https://www.thesportsdb.com/api/v1/json/123/'+p+'.php?id=134021');
 for(const e of d?.events||d?.results||[]){if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(e.strTimestamp||''))continue;const x={z:e.strTimestamp.slice(0,16)+'Z',h:name(e.strHomeTeam),g:name(e.strAwayTeam),w:wett(e.strLeague),o:text(e.strVenue),th:zahl(e.intHomeScore),tg:zahl(e.intAwayScore),s:e.strPostponed==='yes'?'verschoben':zahl(e.intHomeScore)!==null?'aus':''};
  if(![x.h,x.g].includes('SK Rapid')||(liga&&x.w==='Bundesliga'))continue;neu.push(x)}}
// Tabelle der Bundesliga für den Mitgliederbereich. Nach der Teilung im Frühjahr liefert die Quelle zwei Gruppen.
{const d=await json('https://site.api.espn.com/apis/v2/sports/soccer/aut.1/standings');
 const gruppen=(d?.children||[]).map(g=>{const t=(g.standings?.entries||[]).map(e=>{const w=n=>zahl(e.stats?.find(s=>s.name===n)?.value)??0;return{p:w('rank'),n:name(e.team?.displayName),sp:w('gamesPlayed'),s:w('wins'),u:w('ties'),v:w('losses'),t:w('pointsFor')+':'+w('pointsAgainst'),d:w('pointDifferential'),pk:w('points')}}).sort((a,b)=>a.p-b.p);return{n:/champion/i.test(g.name)?'Meistergruppe':/relegation|qualif/i.test(g.name)?'Qualifikationsgruppe':'',t}}).filter(g=>g.t.length);
 if(gruppen.reduce((n,g)=>n+g.t.length,0)>=10){let alt='';try{alt=JSON.stringify(JSON.parse(readFileSync('tabelle.json','utf8')).gruppen)}catch{}
  if(alt!==JSON.stringify(gruppen)){writeFileSync('tabelle.json',JSON.stringify({at:new Date().toISOString(),gruppen},null,1)+'\n');console.log('Tabelle neu')}}else console.log('Keine Tabelle, alter Stand bleibt')}
if(!neu.length){console.log('Keine Quelle erreichbar, alter Spielplan bleibt.');process.exit(0)}
const jetzt=new Date(),j=jetzt.getUTCFullYear()-(jetzt.getUTCMonth()<6?1:0),start=new Date(j+'-07-01');
let alt={stand:'',spiele:[]};try{alt=JSON.parse(readFileSync('spielplan.json','utf8'))}catch{}
// Gleiches Spiel = gleicher Bewerb, gleiche Mannschaften, höchstens 20 Tage auseinander (verlegte Termine ersetzen den alten)
const m=[];for(const x of[...neu,...alt.spiele]){if(new Date(x.z)<start)continue;if(!m.some(y=>y.w===x.w&&y.h===x.h&&y.g===x.g&&Math.abs(new Date(y.z)-new Date(x.z))<20*864e5))m.push(x)}
m.sort((a,b)=>a.z<b.z?-1:1);const gleich=JSON.stringify(alt.spiele)===JSON.stringify(m);
const stand=gleich&&Date.now()-new Date(alt.stand)<5*864e5?alt.stand:jetzt.toISOString().slice(0,10);
writeFileSync('spielplan.json',JSON.stringify({stand,spiele:m},null,1)+'\n');console.log(m.length+' Spiele, davon '+m.filter(x=>x.s!=='aus').length+' noch offen');
// Dieselben Termine als Kalender zum Abonnieren
const Z=d=>new Date(d).toISOString().replace(/[-:]|\.\d+/g,''),sauber=t=>t.replace(/[\\;,]/g,x=>'\\'+x),falte=z=>{const o=[];let t='';for(const c of z){if(Buffer.byteLength(t+c)>72){o.push(t);t=' '}t+=c}o.push(t);return o.join('\r\n')};
const kal=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//VORTEX Fanclub//Spielplan//DE','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:SK Rapid Spiele (VORTEX)','REFRESH-INTERVAL;VALUE=DURATION:PT12H','X-PUBLISHED-TTL:PT12H'];
for(const x of m){const id=(x.w+x.h+x.g+(new Date(x.z).getUTCMonth()<6?'f':'h')+j).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
 kal.push('BEGIN:VEVENT','UID:'+id+'@vortex','DTSTAMP:'+Z(stand),'DTSTART:'+Z(x.z),'DTEND:'+Z(new Date(x.z).getTime()+66e5),'SUMMARY:'+sauber(x.h+' – '+x.g+(x.th!==null?' '+x.th+':'+x.tg:'')),...(x.o?['LOCATION:'+sauber(x.o)]:[]),'DESCRIPTION:'+sauber(x.w+(x.s==='offen'?' (Uhrzeit noch offen)':'')),'STATUS:'+(x.s==='verschoben'?'CANCELLED':x.s==='offen'?'TENTATIVE':'CONFIRMED'),'END:VEVENT')}
kal.push('END:VCALENDAR');writeFileSync('rapid-spielplan.ics',kal.map(falte).join('\r\n')+'\r\n');
