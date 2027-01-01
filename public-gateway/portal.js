(()=>{
 const $=id=>document.getElementById(id)
 const read=k=>{try{return JSON.parse(localStorage.getItem('gz.'+k))}catch{}}
 const write=(k,v)=>{try{localStorage.setItem('gz.'+k,JSON.stringify(v))}catch{}}
 const lang=read('lang')|| (navigator.language.startsWith('ar')?'ar':'en')
 const ar=lang==='ar',t=(a,b)=>ar?a:b
 const root='https://nawa-account-pilot.was77was.workers.dev/'
 const link=(id,text,path)=>{const n=$(id);n.href=root+path;n.textContent=text}
 document.documentElement.lang=lang;document.documentElement.dir=ar?'rtl':'ltr'
 $('lang').textContent=t('English','عربي')
 $('lang').onclick=()=>{write('lang',t('en','ar'));location.reload()}
 document.querySelector('h1').textContent=t('المنتجات','Products')
 document.querySelector('summary').textContent=t('الإعدادات والتثبيت','Settings and installation')
 document.querySelector('h2').textContent=t('الدعم ومتابعة البلاغات','Support and tracking')
 link('support',t('الإبلاغ عن مشكلة','Report a Problem'),'account/desk#product=center&lang='+lang)
 link('account',t('حساب WAS','WAS Account'),'account/desk#manage&lang='+lang)
 $('privacy').textContent=t('سجّل الدخول لمراجعة البلاغ ومتابعة حالته. يتطلب إرفاق صورة أو سجلات موافقتك.','Sign in to review and track reports. Sharing an image or logs requires your consent.')
 const theme=()=>{const light=read('theme')==='light';for(const n of [document.documentElement,document.body])n.classList.toggle('light',light);$('theme').textContent=light?t('داكن','Dark'):t('فاتح','Light')}
 $('theme').onclick=()=>{write('theme',read('theme')==='light'?'dark':'light');theme()};theme()
 let prompt
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;$('install').textContent=t('تثبيت WAS','Install WAS')})
 $('install').textContent=t('طريقة تثبيت WAS','How to install WAS')
 $('install').onclick=async()=>{
  if(prompt){const event=prompt;prompt=null;await event.prompt();$('install').textContent=t('تعليمات التثبيت','Install instructions');return}
  $('help').textContent=t('اختر تثبيت التطبيق من قائمة المتصفح، أو مشاركة ثم إضافة إلى الشاشة الرئيسية على iPhone. لا تمسح بيانات التطبيق للتحديث.','Use Install app from your browser menu or Share and Add to Home Screen on iPhone. Keep app data during updates.')
 }
 const list=$('list')
 let generation=0
 async function load(){
  const current=++generation
  list.replaceChildren()
  $('connection').textContent=t('جارٍ التحقق','Checking')
  try{
   const r=await fetch(root+'account/catalog',{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(8000)})
   if(!r.ok)throw Error()
   const rows=await r.json()
   if(current!==generation)return
   for(const x of rows){
    if(x.url!==root||x.install!==x.url||!/^2\.\d+\.\d+$/.test(x.version))continue
    const s=document.createElement('section')
    const add=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;s.append(n);return n}
    add('h2',x.name+' · '+x.version);add('p',x.role.split('|')[ar?0:1])
    const a=add('a',t('فتح','Open'));a.href=x.url;a.className='primary'
    add('a',t('خيارات التثبيت','Installation options')).href=x.install+'#install'
    list.append(s)
   }
   if(!list.children.length){const p=document.createElement('p');p.textContent=t('لا توجد منتجات متاحة حاليًا.','No products are available right now.');list.append(p)}
   $('connection').textContent=t('تم التحقق من الإتاحة','Availability checked')
  }catch{if(current===generation)$('connection').textContent=t('تعذّر التحقق. أعد الاتصال.','Unable to check. Reconnect.')}
 }
 load();addEventListener('online',load);addEventListener('offline',load)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
 setInterval(()=>{if(!document.hidden)load()},300000)
 if('serviceWorker' in navigator){
  let refreshing=false
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!refreshing){refreshing=true;location.reload()}})
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>{})
 }
})()
