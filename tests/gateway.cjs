const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs')
const {execFileSync}=require('node:child_process'),path=require('node:path')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'was-upgrade-'))
const root='/WAS-CENTRAL-OF-PROJECTS/'
const old=process.env.PREVIOUS_SHA||'6fa6a87cf80471c685426d0486a9333d1f511751'
assert.match(old,/^[a-f0-9]{40}$/)
for(const file of ['tools/package-public.mjs','tools/worker.txt','public-gateway/index.html','public-gateway/portal.js','manifest.webmanifest','images/icon-192.png','images/icon-512.png','images/was.svg','js/ui.js','js/pages/hub.js','js/pages/appearance.js','js/pages/achievements.js',...['base','layout','components','pages','hub'].map(n=>'css/'+n+'.css')]){
 fs.mkdirSync(path.join(dir,path.dirname(file)),{recursive:true})
 fs.writeFileSync(path.join(dir,file),execFileSync('git',['show',old+':'+file]))
}
execFileSync(process.execPath,['tools/package-public.mjs'],{cwd:dir})
let previous=true
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(root.length)||'index.html'
 const file=path.join(previous?dir:process.cwd(),'_site',name)
 if(!/^[\w./-]+$/.test(name)||name.includes('..')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',({html:'text/html;charset=utf-8',js:'application/javascript',webmanifest:'application/manifest+json',png:'image/png',svg:'image/svg+xml'})[file.split('.').pop()]||'application/octet-stream')
 res.end(fs.readFileSync(file))
})
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+root
 try{
  for(const width of [375,768,1366]){
   previous=true
   const opts=process.env.CHANNEL?{channel:process.env.CHANNEL}:{executablePath:process.env.CHROME}
   const c=await chromium.launchPersistentContext('',{...opts,locale:width===375?'ar':'en',viewport:{width,height:844}})
   try{
    await c.route('https://**/*',r=>r.request().url().endsWith('/account/catalog')?r.fulfill({json:[]}):r.abort())
    await c.addInitScript(()=>addEventListener('beforeinstallprompt',e=>{e.preventDefault();e.stopImmediatePropagation()},true))
    // The installed shell reloads itself on first control. Wait for that
    // controlled document before closing and relaunching the same profile.
    await c.addInitScript(()=>{
     window.startedControlled=!!navigator.serviceWorker?.controller
     Object.defineProperty(window,'launchQueue',{value:{setConsumer:fn=>window.launchCenter=fn}})
     if(innerWidth===375)Object.defineProperty(navigator,'standalone',{value:true})
    })
    const installed=await c.newPage()
    await installed.goto(url,{waitUntil:'commit'})
    await installed.waitForFunction(()=>window.startedControlled&&document.getElementById('support'))
    const p=await c.newPage();p.setDefaultTimeout(18000)
    await p.goto(url);await p.waitForSelector('#support');await installed.close()
    await p.evaluate(()=>localStorage.setItem('gz.projects','["sentinel"]'))
    await c.addInitScript(()=>{window.afterSwitch=sessionStorage.getItem('switched');navigator.serviceWorker.addEventListener('controllerchange',()=>sessionStorage.setItem('switched','1'))})
    previous=false
    await p.reload({waitUntil:"commit"})
    if(!fs.readFileSync('_site/sw.js').equals(fs.readFileSync(path.join(dir,'_site/sw.js'))))await p.waitForFunction(()=>window.afterSwitch==='1')
    const release=fs.readFileSync('_site/sw.js','utf8').match(/gz-hub-[a-f0-9]+/)[0]
    await p.waitForFunction(async v=>(await caches.keys()).some(k=>k.endsWith(v)),release)
    await p.waitForSelector('.hero2')
    await p.waitForSelector('#list p')
    assert.equal(p.url(),url)
    assert(!/Echo|Nawa|Nevo|Enjoy|Projects Hub/.test(await p.innerText('body')))
    assert.equal(await p.locator('[data-view=manage],iframe,.project').count(),0)
    assert.equal(await p.evaluate(()=>localStorage.getItem('gz.projects')),'["sentinel"]')
    const cdp=await c.newCDPSession(p)
    assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors,[])
    await p.click('[data-view=settings]');await p.click('summary');await p.click('#install')
    await p.waitForSelector('#help:not(:empty)')
    await p.click('#support');await p.click('nav [data-view=home]');await p.waitForSelector('.hero2')
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    for(const f of ['api/atlas.json','was-project.json','games.html','js/registry.js','api/v1/manifest.json','echo/index.html'])assert.equal((await c.request.get(url+f)).status(),404)
    // A cross-origin 303 back to an installed scope retains the fragment.
    // Exercise the actual worker with a synthetic one-use response.
    const api='https://nawa-account-pilot.was77was.workers.dev/account/'
    const code='a'.repeat(43)
    await c.route(api+'home',r=>r.fulfill({status:303,headers:{location:url+'#was='+code}}))
    let owner=true
    await c.route(api+'frame',r=>r.fulfill({contentType:'text/html',body:'<button onclick="parent.postMessage(\'was-home\',\'*\')">Home</button>'}))
    await c.route(api+'launcher',r=>{
     assert.equal(r.request().postData(),'code='+code)
     return r.fulfill({headers:{'access-control-allow-origin':new URL(url).origin},json:{admin:owner,ticket:'fixture',rows:[{id:'example',name:'Fixture',role:['Test','اختبار'],phase:'Testing'}]}})
    })
    await p.click('#account')
    await p.waitForSelector('.hero2')
    await p.waitForSelector('[data-view=manage]')
    assert.equal(await p.locator('.project h3').innerText(),'Fixture')
    assert.equal(p.url(),url)
    await p.click('#links [data-view=manage]')
    await p.frameLocator('#desk').locator('button').click()
    await p.waitForSelector('.hero2')
    await p.click('#support')
    await p.waitForSelector('#desk')
    await p.evaluate(()=>window.launchCenter({targetURL:location.href}))
    await p.waitForSelector('.hero2')
    assert.equal(await p.locator('#desk').count(),0)
    await p.click('#account');await p.click('#lockCenter')
    owner=false
    await p.click('#account')
    await p.waitForFunction(()=>document.querySelector('#account')?.textContent.match(/Account|حسابي/))
    await p.waitForSelector('.hero2')
    assert.equal(await p.locator('[data-view=manage],iframe,.project').count(),0)
    assert.equal(await p.evaluate(()=>localStorage.getItem('gz.projects')),'["sentinel"]')
    await c.setOffline(true);await p.reload();await p.waitForSelector('.hero2')
    console.log('PASS prior release on identical root, retained preferences, guest home, offline',width)
   }finally{await c.close()}
  }
 }catch(e){console.error(e);process.exitCode=1}
 finally{server.close()}
})
