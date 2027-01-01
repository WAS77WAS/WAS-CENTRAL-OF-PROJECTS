const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs')
let previous=true
const root='/WAS-CENTRAL-OF-PROJECTS/'
const server=http.createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 const legacy=path.startsWith('/GameZone/')
 const name=path.slice(legacy?10:root.length)+(path.endsWith('/')?'index.html':'')
 const file=(legacy?'legacy/GameZone/':previous?'':'_site/')+name
 if(!/^[\w./-]+$/.test(name)||name.includes('..')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',({html:'text/html;charset=utf-8',js:'application/javascript',webmanifest:'application/manifest+json',png:'image/png',css:'text/css'})[file.split('.').pop()]||'application/octet-stream')
 res.end(fs.readFileSync(file))
})
server.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
  const base='http://127.0.0.1:'+server.address().port
  const opts=process.env.CHANNEL?{channel:process.env.CHANNEL}:{executablePath:process.env.CHROME}
  const c=browser=await chromium.launchPersistentContext('',{...opts,locale:'ar',viewport:{width:375,height:844}})
  await c.route('https://**/*',r=>r.request().url().endsWith('/account/catalog')?r.fulfill({json:[]}):r.abort())
  await c.addInitScript(()=>addEventListener('beforeinstallprompt',e=>{e.preventDefault();e.stopImmediatePropagation()},true))
  const pages=[]
  for(const path of [root,'/GameZone/']){
   const p=await c.newPage();pages.push(p)
   await p.goto(base+path);await p.waitForSelector('.hero2',{timeout:60000})
   await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
   await p.reload();await p.waitForSelector('.hero2');console.log('previous',path);await p.evaluate(()=>localStorage.setItem('gz.projects','["study"]'))
  }
  previous=false
  for(const p of pages){
   await p.bringToFront();await p.evaluate(async()=>{await (await navigator.serviceWorker.ready).update()}).catch(()=>{})
   await p.waitForSelector('#support',{timeout:16000});console.log('updated',p.url())
   await p.waitForFunction(()=>document.querySelector('#list p'),null,{timeout:6000})
   assert(!/Echo|Nawa|Nevo|Enjoy|Projects Hub/.test(await p.innerText('body')))
   assert.equal(await p.evaluate(()=>localStorage.getItem('gz.projects')),'["study"]')
   const cdp=await c.newCDPSession(p)
   assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors,[])
   await p.click('summary');await p.click('#install')
   await p.waitForSelector('#help:not(:empty)')
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  for(const f of ['api/atlas.json','was-project.json','games.html','js/registry.js','api/v1/manifest.json','echo/index.html'])assert.equal((await c.request.get(base+root+f)).status(),404)
  await c.setOffline(true)
  for(const p of pages){await p.reload();await p.waitForSelector('#support')}
  console.log('PASS both scopes, previous data, hidden routes, no unpublished products, PWA and offline')
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser?.close();server.close()}
})
