(()=>{
 'use strict'
 const site=location.origin,api='https://nawa-account-pilot.was77was.workers.dev'
 const code=/^#was=([\w-]{43})$/.exec(location.hash)?.[1]
 if(location.hash||location.search)history.replaceState(null,'','./')
 if(code&&window.opener){
  window.opener.postMessage({code},site)
  window.close()
  return
 }
 const $=id=>document.getElementById(id)
 const read=k=>{try{return JSON.parse(localStorage.getItem('gz.'+k))}catch{}}
 const save=(k,v)=>{try{localStorage.setItem('gz.'+k,JSON.stringify(v))}catch{}}
 const values=k=>Array.isArray(read(k))?read(k):[]
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const GZ=window.GZ={read,save,esc,render};
 /* appearance */
 /* icons */
 /* vault */
 let lang=read('lang')==='ar'||(!read('lang')&&navigator.language.startsWith('ar'))?'ar':'en'
 const tr=(en,ar)=>lang==='ar'?ar:en
 const L=v=>Array.isArray(v)?tr(...v):String(v||'').split('|')[lang==='ar'?0:1]||v
 const note=s=>`<p class="sub">${s}</p>`
 const detail=(title,body)=>`<details><summary>${title}</summary>${body}</details>`
 const sections={home:['Home','الرئيسية'],projects:['Projects','المشاريع'],updates:['Pulse · Updates','Pulse · التحديثات'],settings:['Settings','الإعدادات'],support:['Support','البلاغات'],manage:['Management','الإدارة'],account:['WAS Account','حساب WAS'],downloads:['Downloads','التحميلات'],notices:['Notifications','الإشعارات'],achievements:['Achievements','الإنجازات']}
 let view='home',rows=[],admin=false,ticket='',popup,prompt,query='',epoch=0,timer,privateName='',pending=false
 const link=(v,label,cls='')=>`<a href="./" data-view="${esc(v)}" class="${cls}">${label}</a>`
 const nav=k=>link(k,L(sections[k]),view===k?'selected':'')
 const project=id=>rows.find(p=>p.id===id)
 const full=p=>esc(p.name)+' — '+esc(L(p.role))
 const open=p=>p.url===api+'/'?`<a class="action" data-launch="${p.id}" href="${p.url}">${tr('Open','فتح')} ↗</a>`:p.id==='editor'?link('downloads',tr('Download','تحميل'),'action'):p.id==='pulse'?nav('updates'):p.id==='center'?nav('home'):link('item/'+p.id,esc(L(p.status)||p.phase),'more')
 function grid(list){
  return '<div class="projectGrid">'+list.map(p=>{
   const [icon,color]=p.icon||['bookmark','#A78BFA']
   return `<article class="project"><button class="pin" data-pin="${p.id}" aria-pressed="${values('projects').includes(p.id)}" aria-label="${tr('Favorite','المفضلة')} · ${esc(p.name)}">${GZ.icon('star')}</button>
   ${link('item/'+p.id,`<span class="mark" style="--brand:${color}">${GZ.icon(icon)}</span><h3 dir="ltr">${esc(p.name)}</h3><span class="role">${esc(L(p.role))}</span>`,'identity')}
   <div class="buttons">${open(p)}</div></article>`
  }).join('')+'</div>'
 }
 function recent(k,title){
  const items=values(k).map(project).filter(Boolean)
  return items.length?`<section class="group"><h2>${title}</h2><div class="quick">${items.map(p=>link('item/'+p.id,full(p))).join('')}</div>${k==='wasRecent'?' <button class="clearRecent" id="clearRecent">'+tr('Clear history','مسح السجل')+'</button>':''}</section>`:''
 }
 function home(){
  const list=rows.filter(p=>[p.name,p.role,p.about,p.features].join(' ').toLowerCase().includes(query.toLowerCase()))
  return `<div class="hero2"><div><div class="eyebrow" dir="ltr">WAS / 02</div><h1>${tr('Your projects','مشاريعك')}</h1></div>
  <form class="finder">${GZ.icon('search')}<input id="global" type="search" maxlength="80" value="${esc(query)}" aria-label="${tr('Search','بحث')}" placeholder="${tr('Search projects','ابحث عن مشروع')}"><button id="go">${tr('Search','بحث')}</button></form></div>`+
  (query?'<div class="quick">'+Object.keys(sections).filter(k=>(admin||k!=='manage')&&sections[k].join(' ').toLowerCase().includes(query.toLowerCase())).map(nav).join('')+'</div>':recent('projects',tr('Favorites','المفضلة'))+recent('wasRecent',tr('Recently opened','فُتحت مؤخراً')))+
  '<div id="list">'+(list.length?grid(list):note(query?tr('No results','لا نتائج'):tr('No products are available right now.','لا توجد منتجات متاحة حاليًا.')))+ '</div>'
 }
 function content(){
  const p=project(view.split('/')[1])
  if(p)return '<h1>'+full(p)+'</h1><div class="panel">'+open(p)+[p.version,p.status,p.about,p.features,p.milestone,p.next,p.guide,p.faq].filter(Boolean).map(x=>note(esc(L(x)))).join('')+nav('support')+'</div>'
  if(view==='home')return home()
  const quick=keys=>'<div class="quick">'+keys.map(nav).join('')+'</div>'
  const title='<h1>'+esc(L(sections[view]))+'</h1>'
  if(view==='projects')return title+(admin?quick(['manage','downloads']):'')+grid(rows)
  if(view==='achievements')return title+GZ.achievements(tr,detail,note)
  if(view==='settings')return title+quick(['account','notices','support','achievements','downloads'])+
   `<label>${tr('Appearance','المظهر')} <select id="appearance">${[['dark','Dark','داكن'],['light','Light','فاتح'],['system','System','النظام']].map(([k,en,ar])=>'<option value="'+k+'" '+(wasAppearance.mode===k?'selected':'')+'>'+tr(en,ar)+'</option>').join('')}</select></label>`+
   detail(tr('Install WAS','تثبيت WAS'),'<button class="action" id="install">'+tr('Install','تثبيت')+'</button><p id="help"></p>')
  if(view==='updates'||view==='notices')return title+'<button class="action" id="sync">'+tr('Check for updates','تحقق من التحديثات')+'</button>'+rows.map(x=>'<div class="entry">'+link('item/'+x.id,full(x))+note(esc(x.version)+' · '+esc(L(x.status)||x.phase))+'</div>').join('')
  if(view==='downloads')return title+(privateName?privateDownloads():'')+grid(rows.filter(x=>x.url))
  if(view==='account'||!ticket)return title+(ticket?quick(admin?['manage','support']:['support'])+'<button class="action" id="lockCenter">'+tr('Lock Center','قفل المركز')+'</button>':'<button class="action" id="login">'+tr('Sign in with Google','الدخول عبر Google')+'</button>')
  return title+nav('home')+'<iframe id="desk" name="desk" title="WAS"></iframe>'
 }
 function privateDownloads(){
  return `<section class="entry"><h2>${esc(privateName)} · ${esc(project('editor').version)}</h2>
   ${note(tr('Windows · Private release candidate. Select your local link file. Verify SHA-256 before running setup or extracting the portable ZIP.','ويندوز · مرشح إصدار خاص. اختر ملف الربط المحلي وتحقّق من البصمة قبل تشغيل المثبّت أو فك ضغط النسخة المحمولة.'))}
   <label>${esc(privateName)}-WAS.json <input type="file" id="localFile" accept=".json"></label>
   <label><input id="remember" type="checkbox"> ${tr('Remember links on this device','تذكّر الروابط على هذا الجهاز')}</label><div id="files"></div></section>`
 }
 function connectPackage(){
  const key='was.'+privateName.toLowerCase()+'.link.rc7',box=$('files')
  async function show(raw,remember){
   if(!raw||raw.length>4096)return
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))
   if(!admin||!box.isConnected)return
   if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')!=='21005e04f639a63af66e03052a6fb7a401e957b7abafd58eda42dc197fc12d65'){
    box.textContent=tr('Invalid link file','ملف الربط غير صالح');return
   }
   const {files}=JSON.parse(raw)
   if(files.length!==2||files.some(f=>!/^https:\/\/github\.com\/WAS77WAS\/[\w.-]+\/releases\/download\/v[\w.-]+\/[\w.-]+$/.test(f.url)))return
   if(remember)try{localStorage.setItem(key,raw)}catch{}
   box.innerHTML=files.map((f,i)=>`<a class="action" rel="noreferrer noopener" target="_blank" href="${esc(f.url)}">${i?'Portable ZIP · 1034 MB':tr('Setup · 993 MB','المثبّت · 993 MB')}</a>`+detail('SHA-256','<code>'+esc(f.sha256)+'</code>')).join('')+'<button>'+tr('Forget link','نسيان الربط')+'</button>'
   box.querySelector('button').onclick=()=>{localStorage.removeItem(key);box.replaceChildren();$('localFile').value=''}
  }
  $('localFile').onchange=async e=>{const f=e.target.files[0],remember=$('remember').checked;if(f&&f.size<=4096)await show(await f.text(),remember)}
  try{show(localStorage.getItem(key),false)}catch{}
 }
 function render(){
  document.documentElement.lang=lang;document.documentElement.dir=tr('ltr','rtl')
  const dark=document.documentElement.dataset.theme==='dark'
  $('top').innerHTML=`<div class="wrap bar">${link('home','<img src="images/was.svg" width="36" height="36" alt=""><span dir="ltr">WAS</span>','logo')}<nav>${['home','projects','updates','settings'].map(nav).join('')}</nav><div class="preferences"><button id="account">${ticket?tr('Account','حسابي'):tr('Sign in','دخول')}</button><button id="lang">${tr('عربي','EN')}</button><button id="theme" aria-label="${tr('Theme','المظهر')}">${GZ.icon(dark?'sun':'moon')}</button></div></div>`
  $('main').innerHTML=content()
  $('links').innerHTML='<button id="support">'+L(sections.support)+'</button>'+(admin?nav('manage'):'')+(view==='home'?'':nav('home'))
  if($('desk')){
   const form=document.createElement('form'),input=document.createElement('input')
   form.action=api+'/account/frame#product=center&lang='+lang+(view==='manage'?'&manage':'')
   form.method='post';form.target='desk';input.name='ticket';input.type='hidden';input.value=ticket
   form.append(input);document.body.append(form);form.submit();form.remove()
  }
  if(view==='downloads'&&privateName)connectPackage()
 }
 function go(next){
  view=next;query='';render();scrollTo(0,0)
 }
 function lock(){
  ++epoch;clearTimeout(timer);ticket='';admin=false;rows=[];privateName='';go('home')
 }
 async function load(body){
  const n=++epoch
  try{
   const r=await fetch(api+'/account/'+(body?'launcher':'catalog'),{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000),...(body?{method:'POST',body:new URLSearchParams(body)}:{})})
   if(!r.ok)throw Error()
   const data=await r.json()
   if(n!==epoch)return
   if(body){
    admin=data.admin===true;ticket=data.ticket
    clearTimeout(timer);timer=setTimeout(lock,1800000)
   }
   rows=admin?data.rows:(body?data.rows:data).filter(x=>x.url===api+'/'&&x.install===x.url&&/^2\.\d+\.\d+$/.test(x.version)).map(x=>({...x,id:'published',status:['Available','متاح']}))
   privateName=project('editor')?.name||''
   $('connection').textContent=''
   if(body?.code||view==='manage'&&!admin)go('home')
   else if(!['support','manage','achievements'].includes(view))render()
  }catch{
   if(n!==epoch)return
   lock();$('connection').textContent=tr('Check connection or sign in again.','تحقق من الاتصال أو سجّل الدخول من جديد.')
  }
 }
 function login(){
  // Keep installed sign-in in this window, including its one-use return flag.
  popup=matchMedia('(display-mode: standalone)').matches||navigator.standalone?null:window.open(api+'/account/home','_blank','popup,width=520,height=720')
  if(!popup){sessionStorage.setItem('was-return','1');location.assign(api+'/account/home')}
 }
 addEventListener('message',e=>{
  if(e.source&&e.source===popup&&e.origin===site&&/^[\w-]{43}$/.test(e.data?.code)){popup=null;load({code:e.data.code})}
  if(e.origin!==api||e.source!==$('desk')?.contentWindow)return
  if(e.data==='was-home')go('home')
  if(e.data==='was-lang')language()
 })
 function language(){lang=tr('ar','en');save('lang',lang);render()}
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e})
 document.addEventListener('submit',e=>{if(e.target.matches('.finder')){e.preventDefault();query=$('global').value.trim();render()}})
 document.addEventListener('change',e=>{if(e.target.id==='appearance')wasAppearance.set(e.target.value)})
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,a')
  if(!b)return
  const {pin,launch,view:next}=b.dataset
  if(launch)save('wasRecent',[launch,...values('wasRecent').filter(x=>x!==launch)].slice(0,4))
  if(next){e.preventDefault();go(next);return}
  if(pin){const pins=new Set(values('projects'));if(pins.has(pin))pins.delete(pin);else pins.add(pin);save('projects',[...pins]);render();return}
  switch(b.id){
   case 'account':return ticket?go('account'):login()
   case 'login':return login()
   case 'lockCenter':lock();return load()
   case 'support':return go('support')
   case 'lang':return language()
   case 'theme':wasAppearance.set(document.documentElement.dataset.theme==='dark'?'light':'dark');return render()
   case 'clearRecent':save('wasRecent',[]);return render()
   case 'sync':check();return load(ticket?{ticket}:null)
   case 'install':
    if(prompt){prompt.prompt();prompt=null}
    else $('help').textContent=tr('Install from the browser menu or Share and Add to Home Screen on iPhone.','اختر تثبيت من قائمة المتصفح أو مشاركة ثم إضافة للشاشة الرئيسية على iPhone.')
  }
 })
 const check=()=>navigator.serviceWorker?.getRegistration().then(r=>r?.update()).catch(()=>{})
 addEventListener('pagehide',lock)
 addEventListener('pageshow',e=>{if(e.persisted)load()})
 addEventListener('offline',lock)
 addEventListener('online',()=>{check();load(ticket?{ticket}:null)})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();if(ticket)load({ticket})}})
 setInterval(()=>{if(!document.hidden){check();load(ticket?{ticket}:null)}},300000)
 render()
 // An icon launch can reuse the open window. Ordinary foreground changes
 // must leave an in-progress report alone.
 window.launchQueue?.setConsumer(({targetURL})=>{
  const root=new URL('./',location.href).href
  if(targetURL===root||targetURL===root+'index.html'){
   if(view!=='home'||query)go('home')
   check()
  }
 })
 if(code&&sessionStorage.getItem('was-return')){sessionStorage.removeItem('was-return');load({code})}
 else load()
 if('serviceWorker' in navigator){
  let refreshing=false
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!refreshing&&!code&&!ticket&&!$('desk')&&!$('vault')){refreshing=true;location.reload()}})
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})
 }
})()
