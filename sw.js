const C='estante-v12',LOCAL=['./','index.html','nuvem.js','conteudo.js','catalogo.js','detalhes.js','manifest.webmanifest','icon-192.png','icon-512.png'];
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js','https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js','https://cdn.jsdelivr.net/npm/epubjs@0.3.93/dist/epub.min.js',...['app','auth','firestore'].map(m=>`https://www.gstatic.com/firebasejs/13.5.1/firebase-${m}-compat.js`)];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(async c=>{await c.addAll(LOCAL);await Promise.allSettled(LIBS.map(u=>c.add(u)))}));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('estante-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=e.request.url;
if(LIBS.includes(u))return e.respondWith(caches.match(u).then(r=>r||fetch(e.request)));
if(new URL(u).origin!==location.origin)return;
if(u.includes('/livros/'))return e.respondWith(caches.open('livros-v1').then(async c=>{const g=await c.match(e.request);if(g)return g;const r=await fetch(e.request);if(r.status===200)c.put(e.request,r.clone());return r}));
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
