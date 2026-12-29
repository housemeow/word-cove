
const scope=self.registration.scope;
const prefix="word-cove:"+scope+":";
const name=prefix+"f540000c3a1f";
const local=p=>new URL(p,scope).href;
const files=["CMU-LICENSE.txt","assets/fredoka-latin-600-normal-BEd2Q0bz.woff2","assets/index-BeFoqT-B.js","assets/index-DaELDDJO.css","assets/nunito-latin-800-normal-LYciruku.woff2","bay.svg","credits.txt","depths.svg","icon.png","images/thumbs/coffee.jpg","images/thumbs/dolphin.jpg","images/thumbs/grape.jpg","images/thumbs/jasmine.jpg","images/thumbs/peach.jpg","images/thumbs/rose.jpg","images/thumbs/whale.jpg","index.html","manifest.webmanifest","shell.svg"].map(local);
self.addEventListener("install", event=>{
 event.waitUntil(caches.open(name).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:"reload"})))));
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
