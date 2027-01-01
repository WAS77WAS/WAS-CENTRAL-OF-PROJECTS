// Only the identity projection lives in memory. No study or session credentials.
(()=>{
 const origin="https://nawa-account-pilot.was77was.workers.dev";
 const tr=(en,ar)=>GZ.state.lang==="ar"?ar:en;
 const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n};
 const button=(box,text,fn)=>{const n=el("button",text,box);n.type="button";n.className="action";n.onclick=fn;return n};
 let profile,child,busy;
 function connect(){
   child=window.open(origin+"/account/connect","_blank","popup,width=490,height=620");
   if(!child){
     const box=document.querySelector("#session")||document.querySelector("main");
     el("p",tr("Allow popups to share your profile. You can also open Nawa directly.","اسمح بالنوافذ المنبثقة لمشاركة الهوية، أو افتح نواة مباشرة."),box);
     button(box,tr("Open Nawa","فتح نواة"),()=>location.assign(origin+"/"));
   }
 }
 addEventListener("message",e=>{
   if(!child||e.source!==child||e.origin!==origin||e.data?.kind!=="was-profile"||typeof e.data.email!=="string")return;
   child=null;
   const {email,name,picture}=e.data;
   profile={email,name,picture};
   identity();
 });
 function identity(){
   const mount=document.querySelector("#wasProfile");
   if(!mount)return;
   const hide=()=>{profile=null;child=null;identity()};
   const ui=AtlasAccount(mount,{en:GZ.state.lang!=="ar",profile,login:connect,actions:[
     ["الحساب والمزامنة في نواة","Account and sync in Nawa",()=>location.assign(origin+"/")],
     ["تبديل الحساب","Switch account",()=>{hide();connect()}],
     ["إخفاء الحساب من المركز","Hide account in Center",hide]
   ]});
   ui.update("WAS",tr("Profile shared for this page only. Manage the session in Nawa.","الهوية لهذه الصفحة فقط. إدارة الجلسة داخل نواة."));
   const style=mount.shadowRoot.querySelector("style");
   style.textContent+=":host{font-size:13px} :host>button{padding:4px 8px} @media(max-width:680px){:host>button{font-size:12px}}";
   const box=document.querySelector("#session");
   if(!box)return;
   box.replaceChildren();
   el("h2",tr("Privacy and data","الخصوصية والبيانات"),box);
   el("p",profile?profile.email:tr("Google access is restricted to the pilot owner. Sharing your profile lasts until navigation.","الدخول بحساب Google متاح لمالك التجربة فقط. ينتهي عرض الهوية عند مغادرة الصفحة."),box);
   button(box,profile?tr("Hide profile","إخفاء الهوية"):tr("Sign in with Google","الدخول باستخدام Google"),profile?hide:connect);
   el("p",tr("Nawa keeps study data separate. Open it to check sync, storage, backup, restore or sign out. Hiding your profile keeps the session and data.","تحتفظ نواة ببيانات الدراسة منفصلة. افتحها لفحص المزامنة والمساحة والنسخ والاستعادة أو تسجيل الخروج. إخفاء الهوية يُبقي الجلسة والبيانات."),box);
   button(box,tr("Manage Nawa","إدارة نواة"),()=>location.assign(origin+"/"));
   button(box,tr("Export preferences","تصدير التفضيلات"),()=>save("WAS-preferences",{language:GZ.state.lang,theme:GZ.state.theme,favorites:GZ.projects.filter(p=>GZ.read("projects")?.includes?.(p.id)).map(p=>p.id),muted:muted()}));
 }
 function save(name,data){
   const a=document.createElement("a");
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
   a.download=name+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 const muted=()=>["critical","outage","fix","release","launch","announcement"].filter(k=>GZ.read("muted")?.includes?.(k));
 const services=["WAS Center","Pulse","Nawa","WAS Account","D1"];
 const base=location.pathname.startsWith("/GameZone/")?"/WAS-CENTRAL-OF-PROJECTS/":"./";
 const read=()=>GZ.read("health3")||{};
 const history=()=>Array.isArray(read().events)?read().events:[];
 async function get(url){
   try{
     const r=await fetch(url,{credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(8000)});
     if(r.ok)return await r.json();
   }catch{}
 }
 const msg=x=>services[x.i]+" · "+({fix:tr("Available again","عادت الخدمة"),outage:tr("Check failed","تعذّر التحقق"),release:tr("New version","إصدار جديد")})[x.type];
 function refresh(force=false){
   if(busy)return busy;
   const prev=read();
   if(!navigator.onLine||(!force&&Date.now()-prev.time<900000)){paint();return Promise.resolve()}
   busy=(async()=>{
     const [center,pulse,nawa,auth,legacy]=await Promise.all([base+"was-project.json",base+"api/v1/manifest.json",origin+"/version.json",origin+"/account/health","https://was77was.github.io/New-WAS-Study/version.json"].map(get));
     const version=/^\d+\.\d+\.\d+$/.test(nawa?.version)?nawa.version:null;
     const checks=[center?.id==="center",Array.isArray(pulse?.releases),!!version,auth?.configured===true,auth?.database===true];
     const time=Date.now(),events=history();
     const record=(i,type)=>{
       const x={time,i,type};events.unshift(x);
       if(!muted().includes(type)&&GZ.read("systemAlerts")===true&&window.Notification?.permission==="granted")
         try{new Notification("WAS",{body:msg(x),tag:"was-"+i})}catch{}
     };
     checks.forEach((ok,i)=>{if(typeof prev.checks?.[i]==="boolean"&&ok!==prev.checks[i])record(i,ok?"fix":"outage")});
     if(version&&prev.version&&prev.version!==version)record(2,"release");
     GZ.save("health3",{checks,time,legacy:/^\d+\.\d+\.\d+$/.test(legacy?.version)?legacy.version:null,version:version||prev.version,events:events.slice(0,30),last:checks.map((ok,i)=>ok?time:prev.last?.[i]||null)});
   })().finally(()=>{busy=null;paint()});
   paint();return busy;
 }
 function paint(){
   const n=document.querySelector("#availability");if(!n)return;
   const data=read();n.replaceChildren();
   el("h2",tr("Service health","حالة الخدمات"),n);
   el("p",!navigator.onLine?tr("Offline · saved check","دون اتصال · آخر فحص محفوظ"):busy?tr("Checking…","جارٍ الفحص…"):tr("Last check","آخر فحص")+" · "+(data.time?new Date(data.time).toLocaleString(GZ.state.lang):"—"),n);
   services.forEach((name,i)=>{
     const ok=data.checks?.[i];
     el("p",name+(i===2&&data.version?" "+data.version:"")+" · "+(ok?tr("Available","متاح"):tr("Unverified","غير متحقق"))+(!ok&&data.last?.[i]?" · "+tr("Last success ","آخر نجاح ")+new Date(data.last[i]).toLocaleString(GZ.state.lang):""),n);
   });
   if(data.legacy&&data.checks?.[2]){
     el("p",tr("Account edition","نسخة الحساب")+" · "+data.version+" / "+tr("Previous local edition","نسخة الجهاز القديمة")+" · "+data.legacy,n);
     if(data.legacy!==data.version)el("p",tr("These editions differ. Updating the app does not transfer studies. Start in your original study browser.","الإصداران مختلفان. تحديث التطبيق لا ينقل الدراسة. ابدأ من متصفح الدراسة الأصلي."),n);
   }
   el("small",tr("Checks public endpoints and database readiness only. Check your personal sync inside Nawa.","يفحص الاتصال العام وجاهزية قاعدة البيانات فقط. تحقّق من مزامنتك الشخصية داخل نواة."),n);
   button(n,tr("Check now","افحص الآن"),()=>refresh(true)).disabled=!!busy||!navigator.onLine;
   if(GZ.params.get("view")==="notices"){
     history().filter(x=>!muted().includes(x.type)).forEach(x=>el("p",msg(x)+" · "+new Date(x.time).toLocaleString(GZ.state.lang),n));
     if(window.Notification)button(n,GZ.read("systemAlerts")?tr("Disable system alerts","إيقاف تنبيهات النظام"):tr("System alerts while open","تنبيهات النظام أثناء فتح المركز"),async()=>{
       GZ.save("systemAlerts",!GZ.read("systemAlerts")&&await Notification.requestPermission()==="granted");paint();
     });
   }
 }
 function support(box){
   el("h2",tr("Private diagnostics","التشخيص الخاص"),box);
   const select=el("select","",el("label",tr("Project ","المشروع "),box));
   GZ.projects.forEach(p=>el("option",p.name+" · "+p.role[GZ.state.lang==="ar"?1:0],select).value=p.id);
   const note=el("textarea","",el("label",tr("Describe the issue without personal data or secrets","صف المشكلة دون بيانات شخصية أو أسرار"),box));note.maxLength=800;
   const log=el("input","",el("label",tr("Include service events","إرفاق سجل فحوص الخدمات"),box));log.type="checkbox";
   const out=el("pre","",box);
   let report;
   const run=button(box,tr("Check and preview","فحص ومعاينة"),async()=>{
     run.disabled=true;download.disabled=true;out.textContent="";
     await refresh(true);
     const p=GZ.projects.find(p=>p.id===select.value);
     const flags=read().checks;
     if(/(?:bearer\s+|gh[pousr]_|github_pat_|AIza[\w-]{20}|[\w.+-]+@[\w.-]+\.\w+|password\s*[:=]|private key)/i.test(note.value)){
       out.textContent=tr("Remove credentials or personal details before export.","احذف بيانات الدخول أو المعلومات الشخصية قبل التصدير.");run.disabled=false;download.disabled=true;return;
     }
     report={project:p.id,version:p.version||null,issue:note.value,platform:navigator.userAgentData?.platform||navigator.platform,online:navigator.onLine,checked:read().time,services:Object.fromEntries(services.map((name,i)=>[name,flags?.[i]===true?"ok":"unknown"])),loadMs:Math.round(performance.getEntriesByType("navigation")[0]?.loadEventEnd||0),events:log.checked?history().map(x=>({service:services[x.i],time:Number(x.time),type:["fix","release","outage"].includes(x.type)?x.type:null})):undefined};
     out.textContent=JSON.stringify(report,null,2);download.disabled=false;run.disabled=false;
   });
   const download=button(box,tr("Save locally","حفظ محلي"),()=>save("WAS-report",report));download.disabled=true;
   box.oninput=()=>{out.textContent="";download.disabled=true};
   el("p",tr("Review before sharing. No upload. Personal sign-in and sync logs are excluded.","راجع التقرير قبل مشاركته. لا يُرفع تلقائياً ولا يشمل سجلات الدخول والمزامنة الشخصية."),box);
 }
 GZ.services=()=>{
   identity();
   const route=GZ.params.get("view"),panel=document.querySelector("main .panel");
   if(panel&&["settings","updates","notices","projects","support"].includes(route)){
     const area=document.createElement("section");area.className="services";
     if(route==="support"){panel.prepend(area);support(area)}
     else{area.id="availability";panel.append(area)}
   }
   refresh();
 };
 addEventListener("online",()=>refresh(true));addEventListener("offline",paint);
 setInterval(()=>{if(!document.hidden)refresh()},900000);
})();
