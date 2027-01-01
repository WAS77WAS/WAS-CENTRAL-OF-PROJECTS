const {chromium}=require(process.env.PLAYWRIGHT_PATH||"playwright-core");
const http=require("node:http"),fs=require("node:fs"),assert=require("node:assert/strict");
const server=http.createServer((req,res)=>{
 let path=new URL(req.url,"http://localhost").pathname.slice(1)||"index.html";
 if(/^[a-z0-9-]+\/$/.test(path)&&fs.existsSync(path+"index.html")){res.setHeader("content-type","text/html;charset=utf-8");res.end(fs.readFileSync(path+"index.html"));return}
 if(!/^(?:[\w-]+\.(html|webmanifest|js|json)|(?:css|js|images|api)\/[\w/-]+\.(?:js|json|css|png|svg|webp))$/.test(path)||!fs.existsSync(path)){res.writeHead(404).end();return}
 res.setHeader("content-type",({html:"text/html;charset=utf-8",css:"text/css",js:"text/javascript",svg:"image/svg+xml",json:"application/json",webmanifest:"application/manifest+json",png:"image/png",webp:"image/webp"})[path.split(".").pop()]);
 res.end(fs.readFileSync(path));
});
server.listen(0,"127.0.0.1",async()=>{
 let b;
 try{
 b=await chromium.launchPersistentContext("",{channel:process.env.CHANNEL||undefined});
 const base="http://127.0.0.1:"+server.address().port+"/";
 const p=await b.newPage();
 p.setDefaultTimeout(15000);
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 const paths=new Set(); const visit=async path=>{
   await p.goto(base+path);
   await p.locator("main h1").first().waitFor();
   const hrefs=await p.locator("a[href]").evaluateAll(links=>links.map(a=>a.href));
   for(const href of hrefs){
     const target=new URL(href);
     if(target.origin===new URL(base).origin)paths.add(target.pathname.slice(1)||"index.html");
     else if(!["https:","mailto:","tel:"].includes(target.protocol))errors.push(href);
   }
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(overflow>1)errors.push(path+" overflow "+overflow);
 };
 await visit("");
 console.log("Local first load ms",await p.evaluate(()=>performance.getEntriesByType("navigation")[0].loadEventEnd));
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const cdp=await p.context().newCDPSession(p);
 assert.deepEqual((await cdp.send("Page.getInstallabilityErrors")).installabilityErrors,[]);
 const ids=await p.evaluate(()=>GZ.projects.map(x=>x.id));
 assert(ids.length>=7);
 const slugs=await p.evaluate(()=>GZ.projects.map(x=>x.slug));
 assert.equal(slugs[0],"echo");
 assert.equal(await p.getAttribute("[data-launch=study]","href"),"https://nawa-account-pilot.was77was.workers.dev/pulse.html?mode=auto");
 assert.equal(await p.locator("[data-launch=shield],[data-launch=cinema],[data-launch=editor]").count(),0);
 await p.click('a[href="?view=downloads&project=echo"]');
 await p.waitForLoadState("load");
 await p.setInputFiles("#echoLink",{name:"fake.json",mimeType:"application/json",buffer:Buffer.from('{"url":"https://example.com/"}')});
 await p.waitForFunction(()=>document.querySelector("#echoFiles")?.textContent.length>0);
 assert.equal(await p.locator("#echoFiles a").count(),0);
 await visit("");
 assert.equal(JSON.parse(fs.readFileSync("manifest.webmanifest")).short_name,"WAS");
 await visit("?project=nevo");
 await p.waitForSelector("article.panel details");
 assert.equal(await p.locator("article.panel details").count(),13);
 assert.equal(await p.locator("[data-launch=nevo]").count(),0);
 for(const slug of slugs){
   const html=fs.readFileSync(slug+"/index.html","utf8");
   assert(html.includes(slug==="pulse"?"?view=updates":"?project="+slug));
   await visit("?project="+slug);
 }
 await visit("");
 await p.click("[data-launch=pulse]");
 await p.waitForSelector("#check");
 await visit("");
 assert.deepEqual(await p.evaluate(()=>GZ.read("wasRecent")),["pulse"]);
 await p.click("#clearRecent");
 assert.deepEqual(await p.evaluate(()=>GZ.read("wasRecent")),[]);
 await visit("?view=achievements");
 const phrase="test-browser-only", marker="synthetic check <b>";
 await p.fill("#pass",phrase);await p.fill("#again",phrase);await p.click("#unlock");
 await p.fill("#achievement",marker);
 await p.click("#addRecord");
 await p.waitForSelector("#records article");
 assert.equal(await p.evaluate(x=>JSON.stringify(localStorage).includes(x),marker),false);
 assert.equal(await p.evaluate(x=>JSON.stringify(localStorage).includes(x),phrase),false);
 await p.click("#lock");
 assert.equal(await p.locator("#records article").count(),0);
 await p.fill("#pass","invalid-password");await p.click("#unlock");
 await p.waitForSelector("#vault output:not(:empty)");
 assert.equal(await p.isVisible("#privateLog"),false);
 await p.fill("#pass",phrase);await p.click("#unlock");
 await p.waitForSelector("#records article");
 assert.equal(await p.innerText("#records h3"),marker);
 assert.equal(await p.locator("#records b").count(),0);
 console.log("WAS aliases, activity, encrypted private log and wrong passphrase passed");
 await visit("?view=settings");
 await p.selectOption("#appearance","system");
 for(const colorScheme of ["light","dark"]){
  await p.emulateMedia({colorScheme});
  await p.waitForFunction(t=>document.documentElement.dataset.theme===t,colorScheme);
  await visit("?view=settings");
  assert.equal(await p.inputValue("#appearance"),"system");
  for(const page of fs.readdirSync(".").filter(f=>f.endsWith(".html"))){
    await visit(page==="product.html"?page+"?id=game-elden-ring":page);
    assert.equal(await p.getAttribute("html","data-theme"),colorScheme);
  }
  for(const slug of slugs)await visit("?project="+slug);
 }
 await visit("?view=settings");await p.selectOption("#appearance","dark");
 await visit("?project=echo");await p.click('[data-fold="1"]');
 assert.equal(await p.locator("#sections details:not([open])").count(),0);
 await p.click('[data-fold="0"]');
 assert.equal(await p.locator("#sections details[open]").count(),0);
 await p.selectOption("#topic","task");
 assert.equal(await p.locator("#sections>details:visible").count(),4);
 await p.fill("#inside","zzz");
 assert.equal(await p.locator("#sections>details:visible").count(),0);
 await visit("?view=projects");
 await p.selectOption("#which","translator");await p.selectOption("#kind2","release");
 assert((await p.locator(".event:visible").count())>=16);
 await p.fill("#day","2001-01-01");assert.equal(await p.locator(".event:visible").count(),0);
 await visit("");
 assert.equal(await p.innerText(".project:first-child h3"),"Echo");
 await p.route("https://api.github.com/repos/**/releases/tags/*",route=>route.fulfill({status:403,body:"{}"}));
 await p.click("[data-launch=translator]");
 await p.waitForSelector(".entry [data-asset]");
 assert.equal(await p.locator(".entry [data-asset] a").count(),0);
 await p.route("https://api.github.com/repos/**/releases/tags/*",route=>{
   const row=require("../api/v1/manifest.json").releases.find(r=>route.request().url().endsWith("/v"+r.version));
   return route.fulfill({json:{tag_name:"v"+row.version,assets:row.files.map(f=>({state:"uploaded",name:f.name,size:f.size,digest:"sha256:"+f.sha256,browser_download_url:f.url}))}});
 });
 await p.reload();
 await p.waitForSelector(".entry a.action");
 assert.match(await p.getAttribute(".entry a.action","href"),/Setup.exe$/);
 console.log("Appearance, details, timeline, order and installer choice passed");
 for(const width of [1366,768,375]){
   await p.setViewportSize({width,height:850});
   for(const lang of ["en","ar"]){
     await visit("");
     if(await p.locator("html").getAttribute("lang")!==lang)await p.click("[data-act=lang]");
     assert.equal(await p.locator("html").getAttribute("dir"),lang==="ar"?"rtl":"ltr");
     if(process.env.CAPTURE&&width!==768)await p.screenshot({path:process.env.CAPTURE+"/"+width+"-"+lang+".png"});
     for(const route of [...ids.map(x=>"?project="+x),...["projects","settings","achievements","support","notices","account","updates","downloads"].map(x=>"?view="+x),"?gaming","games.html","compare.html","?q=Elden","?q=translator"]){
       await visit(route);
     }
   }
   console.log("Checked",width);
 }
 await visit("");
 for(const f of fs.readdirSync(".").filter(x=>x.endsWith(".html")))await visit(f==="product.html"?f+"?id=game-elden-ring":f);
 for(const path of paths)assert(fs.existsSync(path),path);
 await visit("?project=missing");
 assert.equal(await p.locator(".project").count(),0);
 await visit("");
 await p.fill("#global","Elden");
 await p.press("#global","Enter");
 await p.waitForSelector("#search");
 assert.match(await p.innerText("main h1"),/Elden/);
 await visit("");
 await p.click("[data-pin=study]");
 await p.click("[data-act=theme]");
 await visit("?view=notices");
 await p.uncheck("[data-kind=release]");
 await visit("?view=updates");
 await p.click("#check"); await p.waitForSelector("#result p"); assert.equal(await p.locator("#result code").count(),0); await p.selectOption("#channel","beta");
 await p.fill("#installed","0.2.0-beta.15");
 await p.click("#check");
 await p.waitForSelector("#result code");
 await p.waitForSelector("#result a");
 assert.equal(await p.locator("#result a").count(),3);
 console.log(await p.innerText("#result p:first-child"));
 await visit("games.html");
 await p.click(".filters-open"); await p.fill("#f-query","Elden");
 await p.waitForFunction(()=>document.querySelectorAll("main article").length===1);
 await visit("product.html?id=game-elden-ring");
 await p.click(".buybox [data-act=add]");
 await p.context().setOffline(true);
 await visit("");
 assert.equal(await p.getAttribute("[data-pin=study]","aria-pressed"),"true");
 assert.equal(await p.locator("html").getAttribute("data-theme"),"light");
 await visit("?view=notices");
 assert.equal(await p.isChecked("[data-kind=release]"),false);
 await visit("cart.html");
 assert.equal(await p.evaluate(()=>GZ.cartCount()),1);
 await visit("?view=downloads");
 await visit("?view=support");
 await p.fill(".services textarea","test");
 await p.click(".services button");
 await p.waitForFunction(()=>document.querySelector(".services pre")?.textContent);
 const report=JSON.parse(await p.textContent(".services pre"));
 assert.equal(report.issue,"test");
 assert(!report.events&&!report.email&&!report.token);
 await visit("?view=account");
 assert(await p.locator("#wasProfile button").first().isVisible());
 await visit("?view=updates");
 await p.waitForSelector("#availability");
 await visit("?gaming");
 for(const slug of slugs){
   await p.goto(base+slug+"/");
   await p.waitForURL("**/?"+(slug==="pulse"?"view=updates":"project="+slug));
   await p.waitForSelector("main h1");
 }
 assert.deepEqual([...new Set(errors)],[]);
 console.log("Hub navigation, update comparison, search, filter, offline cart and preferences passed");
 }catch(e){console.error(e);process.exitCode=1}finally{await b?.close();server.close()}
});
