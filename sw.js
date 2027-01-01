// Tiene l'app sul telefono: si apre anche senza internet.
// A ogni modifica aumentare il numero qui e in VER dentro index.html: devono essere uguali.
const VERSIONE='scheda-6',FILE=['./','esercizi.js','manifest.webmanifest'];
// File pesanti che cambiano di rado: si scaricano una volta sola. Se uno cambia (anche disegni.js), aumentare il numero di FISSI.
const FISSI='schedafissi-1',PESANTI=['disegni.js','pdf.js','pdf.worker.js','font.css','icona.png','icona-512.png'];
async function scarica(f,v){const r=await fetch(f+'?v='+v,{cache:'reload'});if(!r.ok)throw new Error(f);return r}
async function installa(){
  const nuovi=await Promise.all(FILE.map(async f=>[f,await scarica(f,VERSIONE)]));
  // se la pagina pubblicata e' ancora quella vecchia non installa: riprova alla prossima apertura
  if(!(await nuovi[0][1].clone().text()).includes("VER='"+VERSIONE+"'"))throw new Error('pagina non ancora aggiornata');
  const p=await caches.open(FISSI);await Promise.all(PESANTI.map(async f=>{if(!await p.match(f))await p.put(f,await scarica(f,FISSI))}));
  const c=await caches.open(VERSIONE);await Promise.all(nuovi.map(([f,r])=>c.put(f,r)));await skipWaiting()}
addEventListener('install',e=>e.waitUntil(installa()));
// tocca solo le proprie copie: sullo stesso indirizzo c'e' anche Reste
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^scheda(fissi)?-/.test(x)&&x!==VERSIONE&&x!==FISSI).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{const q=e.request.mode==='navigate'?'./':e.request,o={ignoreSearch:true};
    return(await(await caches.open(VERSIONE)).match(q,o))||(await(await caches.open(FISSI)).match(q,o))||(new URL(e.request.url).pathname.includes('/ocr/')?fetch(e.request).then(async r=>{if(r.ok)await(await caches.open(FISSI)).put(e.request,r.clone());return r}):fetch(e.request))})())});
