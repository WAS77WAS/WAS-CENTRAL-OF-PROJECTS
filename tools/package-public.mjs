import fs from 'node:fs'
import {createHash} from 'node:crypto'
const out=process.argv[2]||'_site'
fs.mkdirSync(out)
fs.mkdirSync(out+'/images')
const list=['index.html','portal.js','manifest.webmanifest','images/icon-192.png','images/icon-512.png']
const digests={}
for(const key of list){
 const source=fs.readFileSync((['index.html','portal.js'].includes(key)?'public-gateway/':'')+key)
 const data=key.endsWith('.png')?source:source.toString().replaceAll('\r\n','\n')
 fs.writeFileSync(out+'/'+key,data)
 digests[key]=createHash('sha256').update(data).digest('hex')
}
const worker=fs.readFileSync('tools/worker.txt','utf8').replaceAll('\r\n','\n').split('self.addEventListener("fetch"')[0]+`self.addEventListener("fetch",event=>{
 const req=event.request,scope=self.registration.scope
 if(req.method!=="GET"||!req.url.startsWith(scope))return
 const path=req.url.slice(scope.length).split("?")[0]||"index.html"
 if(shell.includes(path))event.respondWith(caches.open(cacheID).then(async c=>(await c.match(scope+path))||fetch(req)))
 else if(req.mode==="navigate")event.respondWith(Response.redirect(scope,302))
})`
const version='gz-hub-'+createHash('sha256').update(JSON.stringify(digests)+worker).digest('hex').slice(0,16)
fs.writeFileSync(out+'/sw.js',`const version="${version}";\nconst shell=${JSON.stringify(list)};\nconst digests=${JSON.stringify(digests)};\n${worker}`)
