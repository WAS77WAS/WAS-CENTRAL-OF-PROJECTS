const {chromium}=require(process.env.PLAYWRIGHT_PATH||"playwright-core");
const fs=require("node:fs"),http=require("node:http"),assert=require("node:assert/strict");
const previous=process.argv[2];
assert(previous,"Pass an exported pre-rename checkout");
const old="/GameZone/", current="/WAS-CENTRAL-OF-PROJECTS/";
const version=fs.readFileSync("sw.js","utf8").match(/const version="([^"]+)"/)[1];
for(const file of ["manifest.webmanifest",previous+"/manifest.webmanifest","legacy/GameZone/manifest.webmanifest"]){
 const m=JSON.parse(fs.readFileSync(file));
 for(const key of ["id","start_url","scope"])assert.equal(m[key],"./",file+" "+key);
}
// Simulate another release without ever modifying the legacy loader.
const nextApp=fs.readFileSync("js/app.js","utf8").replaceAll("\r\n","\n")+"\nwindow.followup=true;";
const hash=require("node:crypto").createHash("sha256").update(nextApp).digest("hex");
const nextWorker=fs.readFileSync("sw.js","utf8").replace(version,version+"-followup")
 .replace(/"js\/app\.js":"[a-f0-9]+"/,'"js/app.js":"'+hash+'"');
let phase="old";
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,"http://localhost").pathname;
 const legacy=url.startsWith(old);
 if(!legacy&&!url.startsWith(current))return res.writeHead(404).end();
 const key=url.slice((legacy?old:current).length)+(url.endsWith("/")?"index.html":"");
 const file=(legacy?(phase==="old"?previous:"legacy/GameZone"):".")+"/"+key;
 if(!/^[\w/-]+\.[a-z]+$/.test(key)||!fs.existsSync(file))return res.writeHead(404).end();
 const type={js:"application/javascript",css:"text/css",json:"application/json",webmanifest:"application/manifest+json",html:"text/html",svg:"image/svg+xml",png:"image/png",webp:"image/webp"}[key.split(".").pop()];
 res.setHeader("Content-Type",type+";charset=utf-8");
 res.setHeader("Cache-Control","no-store");
 if(!legacy&&phase==="followup"){
   if(key==="js/app.js")return res.end(nextApp);
   if(key==="sw.js")return res.end(nextWorker);
 }
 res.end(phase==="broken"&&!legacy&&key==="js/app.js"?"/* mismatched */":fs.readFileSync(file));
});
server.listen(0,"127.0.0.1",async()=>{
 const host="http://127.0.0.1:"+server.address().port;
 const options=process.env.CHANNEL?{channel:process.env.CHANNEL}:{executablePath:process.env.CHROME};
 let browser;
 try{
 browser=await chromium.launch(options);
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await c.route("https://**/*",r=>r.abort());
 const p=await c.newPage();
 p.setDefaultTimeout(23000);
 const open=async(path)=>{await p.goto(host+path);await p.waitForFunction(()=>!!navigator.serviceWorker.controller)};
 await open(old);
 await p.click("[data-pin=study]");await p.click("[data-act=lang]");
 await p.evaluate(()=>{localStorage.setItem("gz.theme",JSON.stringify("light"));localStorage.setItem("gz.wasVault1",JSON.stringify({test:"keep-ciphertext"}));localStorage.setItem("gz.muted",'["release"]')});
 await p.goto(host+old+"product.html?id=game-elden-ring");
 await p.click(".buybox [data-act=add]");
 await open(old);
 const stored=await p.evaluate(()=>Object.fromEntries(["gz.lang","gz.theme","gz.projects","gz.wasVault1","gz.cart","gz.muted"].map(k=>[k,localStorage.getItem(k)])));
 const other=await c.newPage();
 await other.goto(host+old+"contact.html");
 await other.fill("#fullname","Test Draft");
 phase="broken";
 await p.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready;
   await reg.update();
   const w=reg.installing;
   if(w)await new Promise(resolve=>{w.onstatechange=()=>{if(["redundant","activated"].includes(w.state))resolve()}});
 });
 assert.equal(await p.locator(".hero2").count(),0);
 assert(!(await p.evaluate(()=>caches.keys())).some(k=>k.startsWith("was-pulse:")));
 phase="new";
 await p.goto(host+old);
 await p.waitForSelector(".hero2");
 assert.equal(await other.inputValue("#fullname"),"Test Draft");
 assert.equal(await p.innerText(".project:first-child h3"),"Echo");
 assert.equal(await p.getAttribute("html","data-theme"),"light");
 assert.equal(await p.evaluate(()=>GZ.cartCount()),1);
 assert.equal(await p.getAttribute("[data-pin=study]","aria-pressed"),"true");
 for(const [key,value] of Object.entries(stored))assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),value);
 await open(current);
 await p.waitForSelector(".hero2");
 const keys=await p.evaluate(()=>caches.keys());
 for(const path of [old,current])assert(keys.includes("was-pulse:"+host+path+version));
 phase="followup";
 for(const path of [old,current]){
   await p.goto(host+path);
   await p.waitForFunction(()=>window.followup===true);
   assert((await p.evaluate(()=>caches.keys())).includes("was-pulse:"+host+path+version+"-followup"));
   assert.equal(await other.inputValue("#fullname"),"Test Draft");
 }
 await c.setOffline(true);
 for(const path of [old,current]){
   await open(path);await p.waitForSelector(".hero2");
   assert.equal(await p.getAttribute("html","lang"),"ar");
   assert.equal(await p.evaluate(()=>GZ.cartCount()),1);
   assert.equal(await p.evaluate(()=>navigator.serviceWorker.controller.scriptURL),host+path+"sw.js");
 }
 console.log("PASS pre-rename update, rejected corrupt shell, concurrent draft, settings, cart, vault, automatic second release via unchanged loader, offline launch and separate caches");
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
});
