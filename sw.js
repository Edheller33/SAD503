const C='sad503-v3'; // sube el número en cada actualización de index.html
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./bienvenida.m4a','./fundamentacion.html','./procesos.html','./escudo.html','./escudo.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(ASSETS.map(a=>c.add(a)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// El <audio> pide rangos (Range). Responder 200 completo a una petición Range puede cortar la reproducción: se devuelve 206.
async function ranged(req,res){const m=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range')||'');if(!m)return res;const b=await res.blob(),s=+m[1],e=m[2]?Math.min(+m[2],b.size-1):b.size-1;
 return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mp4','Content-Range':`bytes ${s}-${e}/${b.size}`,'Content-Length':String(e-s+1),'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
 e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r?(q.headers.has('range')?ranged(q,r):r):fetch(q).then(res=>{if(res.status===200&&new URL(q.url).origin===location.origin){const cp=res.clone();caches.open(C).then(c=>c.put(q,cp)).catch(()=>{})}return res}).catch(()=>caches.match('./index.html'))))});
