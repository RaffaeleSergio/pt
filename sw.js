// Tiene l'app sul telefono: si apre anche senza internet.
// A ogni modifica aumentare il numero qui e in VER dentro index.html: devono essere uguali.
const VERSIONE='scheda-1',FILE=['./','esercizi.js','disegni.js','font.css','manifest.webmanifest','icona.png','icona-512.png'];
async function scarica(f){const r=await fetch(f+'?v='+VERSIONE,{cache:'reload'});if(!r.ok)throw new Error(f);return r}
async function installa(){
  const nuovi=await Promise.all(FILE.map(async f=>[f,await scarica(f)]));
  // se la pagina pubblicata e' ancora quella vecchia non installa: riprova alla prossima apertura
  if(!(await nuovi[0][1].clone().text()).includes("VER='"+VERSIONE+"'"))throw new Error('pagina non ancora aggiornata');
  const c=await caches.open(VERSIONE);await Promise.all(nuovi.map(([f,r])=>c.put(f,r)));await skipWaiting()}
addEventListener('install',e=>e.waitUntil(installa()));
// tocca solo le proprie copie: sullo stesso indirizzo c'e' anche Reste
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^scheda-/.test(x)&&x!==VERSIONE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>(await(await caches.open(VERSIONE)).match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}))||fetch(e.request))())});
