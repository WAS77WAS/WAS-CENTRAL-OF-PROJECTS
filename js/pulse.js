// Pulse 0.2.0. Bundle locally. The host owns its safe-to-reload policy.
globalThis.Pulse = (() => {
 const root=typeof URL==='undefined'?'':new URL('./',location.href).href, key='was-center:'+root
 const store=()=>caches.open(key)
 async function read(name){
  const r=await (await store()).match(root+name)
  return r?await r.json():{}
 }
 async function write(name,value){
  await (await store()).put(root+name,new Response(JSON.stringify(value)))
 }
 async function automatic(){return (await read('preferences')).auto!==false}
 const history=()=>{try{return JSON.parse(localStorage.getItem(key+'log')||'[]')}catch{return []}}
 function log(event,version=''){
  try{
   const rows=history()
   if(rows[0]?.event===event&&rows[0].version===version)return
   localStorage.setItem(key+'log',JSON.stringify([{time:new Date().toISOString(),event,version},...rows].slice(0,40)))
  }catch{}
 }
 async function request(worker,manual=false,verify=false){
  if(!worker)throw Error('worker')
  const channel=new MessageChannel()
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{channel.port1.close();reject(Error('timeout'))},30000)
   channel.port1.onmessage=({data})=>{
    clearTimeout(timer);channel.port1.close()
    if(data?.ok)resolve(data.version)
    else reject(Error('verification'))
   }
   worker.postMessage({type:verify?'pulse-open':'pulse-idle',manual},[channel.port2])
  })
 }
 async function prepare(){
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  if(!reg.installing&&!reg.waiting)await reg.update()
  const w=reg.installing||reg.waiting||reg.active
  if(!w)throw Error('worker')
  if(w.state!=='activated')await new Promise((resolve,reject)=>{
   const inspect=()=>{
    if(w.state==='activated')resolve()
    if(w.state==='redundant')reject(Error('verification'))
   }
   w.addEventListener('statechange',inspect);inspect()
  })
  return w
 }
 async function published(url){
  const u=new URL('version.json',url)
  u.searchParams.set('pulse',Date.now())
  const r=await fetch(u,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(9000)})
  if(!r.ok||r.url!==u.href)throw Error('source')
  const m=await r.json()
  if(!/^\d+\.\d+\.\d+$/.test(m.version)||!Array.isArray(m.files)||!m.files.some(f=>f.path==='index.html'))throw Error('manifest')
  return m
 }
 return {read,write,automatic,history,log,request,prepare,published}
})()
