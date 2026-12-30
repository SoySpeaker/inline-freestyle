// Guarda la última versión vista para que la app se abra también sin conexión.
// Siempre intenta primero la red, así los resultados nuevos llegan solos.
const CACHE='if-5b33a4ecc7';
const FILES=['./','manifest.webmanifest','icono-192.png','icono-512.png','icono-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('if-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const key=r.mode==='navigate'?'./':r;
 const net=fetch(r,{cache:'no-cache'}).then(res=>{
  if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)))}
  return res});
 const saved=()=>caches.match(key);
 const slow=new Promise(ok=>setTimeout(ok,5000)).then(saved).then(x=>x||net);
 e.respondWith(Promise.race([net,slow]).catch(()=>saved().then(x=>x||Response.error())));
});
