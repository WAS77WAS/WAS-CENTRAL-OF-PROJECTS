// Atlas Identity · display data stays in memory. Host owns authorization.
globalThis.AtlasAccount=function mount(node,{en=false,profile,actions=[],login}){
 const label=(ar,english)=>en?english:ar
 const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el}
 const control=(text,fn)=>{const b=make('button',text);b.type='button';b.onclick=fn;return b}
 const style=make('style',`
 :host{display:inline-block;max-width:100%;font:500 14px/1.5 system-ui}
 *{box-sizing:border-box}button{min-height:40px;cursor:pointer;font:inherit;background:transparent;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:12px;color:inherit;padding:7px 12px}
 button:hover,button:focus-visible{background:#8882}button:first-of-type{display:flex;align-items:center;gap:8px}
 dialog{background:var(--surface,Canvas);color:var(--text,CanvasText);border:1px solid #8886;border-radius:20px;max-height:85dvh;width:min(360px,94vw);padding:16px;font:inherit;box-shadow:0 16px 66px #0005}
 dialog::backdrop{background:#07081585}dialog button{display:block;width:100%;text-align:start;margin-top:6px}
 i{position:relative;display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:50%;background:#6739c3;color:white;overflow:hidden;font:700 14px system-ui}
 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}b,small{display:block;overflow-wrap:anywhere}small{font-size:12px;opacity:.88}section{display:flex;align-items:center;gap:10px;margin:8px 0}p{overflow-wrap:anywhere}
 `)
 const root=node.shadowRoot||node.attachShadow({mode:'open'})
 root.replaceChildren(style)
 const title=label('حساب WAS','WAS Account'),sign=label('الدخول باستخدام Google','Sign in with Google')
 if(!profile){
  const entry=control(sign,login)
  entry.style.background='var(--account-accent,#6433b6)'
  entry.style.color='var(--account-on-accent,#fff)'
  root.append(entry)
  return {update(){}}
 }
 const face=()=>{
  const i=make('i',String(profile.name||profile.email||'W').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase())
  if(/^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(profile.picture)){
   const img=make('img');img.alt='';img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();img.src=profile.picture;i.append(img)
  }
  return i
 }
 const menu=make('dialog'),opener=control('',()=>menu.showModal()),brief=make('small'),details=make('p')
 opener.setAttribute('aria-expanded','false')
 opener.addEventListener('click',()=>opener.setAttribute('aria-expanded',String(menu.open)))
 menu.addEventListener('close',()=>opener.setAttribute('aria-expanded','false'))
 brief.setAttribute('role','status')
 opener.setAttribute('aria-label',title);opener.setAttribute('aria-haspopup','dialog')
 menu.dir=en?'ltr':'rtl';menu.setAttribute('aria-label',title)
 const head=make('section'),identity=make('div')
 identity.append(make('b',profile.name||title),make('small',profile.email))
 head.append(face(),identity)
 opener.append(face(),brief);menu.append(head,details)
 for(const [ar,english,run] of actions)menu.append(control(label(ar,english),()=>{menu.close();run()}))
 menu.append(control(label('إغلاق','Close'),()=>menu.close()))
 root.append(opener,menu)
 return {update(short,long=short){brief.textContent=short;details.textContent=long}}
}
