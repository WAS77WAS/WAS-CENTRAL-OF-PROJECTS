(() => {
  "use strict";
  const {state,icon,esc,params,projects} = GZ;
  if (params.has("gaming")) return;
  document.body.classList.add("hub");
  const tr=(en,ar)=>state.lang==="ar"?ar:en, L=pair=>tr(...pair);
  const link=(url,label,cls="")=>`<a class="${cls}" href="${esc(url)}">${label}</a>`;
  const q=(params.get("q")||"").trim().slice(0,80);
  const route=params.get("view")||"home";
  const current=projects.find(p=>[p.id,p.slug].includes(params.get("project")));
  const sections={
    home:["Home","الرئيسية"],projects:["Projects","المشاريع"],settings:["Settings","الإعدادات"], downloads:["Downloads","التحميلات"], updates:["Pulse · Updates","Pulse · التحديثات"],
    support:["Support","الدعم"], notices:["Notifications","الإشعارات"], account:["WAS Account","حساب WAS"], achievements:["Achievements","الإنجازات"]
  };
  const nav=id=>link("?view="+id,L(sections[id]),route===id&&!current&&!q?"selected":"");
  const heading=(title,content)=>`<section class="group"><h2>${title}</h2>${content}</section>`;
  const note=s=>`<p class="sub">${s}</p>`;
  const detail=(title,body)=>`<details><summary>${title}</summary>${body}</details>`;
  const values=k=>Array.isArray(GZ.read(k))?GZ.read(k):[];
  const favorite=p=>{
    const on=values("projects").includes(p.id);
    return `<button type="button" class="pin" data-pin="${p.id}" aria-pressed="${on}" aria-label="${tr("Favorite","المفضلة")} · ${esc(p.name)}">${icon("star")}</button>`;
  };
  const projectLink=p=>"?project="+p.slug;
  const full=p=>p.name+" — "+L(p.role);
  const version=p=>releases.find(r=>r.project===p.id)?.version||p.version;
  const mark=p=>`<span class="mark" style="--brand:${p.color}">${icon(p.icon)}</span>`;
  const published=new Map();
  const target=(p,url)=>p.pulse&&navigator.onLine?new URL("pulse.html?mode=auto",url).href:url;
  const pill=p=>p.pulse?'<small data-published="'+p.id+'">'+tr("Published","المنشور")+' · '+esc(published.get(p.id)||"—")+' · '+tr("Installed version shown in app","المثبّت يظهر داخل التطبيق")+'</small>':"";
  async function checkWeb(p){
    try{if(!navigator.onLine||location.protocol==="file:")throw Error("offline");published.set(p.id,(await Pulse.published(p.url)).version)}
    catch{published.set(p.id,tr("Unverified","غير مؤكّد"))}
    document.querySelectorAll('[data-published="'+p.id+'"]').forEach(el=>el.outerHTML=pill(p));
  }
  const echoFileHash="21005e04f639a63af66e03052a6fb7a401e957b7abafd58eda42dc197fc12d65";
  const echoKey="was.echo.link.rc7";
  async function echoFiles(raw){
    if(typeof raw!=="string"||raw.length>4096)return;
    const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));
    if(Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("")!==echoFileHash)return;
    const {files}=JSON.parse(raw);
    if(files.length===2&&files.every(f=>/^https:\/\/github\.com\/WAS77WAS\/[\w.-]+\/releases\/download\/v1\.0\.0-rc\.7\/[\w.-]+$/.test(f.url)))return files;
  }
  function privateDownloads(){
    return '<div class="entry"><h2>Echo · 1.0.0-rc.7</h2>'+note(tr("Windows x64 · Unsigned release candidate. Not stable. Never bypass device protection.","ويندوز 64 بت · مرشح للإصدار غير موقّع ولم يُعتمد مستقرًا. لا تتجاوز حماية الجهاز."))+
      note(tr("Setup · 993 MB · includes offline tools and models. Full Offline is the same file. Portable ZIP · 1,034 MB.","المثبّت · 993 ميجابايت · يشمل الأدوات والنماذج المحلية. النسخة الكاملة مطابقة له. النسخة المحمولة · 1034 ميجابايت."))+
      '<div id="echoFiles" aria-live="polite"></div><div id="echoConnect">'+
      note(tr("Select your local Echo-WAS.json. GitHub checks your session and access. Never enter a token here.","اختر ملف Echo-WAS.json المحلي. يتحقق GitHub من جلستك وصلاحيتك. لا تدخل أي مفتاح هنا."))+
      '<input type="file" id="echoLink" accept=".json" aria-label="Echo-WAS.json"><label><input id="echoRemember" type="checkbox"> '+tr("Remember links on this personal device","تذكّر الروابط على هذا الجهاز الشخصي")+'</label></div>'+
      note(tr("Download Setup, compare SHA-256, run the installer, complete setup and launch from the desktop. For Portable, extract the ZIP instead. YouTube requires a connection.","حمّل المثبّت وقارن بصمة SHA-256 ثم شغّله وأكمل التثبيت وافتح البرنامج من سطح المكتب. للنسخة المحمولة فك الضغط فقط. يتطلب يوتيوب اتصالًا."))+'</div>';
  }
  async function connectEcho(){
    const input=document.querySelector("#echoLink"),box=document.querySelector("#echoFiles");
    if(!input)return;
    async function show(raw,remember){
      let files;
      try{files=await echoFiles(raw)}catch{}
      if(!files){box.textContent=tr("Invalid link file","ملف الربط غير صالح");return}
      if(remember)try{localStorage.setItem(echoKey,raw)}catch{}
      input.parentElement.hidden=true;
      box.innerHTML=files.map((f,i)=>'<a rel="noreferrer noopener" target="_blank" class="'+(i?'more':'action')+'" href="'+esc(f.url)+'">'+(i?'Portable ZIP':tr("Download Echo · Setup","تحميل Echo · المثبّت"))+'</a>'+detail("SHA-256",'<code>'+esc(f.sha256)+'</code>')).join("")+'<button id="forgetEcho">'+tr("Forget link","نسيان الربط")+'</button>';
      box.querySelector("button").onclick=()=>{try{localStorage.removeItem(echoKey)}catch{}box.replaceChildren();input.value="";input.parentElement.hidden=false};
    }
    input.onchange=async()=>{const file=input.files[0];if(file)await show(file.size<=4096?await file.text():"",document.querySelector("#echoRemember").checked)};
    try{const raw=localStorage.getItem(echoKey);if(raw&&!input.files.length)await show(raw,false)}catch{}
  }
  const launch=p=>{
    if(p.id==="editor")return link("?view=downloads&project=echo",tr("Download Echo","تحميل Echo"),"action");
    const download=releases.some(r=>r.project===p.id);
    const url=p.url||(download?"?view=downloads&project="+p.slug:null);
    return !url||p.future?"":`<a class="action" data-launch="${p.id}" href="${esc(target(p,url))}">${p.url?tr("Open","فتح"):tr("Downloads","التحميلات")} ↗</a>`+(p.pulse&&current&&navigator.onLine?link(new URL("pulse.html?mode=update",p.url).href,tr("Update & open","تحديث وفتح"),"more"):"");
  };
  function card(p){
    const unavailable=p.id!=="editor"&&!p.url&&!releases.some(r=>r.project===p.id);
    return `<article class="project">${favorite(p)}
      <a class="identity" href="${projectLink(p)}">${mark(p)}<h3 dir="ltr">${esc(p.name)}</h3><span class="role">${esc(L(p.role))}</span></a>
      <div class="buttons">${unavailable?link(projectLink(p),L(p.status),"more"):launch(p)}</div></article>`;
  }
  const grid=list=>`<div class="projectGrid">${list.map(card).join("")}</div>`;
  const brand=`<img src="images/was.svg" width="36" height="36" alt=""><span dir="ltr">WAS</span>`;
  GZ.renderHeader=()=>{
    document.querySelector("#top").innerHTML=`<div class="wrap bar">
      ${link("index.html",brand,"logo")}<nav>${["home","projects","updates","settings"].map(nav).join("")}</nav>
      <div class="preferences"><span id="wasProfile"></span>
      <button data-act="lang" aria-label="${GZ.t("langSwitchLabel")}">${tr("عربي","EN")}</button>
      <button data-act="theme" aria-label="${GZ.t(state.theme==="dark"?"themeLight":"themeDark")}">${icon(state.theme==="dark"?"sun":"moon")}</button></div>
      </div>`;
  };
  const shortcuts=()=>`<div class="quick">${link("index.html?gaming",icon("grid")+tr(" Gaming"," الألعاب والأجهزة"))}
    ${link("games.html",tr("Game library","مكتبة الألعاب"))}${link("compare.html",tr("Compare","المقارنة"))}
    ${link("accessories.html",tr("PC hardware","قطع الكمبيوتر"))}${link("cart.html#saved",tr("Wishlist","قائمة الأمنيات"))}</div>`;
  GZ.renderFooter=()=>document.querySelector("footer").innerHTML=`<div class="wrap">${route==="home"?"":shortcuts()}<p dir="ltr">WAS — Center of Projects · Developed by WAS77WAS</p></div>`;
  const original=GZ.pages.index.render;
  function home(){
    const pinned=projects.filter(p=>values("projects").includes(p.id));
    const recent=values("wasRecent").map(id=>projects.find(p=>p.id===id)).filter(Boolean);
    const row=list=>`<div class="quick">${list.map(p=>{
      const url=p.future?null:p.url||((p.id==="editor"||releases.some(r=>r.project===p.id))?"?view=downloads&project="+p.slug:null);
      return url?`<a data-launch="${p.id}" href="${esc(target(p,url))}">${esc(full(p))} ↗</a>`:link(projectLink(p),esc(full(p)));
    }).join("")}</div>`;
    return `<div class="hero2"><div><div class="eyebrow" dir="ltr">WAS / 02</div><h1>${tr("Your projects","مشاريعك")}</h1></div>
      <div class="finder">${icon("search")}<input id="global" type="search" maxlength="80" aria-label="${tr("Search","بحث")}" placeholder="${tr("Search apps, games and hardware","ابحث عن تطبيق أو لعبة أو جهاز")}">
      <button id="go">${tr("Search","بحث")}</button></div></div>`+
      (pinned.length?heading(tr("Favorites","المفضلة"),row(pinned)):"")+
      (recent.length?heading(tr("Recently opened","فُتحت مؤخراً"),row(recent)+`<button class="clearRecent" id="clearRecent">${tr("Clear history","مسح السجل")}</button>`):"")+
      grid(projects.filter(p=>!p.future&&!p.internal));
  }
  function search(main){
    original(main);
    const match=s=>s.toLowerCase().includes(q.toLowerCase());
    const apps=projects.filter(p=>match([p.name,p.id,...p.role,...p.about,...p.features].join(" ")));
    const services=Object.keys(sections).filter(k=>match(sections[k].join(" ")));
    if(apps.length||services.length){
      main.querySelector(".empty")?.remove();
      const n=GZ.searchGroups(q,0).reduce((a,g)=>a+g.total,0)+apps.length+services.length;
      main.querySelector("#search .lead").textContent=GZ.t("results",{n});
      main.querySelector("#search").insertAdjacentHTML("afterend",grid(apps)+'<div class="quick">'+services.map(nav).join("")+'</div>');
    }
    main.insertAdjacentHTML("afterbegin",note(tr("Store prices and inventory are simulated.","أسعار المتجر والمخزون تجريبية.")));
  }
  const management=GZ.management({tr,L,esc,link,note,heading,detail,projects,full,launch,mark,favorite,historyList,supportLinks,rows:()=>releases,pill});
  function settings(){
    return `<label>${tr("Appearance","المظهر")} <select id="appearance">${[["dark","Dark","داكن"],["light","Light","فاتح"],["system","System","النظام"]].map(([id,en,ar])=>`<option value="${id}" ${wasAppearance.mode===id?"selected":""}>${tr(en,ar)}</option>`).join("")}</select></label>
    <div class="quick">${[link("?view=account",tr("Account and privacy","الحساب والخصوصية")),...["notices","support","achievements","downloads"].map(nav)].join("")}</div>`+
    detail(tr("Install WAS","تثبيت WAS"),note(tr("Use Install app on desktop or Add to Home Screen on mobile. Reopen after updating. Never clear site data to update.","اختر تثبيت التطبيق على الكمبيوتر أو الإضافة إلى الشاشة الرئيسية على الجوال. أعد فتح الموقع بعد التحديث دون مسح بياناته.")))+
    detail(tr("Help","مساعدة"),note(tr("A star pins a shortcut. Beta means testing. Offline data may be old. Reconnect and refresh under Projects.","النجمة تثبّت الاختصار. النسخة التجريبية قيد الاختبار. قد تكون البيانات المحفوظة قديمة. اتصل مجدداً وحدّث من المشاريع.")));
  }
  function supportLinks(p){
    const issue=type=>"https://github.com/WAS77WAS/WAS-CENTRAL-OF-PROJECTS/issues/new?title="+encodeURIComponent("["+p.name+"] "+type);
    return `<div class="quick">${link(issue("Bug"),tr("Report a bug","إبلاغ عن خطأ"))}
    ${link(issue("Idea"),tr("Suggest a feature","إرسال اقتراح"))}</div>`+
    note(tr("Public GitHub issues. Review before submitting. Never include logs, recordings or personal data.","البلاغات عامة على GitHub. راجعها قبل الإرسال ولا ترفق سجلات أو تسجيلات أو بيانات شخصية."));
  }
  function support(){
    return note(tr("Choose a project for its guide and support links.","اختر مشروعاً لدليل الاستخدام وروابط الدعم."))+
      projects.map(p=>detail(esc(full(p)),note(L(p.guide))+note(L(p.faq))+supportLinks(p))).join("")+
      heading(tr("Known issues","مشكلات معروفة"),note(tr("Missing favorites? Use the same browser and site address and allow local storage. If a service is offline, open installed apps directly.","اختفت المفضلة؟ استخدم المتصفح وعنوان الموقع نفسيهما واسمح بالتخزين المحلي. عند تعطل خدمة افتح التطبيقات المثبتة مباشرة.")))+
      link("https://github.com/WAS77WAS/WAS-CENTRAL-OF-PROJECTS/issues",tr("Track public reports","متابعة البلاغات العامة"),"action");
  }
  const types={release:["Release","إصدار"],critical:["Important update","تحديث مهم"],fix:["Fix","إصلاح"],launch:["Launch","إطلاق"],outage:["Outage","توقف"],announcement:["Announcement","إعلان"]};
  const checked=k=>!values("muted").includes(k);
  function notices(){
    return note(tr("These filters affect this inbox only. They do not change app updates.","تؤثر الفلاتر في هذا الصندوق فقط، ولا تغيّر تحديثات التطبيقات."))+news(true)+heading(tr("Show in this browser","إظهار في هذا المتصفح"),Object.entries(types).map(([k,v])=>`<label><input type="checkbox" data-kind="${k}" ${checked(k)?"checked":""}> ${L(v)}</label>`).join(""));
  }
  function account(){
    return note(tr("Language, theme, favorites and notification settings are saved in this browser.","تُحفظ اللغة والمظهر والمفضلة وإعدادات الإشعارات في هذا المتصفح."))+
      grid(projects.filter(p=>values("projects").includes(p.id)))+
      link("?view=notices",L(sections.notices),"action")+'<div id="session"></div>';
  }
  const views={home,settings,projects:()=>`<button class="action" id="sync">${tr("Refresh","تحديث البيانات")}</button><p data-health="center"></p>`+management.hub(),downloads,updates,support,notices,account,achievements:()=>GZ.achievements(tr,detail,note)};
  function render(main){
    const key=Object.hasOwn(views,route)?route:"home";
    document.title=(current?full(current):L(sections[key]))+" | WAS — Center of Projects · Developed by WAS77WAS";
    if(q)return search(main);
    if(params.has("project")&&!current){
      main.innerHTML="<h1>"+tr("Project unavailable","المشروع غير متاح")+"</h1>"+nav("home");
      return;
    }
    main.innerHTML=current&&key==="home"?management.project(current):key==="home"?home():
      `<h1>${key==="updates"?full(projects.find(p=>p.id==="pulse")):L(sections[key])}</h1><div class="panel">${views[key]()}</div>`;
    connectEcho();
    verifyDownloads();
  }
  GZ.pages.index={render(main){render(main); showHealth(); GZ.services(); if(GZ.accountsEnabled)GZ.showAccount()}};
  function toggle(key,value){
    const set=new Set(values(key));
    if(set.has(value))set.delete(value);else set.add(value);
    GZ.save(key,[...set]);
    GZ.pages.index.render(document.querySelector("main"));
  }
  document.addEventListener("click",e=>{
    const opened=e.target.closest("[data-launch]");
    if(opened)GZ.save("wasRecent",[opened.dataset.launch,...values("wasRecent").filter(id=>id!==opened.dataset.launch)].slice(0,4));
    if(e.target.id==="clearRecent"){GZ.save("wasRecent",[]);GZ.render();return}
    const b=e.target.closest("button");
    if(!b)return;
    if(b.dataset.pin){toggle("projects",b.dataset.pin);document.querySelector('[data-pin="'+b.dataset.pin+'"]')?.focus({preventScroll:true})}
    if(b.id==="go"){
      const term=document.querySelector("#global").value.trim();
      if(term)location.href="?q="+encodeURIComponent(term);
    }
    if(b.id==="sync"){navigator.serviceWorker?.getRegistration().then(r=>r?.update()).catch(()=>{});b.disabled=true;sync().finally(()=>{b.disabled=false;GZ.render()});return}
    if(b.id==="check"){b.disabled=true;refresh(true).finally(()=>{b.disabled=false})}
  });
  document.addEventListener("change",e=>{
    if(e.target.id==="appearance"){wasAppearance.set(e.target.value);GZ.render();return}
    if(["channel","app"].includes(e.target.id)){
      document.querySelector("#result").textContent="";
      document.querySelector("#channelTip").textContent=document.querySelector("#channel").value==="beta"?
        tr("Beta builds may be unstable. Back up your data before testing. This choice applies to this check only.","قد تكون النسخ التجريبية غير مستقرة. انسخ بياناتك احتياطياً قبل التجربة. يخص الاختيار هذا الفحص فقط."):
        tr("Only stable builds will be shown. Changing channels does not modify the installed app.","تظهر الإصدارات المستقرة فقط. لا يؤدي تغيير القناة إلى تعديل التطبيق المثبت.");
    }
    if(e.target.dataset.kind){toggle("muted",e.target.dataset.kind);document.querySelector('[data-kind="'+e.target.dataset.kind+'"]')?.focus({preventScroll:true})}
  });
  let {releases,events}=GZ.feed;
  let connected;
  const pulseStatus=()=>connected===undefined?tr("Checking the public feed…","جارٍ فحص السجل العام…"):
    connected?tr("Pulse · Public feed online","Pulse · سجل الإصدارات متصل"):tr("Pulse · Saved releases only","Pulse · الإصدارات المحفوظة فقط");
  const validVersion=s=>typeof s==="string"&&/^\d{1,8}\.\d{1,8}\.\d{1,8}(-beta\.\d{1,8})?$/.test(s);
  const name=id=>{const p=projects.find(p=>p.id===id);return p&&full(p)};
  function validate(feed){
    if(feed.schema!==1||!Array.isArray(feed.events)||!Array.isArray(feed.releases))throw Error();
    for(const r of feed.releases){
      if(typeof r.date!=="string"||typeof r.platform!=="string"||!name(r.project)||!validVersion(r.version)||!["beta","stable"].includes(r.channel)||
        !Array.isArray(r.notes)||!r.notes.every(n=>typeof n==="string")||!Number.isFinite(Date.parse(r.date))||
        !r.files.length||!r.files.every(f=>projects.find(p=>p.id===r.project)?.repository&&f.url.startsWith(projects.find(p=>p.id===r.project).repository+"/releases/download/")&&/^[a-f0-9]{64}$/.test(f.sha256)&&Number.isSafeInteger(f.size)&&f.size>0&&
          /^https:\/\/github\.com\/WAS77WAS\/[\w.-]+\/releases\/download\/v[\w.-]+\/[\w.-]+$/.test(f.url)&&
          f.url.endsWith("/v"+r.version+"/"+f.name)))throw Error();
    }
    for(const e of feed.events)if(!Object.hasOwn(types,e.type)||!Array.isArray(e.text)||!e.text.every(n=>typeof n==="string"))throw Error();
  }
  function news(filtered){
    const list=[...events,...releases.filter((r,i)=>releases.findIndex(a=>a.project===r.project&&a.channel===r.channel)===i)
      .map(r=>({type:"release",text:r.notes,r}))].filter(e=>!filtered||checked(e.type));
    return list.map(({r,type,text})=>`<div class="entry"><small>${L(types[type])}</small>
      ${r?link("?view=downloads&project="+r.project,esc(name(r.project))+" · "+r.version):""}
      ${note(esc(L(text)))}</div>`).join("")||note(tr("No notifications","لا توجد إشعارات"));
  }
  async function verifyDownloads(){
    if(!navigator.onLine||!["downloads","updates"].includes(route))return;
    const seen=new Set();
    for(const r of releases){
      if(seen.has(r.project)||seen.size>=4)continue;
      const repo=projects.find(p=>p.id===r.project)?.repository;
      if(!repo||!repo.startsWith("https://github.com/WAS77WAS/")||!r.files.some(f=>document.querySelector('[data-asset="'+f.sha256+'"]')))continue;
      seen.add(r.project);
      try{
        const response=await fetch(repo.replace("github.com","api.github.com/repos")+"/releases/tags/v"+encodeURIComponent(r.version),{credentials:"omit",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(8000)});
        if(!response.ok)continue;
        const row=await response.json();
        if(row.draft||row.tag_name!=="v"+r.version)continue;
        for(const f of r.files){
          if(!row.assets.some(a=>a.state==="uploaded"&&a.name===f.name&&a.size===f.size&&a.digest==="sha256:"+f.sha256&&a.browser_download_url===f.url))continue;
          for(const node of document.querySelectorAll('[data-asset="'+f.sha256+'"]'))if(node.textContent.startsWith(f.name+" · "))node.innerHTML=link(f.url,node.dataset.main?tr("Download Setup","تحميل المثبّت"):esc(f.name),"action");
        }
      }catch{}
    }
  }
  function packages(r){
    return `<h3 dir="ltr">${esc(name(r.project))} · ${r.version}</h3>
      <p>${esc(r.date.slice(0,10))} · ${esc(r.platform)} · ${r.signature==="unsigned"?tr("Unsigned","غير موقّع"):tr("Signature unverified","التوقيع غير متحقق")}</p>
      ${note(esc(L(r.notes)))}`+r.files.filter((f,i,files)=>files.findIndex(x=>x.sha256===f.sha256)===i).map(f=>{
        const help=f.name.endsWith(".zip")?tr("Portable · Extract to a new folder.","محمول · فك الضغط في مجلد جديد."):
          f.name.includes("Offline")?tr("Full Offline · Includes the model. Run after verification.","كامل · يشمل النموذج. شغّل بعد التحقق."):
          tr("Setup · Run after verification. Model download requires consent.","المثبّت · شغّل بعد التحقق. تنزيل النموذج يحتاج الموافقة.");
        return `<div class="entry"><span data-asset="${esc(f.sha256)}">${esc(f.name)} · ${tr("Access unverified","لم يتم التحقق من الوصول")}</span> · ${(f.size/1048576).toFixed(1)} MiB
          ${note(help)}<code>SHA256  ${f.sha256}</code></div>`;
      }).join("");
  }
  function historyList(p){
    const list=releases.filter(r=>r.project===p.id);
    return list.map(r=>detail(r.version+" · "+esc(r.date.slice(0,10)),packages(r))).join("")||note(tr("No releases listed","لا توجد إصدارات مدرجة"));
  }
  function downloads(){
    return projects.filter(p=>!p.future&&!p.internal&&(!current||current===p)).map(p=>{
      if(p.id==="editor")return privateDownloads();
      const r=releases.find(x=>x.project===p.id);
      if(!r)return `<div class="entry"><h3>${esc(full(p))}</h3>${launch(p)||note(L(p.status))}${note(L(p.guide))}</div>`;
      const f=r.files.find(x=>x.name.endsWith("Setup.exe"))||r.files[0];
      return `<div class="entry"><h2>${esc(full(p))}</h2>${note(r.version+" · "+esc(r.platform)+" · "+(f.size/1048576).toFixed(1)+" MiB")}
       ${note(L(p.needs||p.status))}${note(tr("Beta · Unsigned. Only run if you trust the publisher. Never ignore protection warnings.","تجريبي · غير موقّع. تأكد من ثقتك بالناشر ولا تتجاوز تحذيرات الحماية."))}
       <span data-main="1" data-asset="${esc(f.sha256)}">${esc(f.name)} · ${tr("Access unverified","لم يتم التحقق من الوصول")}</span>
       ${note(tr("On Windows, verify the file, run Setup and open the app from Start. On mobile, open this page on your PC.","على ويندوز تحقق من الملف وشغّل المثبّت ثم افتح التطبيق من قائمة ابدأ. على الجوال افتح هذه الصفحة على الكمبيوتر."))}
       ${note(L(p.guide))}${detail(tr("Alternatives, checksums & history","النسخ البديلة والبصمات والسجل"),historyList(p))}</div>`;
    }).join("");
  }
  function updates(){
    return note("WAS · "+esc(version(projects.find(p=>p.id==="center")))) + link("?view=projects",tr("Refresh under Projects","تحديث البيانات من المشاريع"))+`<div class="quick">${nav("downloads")}${nav("notices")}</div><p id="pulseState" role="status">${pulseStatus()}</p>`+
      detail(tr("Project status","حالة المشاريع"),projects.map(p=>note(esc(full(p))+" · "+L(p.status))).join(""))+news(false)+note(tr("The hub checks on opening. Enter your version for comparison. Beta is opt-in. No automatic installation.","يفحص المركز عند الفتح. أدخل إصدارك للمقارنة. القناة التجريبية اختيارية ولا يتم التثبيت تلقائياً."))+
      `<label>${tr("App","التطبيق")} <select id="app">${projects.map(p=>`<option value="${p.id}" ${p.id===releases[0]?.project?"selected":""}>${esc(full(p))}</option>`).join("")}</select></label>
      <label>${tr("Channel","القناة")} <select id="channel"><option value="stable">${tr("Stable","مستقرة")}</option><option value="beta">${tr("Beta","تجريبية")}</option></select></label>
      <p class="sub" role="status" id="channelTip"></p><label>${tr("Installed version","الإصدار المثبت")} <input id="installed" dir="ltr" maxlength="44" placeholder="0.2.0-beta.15"></label>
      <button class="action" id="check">${tr("Check now","تحقق الآن")}</button><div id="result" role="status"></div>`;
  }
  function compare(a,b){
    const [x,i]=a.split("-beta."),[y,j]=b.split("-beta.");
    return x.localeCompare(y,"en",{numeric:true})||Number(i??1e9)-Number(j??1e9);
  }
  async function refresh(manual){
    for(const p of projects.filter(p=>p.pulse))checkWeb(p);
    let online=false;
    try{
      if(location.protocol==="file:"||!navigator.onLine)throw Error("Using bundled releases");
      const response=await fetch("api/v1/manifest.json",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
      if(!response.ok||response.headers.has("X-GZ-Offline"))throw Error();
      const data=await response.json();
      validate(data);
      online=true;
      const changed=JSON.stringify(data)!==JSON.stringify({schema:1,releases,events});
      ({releases,events}=data);
      if(changed&&!document.querySelector("#echoLink")&&route!=="updates"&&!manual&&!document.querySelector("input:focus,textarea:focus,details[open]")&&route!=="account"&&route!=="achievements"&&route!=="support")GZ.pages.index.render(document.querySelector("main"));
    }catch{ /* retain the reviewed snapshot */ }
    const health=document.querySelector("#pulseState");
    connected=online;
    if(health)health.textContent=pulseStatus();
    const out=document.querySelector("#result");
    if(!manual||!out)return online;
    const v=document.querySelector("#installed").value.trim();
    const r=releases.find(r=>r.project===document.querySelector("#app").value&&r.channel===document.querySelector("#channel").value);
    out.innerHTML=note(online?tr("Checked online","تم الفحص عبر الشبكة"):tr("Offline snapshot only","بيانات محفوظة فقط"))+
      (!r?note(tr("No published build for this channel.","لا توجد نسخة منشورة لهذه القناة.")):
       (v?note(!validVersion(v)?tr("Invalid version","رقم إصدار غير صالح"):compare(r.version,v)>0?tr("Update available","يتوفر تحديث"):tr("No newer build","لا يوجد إصدار أحدث")):"")+packages(r));
    if(r)await verifyDownloads();
  }
  addEventListener("pageshow",e=>{if(e.persisted)refresh(false)});
  addEventListener("online",()=>{try{sessionStorage.removeItem("wasChecked")}catch{}sync()});
  function showHealth(){
    document.querySelectorAll("[data-health]").forEach(el=>{
      const h=management.health.get(el.dataset.health);
      el.textContent=(h?.ok?tr("GitHub checked","تم فحص GitHub"):h?.source?tr("Website data · GitHub unverified","بيانات الموقع · لم يتم التحقق من GitHub"):tr("Unverified · saved data","غير متحقق · بيانات محفوظة"))+" · "+(h?.date?new Date(h.date).toLocaleString(state.lang):"—")+(h?.ci?" · "+tr("Latest build","آخر فحص")+" "+tr(h.ci,({success:"نجح",failure:"فشل",cancelled:"ألغي"})[h.ci]||"قيد المراجعة"):"");
    });
  }
  let active;
  function sync(){
    if(active)return active;
    const stamp=()=>JSON.stringify([projects.map(p=>p.version),releases,Array.from(management.records)]);
    const before=stamp();
    active=GZ.live({projects,management,refresh,validate,get:()=>releases,set:v=>{releases=v},tr}).finally(()=>{
      active=null;
      if(!document.querySelector("#echoLink")&&GZ.render&&before!==stamp()&&!q&&!["achievements","account","updates","support"].includes(route)&&!document.querySelector("details[open],main input:focus,main select:focus,#inside:not(:placeholder-shown),#which option:checked:not([value=''])"))GZ.render();
      showHealth();
    });
    return active;
  }
  document.addEventListener("DOMContentLoaded",sync,{once:true});
  setInterval(()=>{if(!document.hidden)sync()},900000);
})();
