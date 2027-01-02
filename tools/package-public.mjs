import fs from 'node:fs'
import {createHash} from 'node:crypto'
const out=process.argv[2]||'_site'
fs.mkdirSync(out)
fs.mkdirSync(out+'/images')
const list=['index.html','portal.js','manifest.webmanifest','images/icon-192.png','images/icon-512.png','images/was.svg']
const digests={}
for(const key of list){
 const source=fs.readFileSync((['index.html','portal.js'].includes(key)?'public-gateway/':'')+key)
 let data=key.endsWith('.png')?source:source.toString().replaceAll('\r\n','\n')
 if(key==='index.html')data=data.replace('/* styles */',()=>['base','layout','components','pages','hub'].map(n=>fs.readFileSync('css/'+n+'.css','utf8')).join('\n').replaceAll('../images/was.svg','images/was.svg'))
 if(key==='portal.js'){
  const read=f=>fs.readFileSync('js/'+f+'.js','utf8')
  const ui=read('ui')
  const icons=ui.slice(ui.indexOf('const paths ='),ui.indexOf('</svg>`;',ui.indexOf('GZ.icon ='))+8)
  data=data.replace('/* icons */',()=>icons).replace('/* vault */',()=>read('pages/achievements').replace('imported from Nawa','imported from other apps').replace('Ø¨ÙŠØ§Ù†Ø§Øª Ù†ÙˆØ§Ø©','Ø¨ÙŠØ§Ù†Ø§Øª ØªØ·Ø¨ÙŠÙ‚Ø§Øª Ø£Ø®Ø±Ù‰')).replace('/* appearance */',()=>read('pages/appearance'))
 }
 if(!key.endsWith('.png'))data=data.replaceAll('\r\n','\n')
 fs.writeFileSync(out+'/'+key,data)
 digests[key]=createHash('sha256').update(data).digest('hex')
}
const worker=fs.readFileSync('tools/worker.txt','utf8').replaceAll('\r\n','\n').split('self.addEventListener("fetch"')[0]+`self.addEventListener("fetch",event=>{
 const req=event.request,scope=self.registration.scope
 if(req.method!=="GET"||!req.url.startsWith(scope))return
 const path=req.url.slice(scope.length).split(/[?#]/,1)[0]||"index.html"
 if(shell.includes(path))event.respondWith(caches.open(cacheID).then(async c=>(await c.match(scope+path))||fetch(req)))
 else if(req.mode==="navigate")event.respondWith(Response.redirect(scope,302))
})`
const version='gz-hub-'+createHash('sha256').update(JSON.stringify(digests)+worker).digest('hex').slice(0,16)
fs.writeFileSync(out+'/sw.js',`const version="${version}";\nconst shell=${JSON.stringify(list)};\nconst digests=${JSON.stringify(digests)};\n${worker}`)
