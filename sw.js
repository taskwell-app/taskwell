const V='tw-4dcd99373a';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='tw-fonts'&&k!=='tw-inbox').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Share menu: text and links open the Add card; a Taskwell sync file is kept for the page to merge.
async function shareIn(req){const f=await req.formData(),q=new URLSearchParams();
 const file=f.get('file');if(file&&typeof file!=='string'&&file.size){const c=await caches.open('tw-inbox');await c.put('./inbox/'+Date.now(),new Response(await file.text()));q.set('synced','1')}
 else for(const k of ['title','text','url']){const v=f.get(k);if(v)q.set(k,v)}
 return Response.redirect('./'+(q.toString()?'?'+q:''),303)}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/share')){e.respondWith(shareIn(e.request).catch(()=>Response.redirect('./',303)));return}
 if(e.request.method!=='GET')return;
 if(u.origin===location.origin){ // app files: network first so updates arrive, cache when offline
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));return}
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open('tw-fonts').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{c.put(e.request,n.clone());return n}))));}
});
