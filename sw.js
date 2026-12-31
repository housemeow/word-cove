
const scope=self.registration.scope;
const prefix="word-cove:"+scope+":";
const name=prefix+"94643e1eff9a";
const local=p=>new URL(p,scope).href;
const files=["CMU-LICENSE.txt","assets/fredoka-latin-600-normal-BEd2Q0bz.woff2","assets/index-CoQ_5VIY.js","assets/index-DwwdsNTt.css","assets/nunito-latin-800-normal-LYciruku.woff2","bay.svg","credits.txt","depths.svg","icon.png","images/thumbs/coffee.jpg","images/thumbs/dolphin.jpg","images/thumbs/grape.jpg","images/thumbs/jasmine.jpg","images/thumbs/peach.jpg","images/thumbs/rose.jpg","images/thumbs/whale.jpg","index.html","manifest.webmanifest","shell.svg","voice-29794e8f34d9.bin","voice-a1e9badeb8f4.bin"].map(local);
const entry=local("index.html");
const matchesBuild=async response=>response && response.ok &&
  (await response.text()).includes('name="word-cove-build" content="1.8.1 · 94643E"');

// Only the pre-updater Word Cove shell has no way to request activation.
// Do not navigate a live game or touch the IndexedDB progress store.
async function legacyShell(){
  if(!self.registration.active) return false;
  for(const key of await caches.keys()){
    if(key===name || !key.startsWith(prefix)) continue;
    const previous=await caches.match(entry,{cacheName:key});
    if(!previous) continue;
    const html=await previous.text();
    if(html.includes("<title>Word Cove · 潮灣單字</title>") &&
       !html.includes('name="word-cove-build"')) return true;
  }
  return false;
}
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(name);
   try{
     await cache.addAll(files.map(url=>new Request(url,{cache:"reload"})));
     if(!await matchesBuild(await cache.match(entry))){
       // An edge cache may still serve the last HTML after sw.js has changed.
       const fresh=await fetch(entry+"?build=94643e1eff9a",{cache:"no-store",redirect:"error"});
       if(!await matchesBuild(fresh.clone())) throw Error("Incomplete release");
       await cache.put(entry,fresh);
     }
   }catch(error){
     await caches.delete(name);
     throw error;
   }
   if(await legacyShell()) await self.skipWaiting();
 })());
});
self.addEventListener("message",event=>{
 if(event.data==="word-cove:activate") event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate",event=>{
 event.waitUntil(Promise.all([
   self.clients.claim(),
   caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k))))
 ]));
});
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET"||!req.url.startsWith(scope))return;
 const url=new URL(req.url);
 const key=url.pathname===new URL(scope).pathname?local("index.html"):req;
 event.respondWith((async()=>{
   const cache=await caches.open(name);
   const hit=await cache.match(key);
   if(hit)return hit;
   const res=await fetch(req);
   if(res.status===200 && !res.redirected && !url.search && !req.headers.has("Range")){
     await cache.put(key,res.clone()).catch(()=>{});
   }
   return res;
 })());
});
