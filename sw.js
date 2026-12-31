const version="gz-hub-6bcd5f8443b7ec66";
const shell=["accessories.html","aegis/","atlas/","cart.html","center/","checkout.html","compare.html","consoles.html","contact.html","css/base.css","css/components.css","css/hub.css","css/layout.css","css/pages.css","deals.html","echo/","eclipse/","games.html","gamezone/","images/icon-192.png","images/icon-512.png","images/logo.svg","images/was.svg","index.html","index/","js/account.js","js/app.js","js/compare-engine.js","js/core.js","js/data/benchmarks.js","js/data/products-accessories.js","js/data/products-consoles.js","js/data/products-displays.js","js/data/products-games.js","js/data/products-pc.js","js/data/specs.js","js/data/taxonomy.js","js/i18n.js","js/pages/achievements.js","js/pages/appearance.js","js/pages/catalog.js","js/pages/compare.js","js/pages/home.js","js/pages/hub.js","js/pages/live.js","js/pages/manage.js","js/pages/product.js","js/pages/shop.js","js/pages/standard.js","js/pulse.js","js/recommend.js","js/registry.js","js/releases.js","js/ui.js","lingua/","manifest.webmanifest","nawa/","product.html","pulse/"];
self.addEventListener("install",event=>event.waitUntil(
  caches.open(version).then(c=>c.addAll(shell.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})))).then(()=>self.skipWaiting())
));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  const scope=self.registration.scope;
  const legacy=["gz-hub-31eafa735e9f79c2","gz-hub-57c8b2f126ed1304"];
  let bridge=false;
  for(const key of await caches.keys()){
    if(!key.startsWith("gz-hub-")||key===version)continue;
    const old=await caches.open(key);
    if(!await old.match(scope+"index.html"))continue;
    if(legacy.includes(key))bridge=true;
    await caches.delete(key);
  }
  await self.clients.claim();
  // Older launchers cannot react to controllerchange. Bridge just the bare launcher.
  // Do not block activation on a navigation which itself needs this worker.
  if(bridge)for(const tab of await self.clients.matchAll({type:"window"})){
    if([scope,scope+"index.html",scope+"?view=home",scope+"index.html?view=home"].includes(tab.url))
      tab.navigate(tab.url).catch(()=>{});
  }
})()));
self.addEventListener("fetch",event=>{
  const req=event.request,scope=self.registration.scope;
  if(req.method!=="GET"||!req.url.startsWith(scope))return;
  const path=req.url.slice(scope.length).split("?")[0]||"index.html";
  if(shell.includes(path)){
    event.respondWith(caches.open(version).then(async c=>(await c.match(scope+path))||fetch(req)));
  }else if(/^images\/products\/[a-z0-9-]+\.webp$/.test(path)){
    event.respondWith((async()=>{
      const c=await caches.open(version), key=scope+path;
      const saved=await c.match(key);
      if(saved)return saved;
      try{
        const r=await fetch(key);
        if(r.ok&&!r.redirected)await c.put(key,r.clone());
        return r;
      }catch{return c.match(scope+"images/logo.svg")}
    })());
  }
});
